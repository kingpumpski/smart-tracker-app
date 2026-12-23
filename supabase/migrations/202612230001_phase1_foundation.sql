create extension if not exists "pgcrypto";

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  avatar_url text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  primary key (role_id, permission_id)
);

create table if not exists public.user_role_assignments (
  user_id uuid not null references auth.users(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  assigned_by uuid references auth.users(id),
  assigned_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

create table if not exists public.warehouses (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  country text not null,
  city text,
  address text,
  contact_phone text,
  contact_email text,
  is_active boolean not null default true,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.warehouse_locations (
  id uuid primary key default gen_random_uuid(),
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  name text not null,
  zone text,
  rack text,
  bin text,
  is_active boolean not null default true,
  unique (warehouse_id, name)
);

create table if not exists public.warehouse_memberships (
  user_id uuid not null references auth.users(id) on delete cascade,
  warehouse_id uuid not null references public.warehouses(id) on delete cascade,
  is_primary boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (user_id, warehouse_id)
);

create table if not exists public.application_settings (
  key text primary key,
  value jsonb not null,
  description text,
  updated_by uuid references auth.users(id),
  updated_at timestamptz not null default now()
);

create table if not exists public.audit_logs (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  action text not null,
  entity_type text not null,
  entity_id text,
  before_state jsonb,
  after_state jsonb,
  ip_address inet,
  user_agent text,
  created_at timestamptz not null default now()
);

create table if not exists public.payment_transactions (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references auth.users(id),
  provider text not null,
  provider_reference text not null,
  currency char(3) not null,
  amount_minor bigint not null check (amount_minor >= 0),
  status text not null default 'initialized'
    check (status in ('initialized', 'pending', 'successful', 'failed', 'refunded', 'partially_refunded')),
  provider_payload jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (provider, provider_reference)
);

create table if not exists public.financial_documents (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid references auth.users(id),
  document_type text not null,
  document_number text not null unique,
  status text not null default 'issued'
    check (status in ('draft', 'issued', 'voided', 'replaced')),
  snapshot jsonb not null,
  issued_at timestamptz not null default now(),
  created_by uuid references auth.users(id),
  voided_at timestamptz,
  replacement_of uuid references public.financial_documents(id)
);

create table if not exists public.document_sequences (
  document_type text primary key,
  prefix text not null,
  next_number bigint not null default 1,
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = public
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated_at before update on public.profiles
for each row execute function public.set_updated_at();

create trigger warehouses_updated_at before update on public.warehouses
for each row execute function public.set_updated_at();

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

create or replace function public.has_permission(required_permission text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_role_assignments ura
    join public.role_permissions rp on rp.role_id = ura.role_id
    join public.permissions p on p.id = rp.permission_id
    where ura.user_id = auth.uid()
      and p.key = required_permission
  );
$$;

alter table public.profiles enable row level security;
alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.user_role_assignments enable row level security;
alter table public.warehouses enable row level security;
alter table public.warehouse_locations enable row level security;
alter table public.warehouse_memberships enable row level security;
alter table public.application_settings enable row level security;
alter table public.audit_logs enable row level security;
alter table public.payment_transactions enable row level security;
alter table public.financial_documents enable row level security;

create policy "Users can view their own profile"
on public.profiles for select
using (auth.uid() = id);

create policy "Users can update their own profile"
on public.profiles for update
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "Admins can read profiles"
on public.profiles for select
using (public.has_permission('customers.read'));

create policy "Admins manage profiles"
on public.profiles for update
using (public.has_permission('customers.manage'))
with check (public.has_permission('customers.manage'));

create policy "Active warehouses are visible to authenticated users"
on public.warehouses for select
to authenticated
using (is_active = true);

create policy "Authorized personnel manage warehouses"
on public.warehouses for all
to authenticated
using (public.has_permission('warehouses.manage'))
with check (public.has_permission('warehouses.manage'));

create policy "Authorized personnel manage warehouse locations"
on public.warehouse_locations for all
to authenticated
using (public.has_permission('warehouses.manage'))
with check (public.has_permission('warehouses.manage'));

create policy "Users view their warehouse memberships"
on public.warehouse_memberships for select
to authenticated
using (auth.uid() = user_id or public.has_permission('staff.manage'));

create policy "Authorized personnel manage memberships"
on public.warehouse_memberships for all
to authenticated
using (public.has_permission('staff.manage'))
with check (public.has_permission('staff.manage'));

create policy "Customers view their payment transactions"
on public.payment_transactions for select
to authenticated
using (auth.uid() = customer_id or public.has_permission('payments.manage'));

create policy "Customers view their financial documents"
on public.financial_documents for select
to authenticated
using (auth.uid() = customer_id or public.has_permission('finance.read'));

create policy "Authorized finance staff manage financial documents"
on public.financial_documents for all
to authenticated
using (public.has_permission('finance.manage'))
with check (public.has_permission('finance.manage'));

create policy "Audit log is restricted to authorized readers"
on public.audit_logs for select
to authenticated
using (public.has_permission('audit.read'));

create policy "Application settings are readable by authenticated users"
on public.application_settings for select
to authenticated
using (true);

create policy "Only authorized personnel manage application settings"
on public.application_settings for all
to authenticated
using (public.has_permission('settings.manage'))
with check (public.has_permission('settings.manage'));

insert into public.roles (name, description) values
  ('Super Administrator', 'Full system administration'),
  ('Company Administrator', 'Company-wide operations'),
  ('Finance Officer', 'Financial and payment operations'),
  ('Warehouse Manager', 'Warehouse operational management'),
  ('Warehouse Staff', 'Warehouse operational activities'),
  ('Logistics Officer', 'Container and package operations'),
  ('Support Agent', 'Customer support operations'),
  ('Delivery Officer', 'Delivery operations'),
  ('Customer', 'Customer account')
on conflict (name) do nothing;

insert into public.permissions (key, description)
select key, initcap(replace(key, '.', ' '))
from unnest(array[
  'customers.read','customers.manage','staff.manage','warehouses.manage',
  'packages.manage','containers.manage','repacking.manage','deliveries.manage',
  'payments.manage','refunds.approve','finance.read','finance.manage',
  'products.manage','orders.manage','support.manage','notifications.manage',
  'settings.manage','audit.read'
]) as key
on conflict (key) do nothing;
