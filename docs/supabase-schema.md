# Supabase Schema and Security Plan

This document is the production data plan for Pine X Pocket OS. It is intentionally backend-ready, but the mobile app must keep working in demo/local mode until Supabase is configured.

## Mobile Environment Variables

The mobile app may only use public client variables:

```env
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_ANON_KEY=
```

Never put `SUPABASE_SERVICE_ROLE_KEY`, payment provider secrets, OAuth client secrets, webhook secrets, or private AI provider secrets in the mobile app or any `EXPO_PUBLIC_` variable.

## Scope Rules

Every private business-owned record must include:

- `id`
- `user_id`
- `business_id`
- `created_at`
- `updated_at`

The app uses camelCase locally (`userId`, `businessId`) and maps to Supabase snake_case (`user_id`, `business_id`) when syncing.

## Planned Tables

### profiles
Purpose: One profile per Supabase auth user.

Important fields:
- `id` references `auth.users.id`
- `email`
- `display_name`
- `default_business_id`
- `created_at`
- `updated_at`

RLS: users can read and update only their own profile.

### businesses
Purpose: Business account/profile for Pocket OS.

Important fields:
- `id`
- `user_id`
- `business_id`
- `business_name`
- `owner_name`
- `phone`
- `whatsapp`
- `email`
- `service_area`
- `business_type`
- `logo_uri`
- `vat_registered`
- `vat_number`
- `banking_details`
- `payment_link`
- `created_at`
- `updated_at`

RLS: users can access businesses where they are a member.

### business_members
Purpose: Membership and future Team plan access.

Important fields:
- `id`
- `user_id`
- `business_id`
- `role`
- `status`
- `created_at`
- `updated_at`

RLS: users can read memberships for businesses they belong to. Owner/admin rules should be handled by backend policies.

### customers
Purpose: Private customer records.

Important fields:
- `id`
- `user_id`
- `business_id`
- `name`
- `phone`
- `whatsapp`
- `email`
- `address`
- `notes`
- `last_contacted_at`
- `follow_up_due_at`
- `sync_status`
- `last_synced_at`
- `local_updated_at`
- `remote_updated_at`
- `created_at`
- `updated_at`

RLS: users can only access customers for businesses they belong to.

### jobs
Purpose: Daily work and job-to-cash flow.

Important fields:
- `id`
- `user_id`
- `business_id`
- `customer_id`
- `title`
- `description`
- `status`
- `scheduled_at`
- `due_date`
- `address`
- `notes`
- `quote_id`
- `invoice_id`
- `amount`
- `payment_status`
- `sync_status`
- `created_at`
- `updated_at`

RLS: users can only access jobs for businesses they belong to.

### quotes
Purpose: Quote headers.

Important fields:
- `id`
- `user_id`
- `business_id`
- `customer_id`
- `job_id`
- `quote_number`
- `status`
- `subtotal`
- `tax`
- `total`
- `valid_until`
- `sent_at`
- `accepted_at`
- `created_at`
- `updated_at`

RLS: users can only access quotes for businesses they belong to.

### quote_items
Purpose: Quote line items.

Important fields:
- `id`
- `user_id`
- `business_id`
- `quote_id`
- `description`
- `quantity`
- `unit_price`
- `discount`
- `line_total`
- `created_at`
- `updated_at`

RLS: users can only access quote items for businesses they belong to.

### invoices
Purpose: Invoice headers.

Important fields:
- `id`
- `user_id`
- `business_id`
- `customer_id`
- `job_id`
- `invoice_number`
- `status`
- `subtotal`
- `tax`
- `total`
- `due_date`
- `sent_at`
- `paid_at`
- `created_at`
- `updated_at`

RLS: users can only access invoices for businesses they belong to.

### invoice_items
Purpose: Invoice line items.

Important fields:
- `id`
- `user_id`
- `business_id`
- `invoice_id`
- `description`
- `quantity`
- `unit_price`
- `discount`
- `line_total`
- `created_at`
- `updated_at`

RLS: users can only access invoice items for businesses they belong to.

### reminders
Purpose: Job, customer, quote, invoice, and follow-up reminders.

Important fields:
- `id`
- `user_id`
- `business_id`
- `title`
- `due_at`
- `status`
- `created_at`
- `updated_at`

RLS: users can only access reminders for businesses they belong to.

### documents
Purpose: Current local quote/invoice document payload while split quote/invoice tables mature.

Important fields:
- `id`
- `user_id`
- `business_id`
- `type`
- `number`
- `status`
- `customer_id`
- `job_id`
- `subtotal`
- `vat_amount`
- `total`
- `payload` jsonb
- `created_at`
- `updated_at`

RLS: users can only access documents for businesses they belong to.

### ai_memory
Purpose: Safe AI memory and preferences.

Important fields:
- `id`
- `user_id`
- `business_id`
- `key`
- `value` jsonb
- `source`
- `created_at`
- `updated_at`

RLS: users can only access AI memory for businesses they belong to. Do not store raw private prompts if avoidable.

### ai_chats
Purpose: Safe AI chat summaries and action results.

