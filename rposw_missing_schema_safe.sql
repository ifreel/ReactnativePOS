-- RPOSW / Restaurant POS SaaS - Missing Schema Patch
-- Safe additive migration for Supabase public schema.
-- Run this in Supabase SQL Editor. It does not drop existing tables or data.

begin;

-- -----------------------------------------------------------------------------
-- 0) Shared updated_at trigger
-- -----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1) SaaS owner / profile improvements
-- -----------------------------------------------------------------------------
alter table public.profiles
  add column if not exists email text,
  add column if not exists avatar_url text,
  add column if not exists updated_at timestamptz default now();

-- -----------------------------------------------------------------------------
-- 2) Restaurant tenant settings
-- -----------------------------------------------------------------------------
alter table public.restaurants
  alter column currency set default 'USD',
  add column if not exists country text default 'US',
  add column if not exists timezone text default 'America/New_York',
  add column if not exists business_email text,
  add column if not exists phone text,
  add column if not exists address_line1 text,
  add column if not exists address_line2 text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists postal_code text,
  add column if not exists website text,
  add column if not exists status text default 'active',
  add column if not exists default_branch_id uuid,
  add column if not exists settings jsonb default '{}'::jsonb,
  add column if not exists updated_at timestamptz default now();

update public.restaurants
set currency = 'USD'
where currency is null or currency = 'INR';

-- -----------------------------------------------------------------------------
-- 3) Branch support
-- -----------------------------------------------------------------------------
alter table public.branches
  add column if not exists code text,
  add column if not exists address_line1 text,
  add column if not exists address_line2 text,
  add column if not exists city text,
  add column if not exists state text,
  add column if not exists postal_code text,
  add column if not exists phone text,
  add column if not exists timezone text default 'America/New_York',
  add column if not exists is_default boolean default false,
  add column if not exists is_active boolean default true,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

-- -----------------------------------------------------------------------------
-- 4) Owner/member and PIN staff improvements
-- -----------------------------------------------------------------------------
alter table public.restaurant_staff
  add column if not exists branch_id uuid,
  add column if not exists permissions jsonb default '{}'::jsonb,
  add column if not exists invited_by uuid,
  add column if not exists joined_at timestamptz,
  add column if not exists last_seen_at timestamptz,
  add column if not exists updated_at timestamptz default now();

alter table public.staff
  add column if not exists branch_id uuid,
  add column if not exists staff_code text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists pin_hash text,
  add column if not exists pin_salt text,
  add column if not exists is_active boolean default true,
  add column if not exists failed_attempts integer default 0,
  add column if not exists locked_until timestamptz,
  add column if not exists last_login_at timestamptz,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

-- -----------------------------------------------------------------------------
-- 5) Menu/category improvements
-- -----------------------------------------------------------------------------
alter table public.categories
  add column if not exists description text,
  add column if not exists sort_order integer default 0,
  add column if not exists is_active boolean default true,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.menu_items
  add column if not exists category_id uuid,
  add column if not exists description text,
  add column if not exists sku text,
  add column if not exists emoji text,
  add column if not exists preparation_area text default 'kitchen',
  add column if not exists tax_rate numeric default 0,
  add column if not exists sort_order integer default 0,
  add column if not exists metadata jsonb default '{}'::jsonb,
  add column if not exists updated_at timestamptz default now();

-- Keep old text category for compatibility, but prefer category_id going forward.

-- -----------------------------------------------------------------------------
-- 6) Restaurant tables / dine-in tables
-- -----------------------------------------------------------------------------
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'tables'
  ) then
    alter table public.tables
      add column if not exists restaurant_id uuid,
      add column if not exists branch_id uuid,
      add column if not exists table_number integer,
      add column if not exists name text,
      add column if not exists capacity integer default 2,
      add column if not exists status text default 'free',
      add column if not exists current_order_id uuid,
      add column if not exists sort_order integer default 0,
      add column if not exists is_active boolean default true,
      add column if not exists created_at timestamptz default now(),
      add column if not exists updated_at timestamptz default now();
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 7) Orders and order items
-- -----------------------------------------------------------------------------
alter table public.orders
  add column if not exists branch_id uuid,
  add column if not exists order_number bigint,
  add column if not exists order_type text default 'dine_in',
  add column if not exists table_id uuid,
  add column if not exists payment_status text default 'unpaid',
  add column if not exists fulfillment_status text default 'pending',
  add column if not exists source text default 'pos',
  add column if not exists customer_name text,
  add column if not exists customer_phone text,
  add column if not exists notes text,
  add column if not exists discount_total numeric default 0,
  add column if not exists service_charge numeric default 0,
  add column if not exists tip_amount numeric default 0,
  add column if not exists sync_status text default 'synced',
  add column if not exists local_id text,
  add column if not exists completed_at timestamptz,
  add column if not exists updated_at timestamptz default now();

