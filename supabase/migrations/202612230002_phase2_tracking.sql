create table if not exists public.containers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null unique,
  loading_date date,
  origin_warehouse_id uuid references public.warehouses(id),
  destination text not null default 'Ghana',
  status text not null default 'created'
    check (status in ('created', 'loading', 'loaded', 'departed', 'in_transit', 'arrived', 'received', 'closed', 'exception')),
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tracking_items (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  internal_reference text not null unique,
  tracking_number text not null,
  description text,
  quantity integer not null default 1 check (quantity > 0),
  weight_kg numeric(12,3) check (weight_kg is null or weight_kg >= 0),
  status text not null default 'registered'
    check (status in ('registered', 'received', 'verified', 'consolidated', 'loaded', 'in_transit', 'arrived', 'delivered', 'damaged', 'missing', 'cancelled')),
  payment_status text not null default 'pending'
    check (payment_status in ('pending', 'partial', 'paid', 'refunded', 'waived')),
  warehouse_id uuid references public.warehouses(id),
  container_id uuid references public.containers(id),
  shipping_mark text,
  repacking_phone_suffix char(9),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tracking_events (
  id bigint generated always as identity primary key,
  tracking_item_id uuid not null references public.tracking_items(id) on delete cascade,
  status text not null,
  title text not null,
  description text,
  location text,
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users(id)
);

create table if not exists public.container_manifests (
  container_id uuid not null references public.containers(id) on delete cascade,
  tracking_item_id uuid not null references public.tracking_items(id) on delete cascade,
  allocated_by uuid references auth.users(id),
  allocated_at timestamptz not null default now(),
  verification_status text not null default 'pending'
    check (verification_status in ('pending', 'verified', 'rejected')),
  primary key (container_id, tracking_item_id),
  unique (tracking_item_id)
);

create table if not exists public.container_events (
  id bigint generated always as identity primary key,
  container_id uuid not null references public.containers(id) on delete cascade,
  milestone text not null
    check (milestone in ('created', 'loading', 'loaded', 'departed', 'in_transit', 'arrived', 'received', 'closed', 'exception')),
  title text not null,
  description text,
  occurred_at timestamptz not null default now(),
  actor_id uuid references auth.users(id)
);

create index if not exists container_events_container_time_idx
on public.container_events(container_id, occurred_at desc);

create table if not exists public.package_images (
  id uuid primary key default gen_random_uuid(),
  tracking_item_id uuid not null references public.tracking_items(id) on delete cascade,
  storage_path text not null,
  content_type text,
  uploaded_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

create table if not exists public.shipment_exceptions (
  id uuid primary key default gen_random_uuid(),
  tracking_item_id uuid references public.tracking_items(id) on delete cascade,
  container_id uuid references public.containers(id) on delete cascade,
  exception_type text not null
    check (exception_type in ('missing', 'damaged', 'delay', 'wrong_warehouse', 'payment', 'other')),
  description text not null,
  status text not null default 'open'
    check (status in ('open', 'investigating', 'resolved', 'closed')),
  reported_by uuid references auth.users(id),
  resolved_by uuid references auth.users(id),
  resolved_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists public.repacking_requests (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id) on delete cascade,
  tracking_item_id uuid references public.tracking_items(id),
  full_tracking_number text not null,
  purchase_date date,
  item_description text not null,
  quantity integer not null default 1 check (quantity > 0),
  additional_note text,
  repacking_phone_suffix char(9),
  status text not null default 'pending'
    check (status in ('pending', 'received', 'repacked', 'shipped', 'cancelled')),
  reference text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.tracking_search_history (
  id bigint generated always as identity primary key,
  customer_id uuid not null references auth.users(id) on delete cascade,
  search_type text not null check (search_type in ('regular', 'repacking')),
  suffix text not null,
  result_count integer not null default 0,
  searched_at timestamptz not null default now()
);

create index if not exists tracking_items_customer_idx on public.tracking_items(customer_id);
create index if not exists tracking_items_tracking_number_idx on public.tracking_items(tracking_number);
create index if not exists tracking_items_container_idx on public.tracking_items(container_id);
create index if not exists tracking_items_status_idx on public.tracking_items(status);
create index if not exists tracking_items_repacking_phone_idx on public.tracking_items(repacking_phone_suffix);
create index if not exists tracking_events_item_time_idx on public.tracking_events(tracking_item_id, occurred_at desc);
create index if not exists repacking_customer_idx on public.repacking_requests(customer_id);
create index if not exists repacking_phone_idx on public.repacking_requests(repacking_phone_suffix);
create index if not exists search_history_customer_idx on public.tracking_search_history(customer_id, searched_at desc);

create trigger tracking_items_updated_at before update on public.tracking_items
for each row execute function public.set_updated_at();

create trigger containers_updated_at before update on public.containers
for each row execute function public.set_updated_at();

create trigger repacking_requests_updated_at before update on public.repacking_requests
for each row execute function public.set_updated_at();

alter table public.containers enable row level security;
alter table public.tracking_items enable row level security;
alter table public.tracking_events enable row level security;
alter table public.container_manifests enable row level security;
alter table public.package_images enable row level security;
alter table public.shipment_exceptions enable row level security;
alter table public.repacking_requests enable row level security;
alter table public.tracking_search_history enable row level security;
alter table public.container_events enable row level security;

create policy "Customers view owned tracking items"
on public.tracking_items for select
to authenticated
using (auth.uid() = customer_id or public.has_permission('packages.manage'));

create policy "Authorized personnel manage tracking items"
on public.tracking_items for all
to authenticated
using (public.has_permission('packages.manage'))
with check (public.has_permission('packages.manage'));

create policy "Customers view owned tracking events"
on public.tracking_events for select
to authenticated
using (
  exists (
    select 1 from public.tracking_items ti
    where ti.id = tracking_events.tracking_item_id
      and ti.customer_id = auth.uid()
  )
  or public.has_permission('packages.manage')
);

create policy "Customers view owned repacking requests"
on public.repacking_requests for select
to authenticated
using (auth.uid() = customer_id or public.has_permission('repacking.manage'));

create policy "Customers create repacking requests"
on public.repacking_requests for insert
to authenticated
with check (auth.uid() = customer_id);

create policy "Authorized personnel manage repacking requests"
on public.repacking_requests for update
to authenticated
using (public.has_permission('repacking.manage'))
with check (public.has_permission('repacking.manage'));

create policy "Customers view owned search history"
on public.tracking_search_history for select
to authenticated
using (auth.uid() = customer_id);

create policy "Customers create search history"
on public.tracking_search_history for insert
to authenticated
with check (auth.uid() = customer_id);

create policy "Containers are visible to authenticated customers"
on public.containers for select
to authenticated
using (
  exists (
    select 1 from public.tracking_items ti
    where ti.container_id = containers.id
      and ti.customer_id = auth.uid()
  )
  or public.has_permission('containers.manage')
);

create policy "Authorized personnel manage containers"
on public.containers for all
to authenticated
using (public.has_permission('containers.manage'))
with check (public.has_permission('containers.manage'));

create policy "Customers view owned container manifests"
on public.container_manifests for select
to authenticated
using (
  exists (
    select 1 from public.tracking_items ti
    where ti.id = container_manifests.tracking_item_id
      and ti.customer_id = auth.uid()
  )
  or public.has_permission('containers.manage')
);

create policy "Authorized personnel manage manifests"
on public.container_manifests for all
to authenticated
using (public.has_permission('containers.manage'))
with check (public.has_permission('containers.manage'));

create policy "Customers view owned package images"
on public.package_images for select
to authenticated
using (
  exists (
    select 1 from public.tracking_items ti
    where ti.id = package_images.tracking_item_id
      and ti.customer_id = auth.uid()
  )
  or public.has_permission('packages.manage')
);

create policy "Authorized personnel manage package images"
on public.package_images for all
to authenticated
using (public.has_permission('packages.manage'))
with check (public.has_permission('packages.manage'));

create policy "Authorized personnel manage tracking events"
on public.tracking_events for insert
to authenticated
with check (public.has_permission('packages.manage'));

create policy "Customers view owned shipment exceptions"
on public.shipment_exceptions for select
to authenticated
using (
  (
    tracking_item_id is not null
    and exists (
      select 1 from public.tracking_items ti
      where ti.id = shipment_exceptions.tracking_item_id
        and ti.customer_id = auth.uid()
    )
  )
  or public.has_permission('packages.manage')
);

create policy "Authorized personnel manage shipment exceptions"
on public.shipment_exceptions for all
to authenticated
using (public.has_permission('packages.manage'))
with check (public.has_permission('packages.manage'));

create or replace function public.search_regular_tracking(p_suffix text)
returns setof public.tracking_items
language sql
stable
security invoker
set search_path = public
as $$
  select ti.*
  from public.tracking_items ti
  where ti.customer_id = auth.uid()
    and length(p_suffix) in (6, 7)
    and right(ti.tracking_number, length(p_suffix)) = p_suffix
    and not p_suffix like '0%'
  order by ti.created_at desc;
$$;

create or replace function public.search_repacking_tracking(p_phone_suffix char)
returns setof public.tracking_items
language sql
stable
security invoker
set search_path = public
as $$
  select distinct ti.*
  from public.tracking_items ti
  join public.repacking_requests rr on rr.tracking_item_id = ti.id
  where ti.customer_id = auth.uid()
    and rr.customer_id = auth.uid()
    and rr.status in ('pending', 'received', 'repacked', 'shipped')
    and rr.repacking_phone_suffix = p_phone_suffix
  order by ti.created_at desc;
$$;

create or replace function public.container_progress(p_container_id uuid)
returns integer
language sql
stable
security invoker
set search_path = public
as $$
  select case
    when not exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
    ) then 0
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'closed'
    ) then 100
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'received'
    ) then 95
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'arrived'
    ) then 85
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'in_transit'
    ) then 65
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'departed'
    ) then 50
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'loaded'
    ) then 35
    when exists (
      select 1
      from public.container_events ce
      where ce.container_id = p_container_id
        and ce.milestone = 'loading'
    ) then 20
    else 10
  end;
$$;

create policy "Customers view container events for owned containers"
on public.container_events for select
to authenticated
using (
  exists (
    select 1
    from public.containers c
    join public.tracking_items ti on ti.container_id = c.id
    where c.id = container_events.container_id
      and ti.customer_id = auth.uid()
  )
  or public.has_permission('containers.manage')
);

create policy "Authorized personnel manage container events"
on public.container_events for all
to authenticated
using (public.has_permission('containers.manage'))
with check (public.has_permission('containers.manage'));