Important fields:
- `id`
- `user_id`
- `business_id`
- `screen`
- `role`
- `safe_summary`
- `created_at`
- `updated_at`

RLS: users can only access AI chats for businesses they belong to. Do not store internal model thinking.

### public_business_profiles
Purpose: Public business card/profile settings.

Important fields:
- `id`
- `user_id`
- `business_id`
- `slug`
- `business_name`
- `logo_uri`
- `description`
- `services`
- `area_served`
- `phone`
- `whatsapp`
- `email`
- `opening_hours`
- `review_link`
- `is_published`
- `branding_enabled`
- `created_at`
- `updated_at`

RLS: owners can manage their profile. Public read is allowed only where `is_published = true`, and only for public-safe columns.

### public_requests
Purpose: Customer booking/request submissions from public business cards.

Important fields:
- `id`
- `business_id`
- `customer_name`
- `customer_phone`
- `service_needed`
- `address`
- `preferred_date`
- `message`
- `status`
- `created_at`
- `updated_at`

RLS: anonymous users may insert limited public requests. Anonymous users must not read requests. Business members can read their own business requests.

### review_requests
Purpose: Review request tracking.

Important fields:
- `id`
- `user_id`
- `business_id`
- `customer_id`
- `job_id`
- `channel`
- `message`
- `status`
- `sent_at`
- `created_at`
- `updated_at`

RLS: users can only access review requests for businesses they belong to.

### referrals
Purpose: Invite & Earn tracking.

Important fields:
- `id`
- `user_id`
- `business_id`
- `referral_code`
- `referral_link`
- `referred_by`
- `referred_user_id`
- `status`
- `reward_status`
- `created_at`
- `updated_at`

RLS: users can only access referrals for their own business. Public referral resolution should happen through backend-safe endpoints.

### custom_automation_requests
Purpose: Monetised Pine X Systems quick automation and integration requests.

Important fields:
- `id`
- `user_id`
- `business_id`
- `business_name`
- `contact_name`
- `email`
- `whatsapp`
- `title`
- `description`
- `location_in_app`
- `current_process`
- `frequency`
- `urgency`
- `budget_range`
- `attachment_uris`
- `status`
- `estimated_price_range`
- `created_at`
- `updated_at`

RLS: users can create and read their own business requests. Pine X admin review requires backend/admin role, not mobile service keys.

### integration_connections
Purpose: Connected tool state.

Important fields:
- `id`
- `user_id`
- `business_id`
- `provider`
- `category`
- `status`
- `connected_at`
- `disconnected_at`
- `last_sync_at`
- `last_error`
- `settings` jsonb
- `created_at`
- `updated_at`

RLS: users can read connections for their business. OAuth secrets/tokens must live in backend-only storage, not in this table if readable by client.

### integration_requests
Purpose: Requests for future/custom integrations.

Important fields:
- `id`
- `user_id`
- `business_id`
- `provider_requested`
- `description`
- `priority`
- `budget_range`
- `status`
- `created_at`
- `updated_at`

RLS: users can access their own business requests.

### support_reports
Purpose: Report a Problem submissions.

Important fields:
- `id`
- `user_id`
- `business_id`
- `description`
- `screen`
- `urgency`
- `contact_allowed`
- `contact`
- `safe_context` jsonb
- `status`
- `created_at`
- `updated_at`

RLS: users can create and view their own reports. Reports must never include full customer data, bank details, raw AI prompts, or imported file contents.

### subscriptions
Purpose: Billing state and entitlement source cache.

Important fields:
- `id`
- `user_id`
- `business_id`
- `plan_id`
- `status`
- `provider`
- `provider_customer_id`
- `provider_subscription_id`
- `current_period_start`
- `current_period_end`
- `cancel_at_period_end`
- `is_founding_100`
- `created_at`
- `updated_at`

RLS: users can read their own subscription state. Provider webhooks and trusted status updates must happen on the backend.

### usage_counters
Purpose: Monthly plan usage counts.

Important fields:
- `id`
- `user_id`
- `business_id`
- `month`
- `customers_count`
- `active_jobs_count`
- `quotes_created`
- `invoices_created`
- `ai_messages_used`
- `exports_used`
- `created_at`
- `updated_at`

RLS: users can read their own usage counters. Production enforcement should be validated server-side.

### app_settings
Purpose: Business-level settings.

Important fields:
- `id`
- `user_id`
- `business_id`
- `notification_settings` jsonb
- `ai_settings` jsonb
- `invoice_settings` jsonb
- `feature_flags` jsonb
- `created_at`
- `updated_at`

RLS: users can access settings for businesses they belong to.

### help_events
Purpose: Privacy-safe help usage tracking.

Important fields:
- `id`
- `user_id`
- `business_id`
- `article_id`
- `screen`
- `action`
- `created_at`
- `updated_at`

RLS: users can access their own help events. Analytics aggregation should be backend/admin only.

### analytics_events_safe
Purpose: Privacy-safe product analytics events.

Important fields:
- `id`
- `user_id`
- `business_id`
- `event_name`
- `properties` jsonb
- `created_at`
- `updated_at`