alter table public.order_items
  add column if not exists branch_id uuid,
  add column if not exists name_snapshot text,
  add column if not exists price_each numeric,
  add column if not exists line_total numeric,
  add column if not exists modifiers jsonb default '[]'::jsonb,
  add column if not exists status text default 'pending',
  add column if not exists preparation_area text default 'kitchen',
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

-- -----------------------------------------------------------------------------
-- 8) Payments - keep Razorpay fields but add provider-neutral fields
-- -----------------------------------------------------------------------------
alter table public.payments
  alter column currency set default 'USD',
  add column if not exists branch_id uuid,
  add column if not exists provider text default 'manual',
  add column if not exists provider_payment_id text,
  add column if not exists provider_order_id text,
  add column if not exists provider_account_id text,
  add column if not exists payment_method text default 'cash',
  add column if not exists amount_cents integer,
  add column if not exists payment_status text default 'pending',
  add column if not exists paid_at timestamptz,
  add column if not exists refunded_at timestamptz,
  add column if not exists metadata jsonb default '{}'::jsonb,
  add column if not exists updated_at timestamptz default now();

update public.payments
set currency = 'USD'
where currency is null or currency = 'INR';

-- -----------------------------------------------------------------------------
-- 9) Receipts/templates/settings/subscriptions/plans
-- -----------------------------------------------------------------------------
alter table public.receipt_templates
  add column if not exists branch_id uuid,
  add column if not exists paper_width text default '80mm',
  add column if not exists updated_at timestamptz default now();

alter table public.receipts
  add column if not exists branch_id uuid,
  add column if not exists payment_id uuid,
  add column if not exists template_id uuid,
  add column if not exists receipt_data jsonb default '{}'::jsonb,
  add column if not exists print_count integer default 0,
  add column if not exists last_printed_at timestamptz,
  add column if not exists updated_at timestamptz default now();

alter table public.settings
  add column if not exists branch_id uuid,
  add column if not exists scope text default 'restaurant',
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.plans
  add column if not exists price_cents integer,
  add column if not exists currency text default 'USD',
  add column if not exists interval text default 'month',
  add column if not exists is_active boolean default true,
  add column if not exists created_at timestamptz default now(),
  add column if not exists updated_at timestamptz default now();

alter table public.subscriptions
  add column if not exists plan_id uuid,
  add column if not exists provider text default 'manual',
  add column if not exists provider_customer_id text,
  add column if not exists provider_subscription_id text,
  add column if not exists trial_ends_at timestamptz,
  add column if not exists current_period_start timestamptz,
  add column if not exists cancel_at_period_end boolean default false,
  add column if not exists updated_at timestamptz default now();

