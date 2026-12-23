-- Phase 1/2 acceptance hardening: permission catalog, customer role bootstrap,
-- warehouse reference reads, and strict repacking search input validation.
-- Additive only; does not delete or rewrite operational records.

create policy "Authenticated users can read role catalog"
on public.roles for select
to authenticated
using (true);

create policy "Authenticated users can read permission catalog"
on public.permissions for select
to authenticated
using (true);

create policy "Authenticated users can read role permission mappings"
on public.role_permissions for select
to authenticated
using (true);

create policy "Users can view own role assignments or authorized staff assignments"
on public.user_role_assignments for select
to authenticated
using (auth.uid() = user_id or public.has_permission('staff.manage'));

create policy "Authenticated users can read active warehouse locations"
on public.warehouse_locations for select
to authenticated
using (is_active = true);

-- Seed the permission matrix explicitly. Role names are stable identifiers in
-- this initial release; later role editing must use immutable role keys.
insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.name = 'Super Administrator'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array[
  'customers.read','customers.manage','staff.manage','warehouses.manage',
  'packages.manage','containers.manage','repacking.manage','deliveries.manage',
  'payments.manage','refunds.approve','finance.read','finance.manage',
  'products.manage','orders.manage','support.manage','notifications.manage',
  'settings.manage','audit.read'
])
where r.name = 'Company Administrator'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['payments.manage','refunds.approve','finance.read','finance.manage','audit.read'])
where r.name = 'Finance Officer'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['warehouses.manage','packages.manage','repacking.manage','containers.manage'])
where r.name = 'Warehouse Manager'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['packages.manage','repacking.manage'])
where r.name = 'Warehouse Staff'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['packages.manage','containers.manage','warehouses.manage'])
where r.name = 'Logistics Officer'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['support.manage','notifications.manage','customers.read'])
where r.name = 'Support Agent'
on conflict do nothing;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
join public.permissions p on p.key = any (array['deliveries.manage','packages.manage'])
where r.name = 'Delivery Officer'
on conflict do nothing;

-- New public signups receive only the customer role. Staff roles must be granted
-- through a separately authorized administrative workflow.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  customer_role_id uuid;
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email))
  on conflict (id) do nothing;

  select id into customer_role_id
  from public.roles
  where name = 'Customer';

  if customer_role_id is not null then
    insert into public.user_role_assignments (user_id, role_id)
    values (new.id, customer_role_id)
    on conflict (user_id, role_id) do nothing;
  end if;

  return new;
end;
$$;

-- Existing accounts without any role are assigned the least-privileged role.
insert into public.user_role_assignments (user_id, role_id)
select u.id, r.id
from auth.users u
cross join public.roles r
where r.name = 'Customer'
  and not exists (
    select 1 from public.user_role_assignments ura
    where ura.user_id = u.id
  )
on conflict do nothing;

-- The original function accepted an unconstrained bpchar value. Replace it
-- with text and validate the exact nine-digit suffix before searching.
drop function if exists public.search_repacking_tracking(character);

create or replace function public.search_repacking_tracking(p_phone_suffix text)
returns setof public.tracking_items
language sql
stable
security invoker
set search_path = public
as $$
  select distinct ti.*
  from public.tracking_items ti
  join public.repacking_requests rr on rr.tracking_item_id = ti.id
  where auth.uid() is not null
    and ti.customer_id = auth.uid()
    and rr.customer_id = auth.uid()
    and rr.status in ('pending', 'received', 'repacked', 'shipped')
    and p_phone_suffix ~ '^[0-9]{9}$'
    and rtrim(rr.repacking_phone_suffix::text) = p_phone_suffix
  order by ti.created_at desc;
$$;

revoke all on function public.search_repacking_tracking(text) from public;
grant execute on function public.search_repacking_tracking(text) to authenticated;


-- Search repacking requests rather than only tracking_items. Requests can exist
-- before a warehouse has registered the physical package.
create or replace function public.search_repacking_requests(p_phone_suffix text)
returns table (
  request_id uuid,
  reference text,
  full_tracking_number text,
  item_description text,
  quantity integer,
  request_status text,
  tracking_item_id uuid,
  tracking_status text,
  payment_status text,
  container_id uuid
)
language sql
stable
security invoker
set search_path = public
as $$
  select
    rr.id,
    rr.reference,
    rr.full_tracking_number,
    rr.item_description,
    rr.quantity,
    rr.status,
    ti.id,
    ti.status,
    ti.payment_status,
    ti.container_id
  from public.repacking_requests rr
  left join public.tracking_items ti
    on ti.id = rr.tracking_item_id
   and ti.customer_id = auth.uid()
  where auth.uid() is not null
    and rr.customer_id = auth.uid()
    and rr.status in ('pending', 'received', 'repacked', 'shipped')
    and p_phone_suffix ~ '^[0-9]{9}$'
    and rtrim(rr.repacking_phone_suffix::text) = p_phone_suffix
  order by rr.created_at desc;
$$;

revoke all on function public.search_repacking_requests(text) from public;
grant execute on function public.search_repacking_requests(text) to authenticated;


-- A customer may edit contact/profile fields but must not self-reactivate or
-- otherwise alter the administrative account state.
create or replace function public.protect_profile_security_fields()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  if auth.uid() = old.id
     and not public.has_permission('customers.manage') then
    new.id := old.id;
    new.is_active := old.is_active;
  end if;
  return new;
end;
$$;

drop trigger if exists protect_profile_security_fields on public.profiles;
create trigger protect_profile_security_fields
before update on public.profiles
for each row execute function public.protect_profile_security_fields();