RLS: insert own events only. Do not store customer names, phone numbers, addresses, invoice line items, bank details, raw prompts, imported files, or OAuth/payment secrets.

## Row Level Security Plan

Enable RLS on every private table before production.

Recommended helper logic:

```sql
-- Example membership check helper.
create or replace function public.is_business_member(target_business_id uuid)
returns boolean
language sql
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.business_members
    where business_members.business_id = target_business_id
      and business_members.user_id = auth.uid()
      and business_members.status = 'active'
  );
$$;
```

Example private table policy pattern:

```sql
alter table public.customers enable row level security;

create policy "business members can read customers"
on public.customers
for select
using (public.is_business_member(business_id));

create policy "business members can insert customers"
on public.customers
for insert
with check (auth.uid() = user_id and public.is_business_member(business_id));

create policy "business members can update customers"
on public.customers
for update
using (public.is_business_member(business_id))
with check (auth.uid() = user_id and public.is_business_member(business_id));
```

Public profile policy pattern:

```sql
alter table public.public_business_profiles enable row level security;

create policy "published profiles are public"
on public.public_business_profiles
for select
using (is_published = true);

create policy "members manage public profile"
on public.public_business_profiles
for all
using (public.is_business_member(business_id))
with check (auth.uid() = user_id and public.is_business_member(business_id));
```

Public request policy pattern:

```sql
alter table public.public_requests enable row level security;

create policy "anyone can submit public request"
on public.public_requests
for insert
with check (business_id is not null);

create policy "members can read public requests"
on public.public_requests
for select
using (public.is_business_member(business_id));
```

## Local-First Sync Plan

Pocket OS should remain useful when internet is weak.

Rules:

1. Save locally first.
2. Add `sync_status = pending` when in cloud mode.
3. Queue a sync operation.
4. Attempt Supabase upsert when online/configured.
5. If sync fails, keep data local and show a friendly sync message.
6. Do not overwrite newer data blindly.
7. If conflict timestamps are unclear, keep the phone copy and mark the record for review.

Sync statuses:

- `local_only`
- `pending`
- `syncing`
- `synced`
- `failed`

## Data Migration From Demo Mode

If existing phone data is found after login, ask first:

- Move to my account
- Keep on this phone
- Delete demo data

Never auto-upload private phone/demo data without confirmation.

## Backend-Only Responsibilities

These must not happen directly from the mobile app in production:

- Supabase service role usage
- Billing webhook validation
- RevenueCat secret handling
- OAuth token exchange/storage
- Payment provider secret handling
- AI gateway provider secrets
- Admin review of custom automation requests
- Cross-business analytics aggregation

## Launch Checklist

Before production launch:

- Create real Supabase migrations from this schema plan.
- Enable RLS on every private table.
- Verify all business-owned tables require `user_id` and `business_id`.
- Confirm public profile read policies expose public-safe fields only.
- Confirm public request insert cannot be abused to read private data.
- Confirm mobile app only contains anon key and public URL.
- Confirm service role key exists only in backend environment.
- Test signup, login, logout, password reset, session restore.
- Test demo-to-cloud migration confirmation.
- Test sync failure with no internet.
- Test conflict handling with stale cloud data.
- Test export only exports current business data.

## Customer Portal + Booking + Payment Link Layer

These customer-facing records are prepared for future hosted URLs:

- `https://pocket.pinexsystems.co.za/c/{{customerPortalToken}}`
- `https://pocket.pinexsystems.co.za/job/{{publicJobToken}}`

Public URLs must use secure random tokens. Do not expose raw customer, job, quote, or invoice IDs in public links.

### customer_portal_links
Purpose: Tokenized customer-facing links for jobs, quotes, invoices, customer portals, and booking forms.

Important fields:
- `id`
- `user_id`
- `business_id`
- `customer_id`
- `job_id`
- `quote_id`
- `invoice_id`
- `token`
- `type`
- `status`
- `expires_at`
- `last_viewed_at`
- `view_count`
- `created_at`
- `updated_at`

RLS: business members can manage their own links. Public token resolution must happen through a backend-safe public endpoint that returns only customer-safe fields.

### quote_acceptances
Purpose: Records when a customer accepts a quote from a public/customer-facing view.

Important fields:
- `id`
- `user_id`
- `business_id`
- `quote_id`
- `customer_id`
- `accepted_at`
- `customer_name`
- `customer_phone`
- `notes`
- `created_at`
- `updated_at`

RLS: business members can read their own quote acceptances. Public acceptance insert must validate the token and must not expose private quote data.

### payment_settings
Purpose: Business payment instructions shown on customer-facing invoices.

Important fields:
- `id`
- `user_id`
- `business_id`
- `bank_name`
- `account_name`
- `account_number`
- `branch_code`
- `payment_link`
- `payment_reference_instructions`
- `created_at`
- `updated_at`

RLS: business members can manage payment settings. Never log bank details. Only show these fields on intended customer-facing invoice/payment views.

Customer-facing previews must never include:

- internal job notes
- internal customer notes
- private automation notes
- AI prompts
- raw sync logs
- private tokens in analytics
- bank details in logs
