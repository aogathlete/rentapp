-- LedgeTen initial schema
-- Multi-tenant SaaS for small-portfolio landlords (1-25 units)
-- Every table is scoped by user_id with RLS enforced.

create extension if not exists "uuid-ossp";

-- ===== profiles =====
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null,
  full_name text,
  subscription_tier text not null default 'free' check (subscription_tier in ('free','starter','pro')),
  stripe_customer_id text unique,
  stripe_subscription_id text,
  subscription_status text,
  subscription_current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- ===== properties =====
create table public.properties (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  property_type text not null default 'single_family',
  purchase_date date,
  purchase_price numeric(12,2),
  notes text,
  created_at timestamptz not null default now()
);
create index on public.properties(user_id);

-- ===== units =====
create table public.units (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  unit_number text not null default 'Main',
  bedrooms numeric(3,1),
  bathrooms numeric(3,1),
  square_feet integer,
  market_rent numeric(10,2),
  notes text,
  created_at timestamptz not null default now()
);
create index on public.units(property_id);

-- ===== tenants =====
create table public.tenants (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  phone text,
  notes text,
  created_at timestamptz not null default now()
);
create index on public.tenants(user_id);

-- ===== leases =====
create table public.leases (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  tenant_id uuid not null references public.tenants(id) on delete cascade,
  start_date date not null,
  end_date date not null,
  monthly_rent numeric(10,2) not null,
  security_deposit numeric(10,2),
  rent_due_day smallint not null default 1 check (rent_due_day between 1 and 28),
  status text not null default 'active' check (status in ('draft','active','ended','terminated')),
  notes text,
  created_at timestamptz not null default now()
);
create index on public.leases(user_id);
create index on public.leases(unit_id);
create index on public.leases(tenant_id);

-- ===== rent_payments =====
create table public.rent_payments (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lease_id uuid not null references public.leases(id) on delete cascade,
  due_date date not null,
  amount_due numeric(10,2) not null,
  amount_paid numeric(10,2) not null default 0,
  paid_date date,
  status text not null default 'due' check (status in ('due','paid','partial','late')),
  notes text,
  created_at timestamptz not null default now(),
  unique (lease_id, due_date)
);
create index on public.rent_payments(user_id);
create index on public.rent_payments(due_date);

-- ===== maintenance_requests =====
create table public.maintenance_requests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  unit_id uuid not null references public.units(id) on delete cascade,
  title text not null,
  description text,
  status text not null default 'open' check (status in ('open','scheduled','in_progress','completed','cancelled')),
  priority text not null default 'medium' check (priority in ('low','medium','high','urgent')),
  vendor text,
  cost numeric(10,2),
  reported_at timestamptz not null default now(),
  completed_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.maintenance_requests(user_id);
create index on public.maintenance_requests(unit_id);

-- ===== expenses =====
create table public.expenses (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  unit_id uuid references public.units(id) on delete set null,
  expense_date date not null,
  amount numeric(10,2) not null,
  category text not null,
  vendor text,
  description text,
  created_at timestamptz not null default now()
);
create index on public.expenses(user_id);
create index on public.expenses(property_id);
create index on public.expenses(expense_date);

-- ===== Auto-create profile on signup =====
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ===== Row Level Security =====
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.units enable row level security;
alter table public.tenants enable row level security;
alter table public.leases enable row level security;
alter table public.rent_payments enable row level security;
alter table public.maintenance_requests enable row level security;
alter table public.expenses enable row level security;

create policy "profiles_own_select" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_own_update" on public.profiles
  for update using (auth.uid() = id);

create policy "properties_own_all" on public.properties
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "units_own_all" on public.units
  for all using (
    exists (
      select 1 from public.properties p
      where p.id = units.property_id and p.user_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from public.properties p
      where p.id = units.property_id and p.user_id = auth.uid()
    )
  );

create policy "tenants_own_all" on public.tenants
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "leases_own_all" on public.leases
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "rent_payments_own_all" on public.rent_payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "maintenance_own_all" on public.maintenance_requests
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "expenses_own_all" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ===== Helper view: dashboard stats =====
create or replace view public.v_dashboard_stats as
select
  p.user_id,
  (select count(*) from public.properties where user_id = p.user_id) as property_count,
  (select count(*) from public.units u
     join public.properties pr on pr.id = u.property_id
     where pr.user_id = p.user_id) as unit_count,
  (select count(*) from public.leases where user_id = p.user_id and status = 'active') as active_leases,
  (select coalesce(sum(amount_due - amount_paid), 0) from public.rent_payments
     where user_id = p.user_id and status in ('due','partial','late')) as outstanding_rent,
  (select count(*) from public.maintenance_requests
     where user_id = p.user_id and status in ('open','scheduled','in_progress')) as open_maintenance
from (select distinct user_id from public.properties) p;
