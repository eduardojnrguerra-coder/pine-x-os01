-- Pine X Pocket OS production backend foundation.
-- Run in Supabase SQL editor or migration pipeline after reviewing policies.

create extension if not exists "pgcrypto";

create table if not exists profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  display_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists businesses (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users(id) on delete cascade,
  business_name text not null,
  business_type text,
  phone text,
  whatsapp text,
  email text,
  service_area text,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists business_members (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  role text not null default 'owner',
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, business_id)
);

create table if not exists customers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  phone text,
  whatsapp text,
  email text,
  address text,
  notes text,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  title text not null,
  description text,
  status text not null default 'New',
  scheduled_date date,
  scheduled_time time,
  address text,
  notes text,
  quote_id uuid,
  invoice_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists quotes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  job_id uuid references jobs(id) on delete set null,
  quote_number text,
  status text not null default 'draft',
  subtotal numeric not null default 0,
  tax numeric not null default 0,
  total numeric not null default 0,
  valid_until date,
  sent_at timestamptz,
  accepted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists quote_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  quote_id uuid not null references quotes(id) on delete cascade,
  description text not null,
  quantity numeric not null default 1,
  unit_price numeric not null default 0,
  discount numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  job_id uuid references jobs(id) on delete set null,
  invoice_number text,
  status text not null default 'draft',
  subtotal numeric not null default 0,
  tax numeric not null default 0,
  total numeric not null default 0,
  due_date date,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists invoice_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  invoice_id uuid not null references invoices(id) on delete cascade,
  description text not null,
  quantity numeric not null default 1,
  unit_price numeric not null default 0,
  discount numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  title text not null,
  due_at timestamptz,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pricebook_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  title text not null,
  description text,
  category text,
  unit_price numeric not null default 0,
  default_quantity numeric not null default 1,
  taxable boolean not null default false,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  document_type text not null,
  status text not null default 'draft',
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ai_memory (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  type text not null,
  title text,
  content text,
  safe_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists ai_chats (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  role text not null,
  content_safe_summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public_business_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  slug text not null unique,
  business_name text not null,
  logo_uri text,
  description text,
  services text[],
  area_served text,
  phone text,
  whatsapp text,
  email text,
  opening_hours text,
  review_link text,
  is_published boolean not null default false,
  branding_enabled boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public_requests (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  customer_name text,
  customer_phone text,
  service_needed text,
  address text,
  preferred_date text,
  message text,
  status text not null default 'new',
  created_at timestamptz not null default now()
);

create table if not exists review_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  customer_id uuid references customers(id) on delete set null,
  job_id uuid references jobs(id) on delete set null,
  channel text,
  message text,
  status text not null default 'created',
  sent_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  referral_code text,
  referral_link text,
  referred_by text,
  referred_user_id uuid,
  status text not null default 'created',
  reward_status text not null default 'none',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists custom_automation_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  business_name text,
  contact_name text,
  email text,
  whatsapp text,
  title text,
  description text,
  location_in_app text,
  current_process text,
  frequency text,
  urgency text,
  budget_range text,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists integration_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  provider text not null,
  category text,
  status text not null default 'not_connected',
  settings jsonb not null default '{}'::jsonb,
  connected_at timestamptz,
  disconnected_at timestamptz,
  last_sync_at timestamptz,
  last_error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists integration_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  provider_requested text,
  description text,
  priority text,
  budget_range text,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists support_reports (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  business_id uuid references businesses(id) on delete set null,
  what_happened text,
  screen_name text,
  urgency text,
  can_contact boolean not null default false,
  contact text,
  app_version text,
  status text not null default 'submitted',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  plan_id text not null default 'free',
  status text not null default 'free',
  provider text not null default 'mock',
  provider_customer_id text,
  provider_subscription_id text,
  current_period_start timestamptz,
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  is_founding_100 boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists usage_counters (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  month text not null,
  customers_count integer not null default 0,
  active_jobs_count integer not null default 0,
  quotes_created integer not null default 0,
  invoices_created integer not null default 0,
  ai_messages_used integer not null default 0,
  exports_used integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(user_id, business_id, month)
);

create table if not exists app_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  business_id uuid not null references businesses(id) on delete cascade,
  settings jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists help_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  business_id uuid references businesses(id) on delete set null,
  article_id text,
  event_type text,
  created_at timestamptz not null default now()
);

create table if not exists analytics_events_safe (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  business_id uuid references businesses(id) on delete set null,
  event_name text not null,
  payload_safe jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create or replace function is_business_member(target_business_id uuid)
returns boolean
language sql
security definer
as $$
  select exists (
    select 1 from business_members
    where business_members.business_id = target_business_id
      and business_members.user_id = auth.uid()
      and business_members.status = 'active'
  );
$$;

alter table profiles enable row level security;
alter table businesses enable row level security;
alter table business_members enable row level security;
alter table customers enable row level security;
alter table jobs enable row level security;
alter table quotes enable row level security;
alter table quote_items enable row level security;
alter table invoices enable row level security;
alter table invoice_items enable row level security;
alter table reminders enable row level security;
alter table pricebook_items enable row level security;
alter table documents enable row level security;
alter table ai_memory enable row level security;
alter table ai_chats enable row level security;
alter table public_business_profiles enable row level security;
alter table public_requests enable row level security;
alter table review_requests enable row level security;
alter table referrals enable row level security;
alter table custom_automation_requests enable row level security;
alter table integration_connections enable row level security;
alter table integration_requests enable row level security;
alter table support_reports enable row level security;
alter table subscriptions enable row level security;
alter table usage_counters enable row level security;
alter table app_settings enable row level security;
alter table help_events enable row level security;
alter table analytics_events_safe enable row level security;

create policy "profiles_self" on profiles for all using (id = auth.uid()) with check (id = auth.uid());
create policy "businesses_member_access" on businesses for all using (is_business_member(id) or owner_user_id = auth.uid()) with check (owner_user_id = auth.uid());
create policy "business_members_self_business" on business_members for select using (user_id = auth.uid() or is_business_member(business_id));
create policy "business_members_owner_insert" on business_members for insert with check (user_id = auth.uid() or is_business_member(business_id));

-- Private business-owned tables: members only.
create policy "customers_business_members" on customers for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "jobs_business_members" on jobs for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "quotes_business_members" on quotes for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "quote_items_business_members" on quote_items for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "invoices_business_members" on invoices for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "invoice_items_business_members" on invoice_items for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "reminders_business_members" on reminders for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "pricebook_items_business_members" on pricebook_items for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "documents_business_members" on documents for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "ai_memory_business_members" on ai_memory for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "ai_chats_business_members" on ai_chats for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "review_requests_business_members" on review_requests for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "referrals_business_members" on referrals for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "automation_requests_business_members" on custom_automation_requests for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "integration_connections_business_members" on integration_connections for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "integration_requests_business_members" on integration_requests for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "subscriptions_business_members_read" on subscriptions for select using (is_business_member(business_id));
create policy "usage_counters_business_members" on usage_counters for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "app_settings_business_members" on app_settings for all using (is_business_member(business_id)) with check (is_business_member(business_id));
create policy "help_events_business_members" on help_events for insert with check (user_id = auth.uid());
create policy "analytics_events_safe_business_members" on analytics_events_safe for insert with check (user_id = auth.uid());
create policy "support_reports_owner_insert" on support_reports for insert with check (user_id = auth.uid() or user_id is null);
create policy "support_reports_owner_read" on support_reports for select using (user_id = auth.uid() or is_business_member(business_id));

-- Public profile read is allowed only for published profiles.
create policy "published_public_profiles_read" on public_business_profiles for select using (is_published = true);
create policy "public_profiles_owner_manage" on public_business_profiles for all using (is_business_member(business_id)) with check (is_business_member(business_id));

-- Public requests can be inserted by anonymous users, but not read publicly.
create policy "public_requests_public_insert" on public_requests for insert with check (true);
create policy "public_requests_business_read" on public_requests for select using (is_business_member(business_id));