-- -----------------------------------------------------------------------------
-- 10) Missing SaaS/POS tables
-- -----------------------------------------------------------------------------
create table if not exists public.restaurant_payment_accounts (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  provider text not null default 'stripe',
  provider_account_id text,
  provider_customer_id text,
  charges_enabled boolean default false,
  payouts_enabled boolean default false,
  onboarding_completed boolean default false,
  default_currency text default 'USD',
  status text default 'pending',
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.printers (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete cascade,
  name text not null,
  printer_type text default 'thermal',
  connection_type text not null default 'wifi',
  connection_address text,
  port integer default 9100,
  print_area text default 'receipt',
  paper_width text default '80mm',
  is_default boolean default false,
  is_active boolean default true,
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.pos_devices (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  device_name text,
  device_uid text,
  platform text default 'android',
  app_version text,
  last_seen_at timestamptz,
  is_active boolean default true,
  settings jsonb default '{}'::jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now(),
  unique (restaurant_id, device_uid)
);

create table if not exists public.sync_events (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  device_id uuid references public.pos_devices(id) on delete set null,
  local_id text,
  entity_type text not null,
  entity_id uuid,
  action text not null,
  payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending',
  error_message text,
  retry_count integer default 0,
  synced_at timestamptz,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table if not exists public.webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  restaurant_id uuid references public.restaurants(id) on delete set null,
  event_type text,
  payload jsonb not null default '{}'::jsonb,
  processed boolean default false,
  processed_at timestamptz,
  error_message text,
  created_at timestamptz default now(),
  unique (provider, provider_event_id)
);

create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  branch_id uuid references public.branches(id) on delete set null,
  actor_user_id uuid,
  actor_staff_id uuid,
  action text not null,
  entity_type text,
  entity_id uuid,
  before_data jsonb,
  after_data jsonb,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz default now()
);

-- -----------------------------------------------------------------------------
-- 11) Helpful indexes
-- -----------------------------------------------------------------------------
create index if not exists idx_branches_restaurant_id on public.branches(restaurant_id);
create index if not exists idx_profiles_restaurant_id on public.profiles(restaurant_id);
create index if not exists idx_restaurant_staff_restaurant_user on public.restaurant_staff(restaurant_id, user_id);
create index if not exists idx_staff_restaurant_branch on public.staff(restaurant_id, branch_id);
create index if not exists idx_categories_restaurant_sort on public.categories(restaurant_id, sort_order);
create index if not exists idx_menu_items_restaurant_available on public.menu_items(restaurant_id, is_available);
create index if not exists idx_menu_items_category_id on public.menu_items(category_id);
create index if not exists idx_orders_restaurant_created_at on public.orders(restaurant_id, created_at desc);
create index if not exists idx_orders_restaurant_status on public.orders(restaurant_id, status);
create index if not exists idx_orders_branch_created_at on public.orders(branch_id, created_at desc);
create index if not exists idx_order_items_order_id on public.order_items(order_id);
create index if not exists idx_payments_order_id on public.payments(order_id);
create index if not exists idx_payments_restaurant_created_at on public.payments(restaurant_id, created_at desc);
create index if not exists idx_receipts_order_id on public.receipts(order_id);
create index if not exists idx_settings_restaurant_key on public.settings(restaurant_id, key);
create index if not exists idx_printers_restaurant_branch on public.printers(restaurant_id, branch_id);
create index if not exists idx_payment_accounts_restaurant_provider on public.restaurant_payment_accounts(restaurant_id, provider);
create index if not exists idx_sync_events_status on public.sync_events(restaurant_id, status, created_at);
create index if not exists idx_audit_logs_restaurant_created_at on public.audit_logs(restaurant_id, created_at desc);

-- Indexes for public.tables only if the table exists.
do $$
begin
  if exists (
    select 1 from information_schema.tables
    where table_schema = 'public' and table_name = 'tables'
  ) then
    create index if not exists idx_tables_restaurant_branch on public.tables(restaurant_id, branch_id);
    create index if not exists idx_tables_status on public.tables(restaurant_id, status);
  end if;
end $$;

-- -----------------------------------------------------------------------------
-- 12) updated_at triggers
-- -----------------------------------------------------------------------------
do $$
declare
  t text;
begin
  foreach t in array array[
    'profiles', 'restaurants', 'branches', 'restaurant_staff', 'staff',
    'categories', 'menu_items', 'tables', 'orders', 'order_items', 'payments',
    'receipt_templates', 'receipts', 'settings', 'plans', 'subscriptions',
    'restaurant_payment_accounts', 'printers', 'pos_devices', 'sync_events'
  ]
  loop
    if exists (select 1 from information_schema.tables where table_schema = 'public' and table_name = t)
       and exists (select 1 from information_schema.columns where table_schema = 'public' and table_name = t and column_name = 'updated_at') then
      execute format('drop trigger if exists trg_%I_updated_at on public.%I', t, t);
      execute format('create trigger trg_%I_updated_at before update on public.%I for each row execute function public.set_updated_at()', t, t);
    end if;
  end loop;
end $$;

commit;

-- NOTE:
-- After this migration, run the RLS migration only after your app creates profiles,
-- restaurants, and restaurant_staff rows correctly. Enabling strict RLS too early can
-- block the current demo app from reading/writing during development.
