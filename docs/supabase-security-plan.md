# Supabase Security Plan

## Principle

Every private business record must be scoped by:

- `user_id`
- `business_id`
- `created_at`
- `updated_at`

The mobile app may use only:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

The mobile app must never contain:

- Supabase service role key
- Payment provider secrets
- OAuth client secrets
- AI gateway admin keys
- Webhook signing secrets

## Tables

Private tables:

- `profiles`
- `businesses`
- `business_members`
- `customers`
- `jobs`
- `quotes`
- `quote_items`
- `invoices`
- `invoice_items`
- `reminders`
- `documents`
- `ai_memory`
- `ai_chats`
- `review_requests`
- `referrals`
- `custom_automation_requests`
- `integration_connections`
- `integration_requests`
- `support_reports`
- `subscriptions`
- `usage_counters`
- `app_settings`
- `help_events`
- `analytics_events_safe`

Public/semi-public tables:

- `public_business_profiles`
- `public_requests`

## RLS Rules

- Users can read and update only their own profile.
- Users can access a business only when they are listed in `business_members`.
- Users can access business-owned records only for businesses they belong to.
- Published public business profiles can be read publicly.
- Public customer requests can be inserted publicly but cannot be read publicly.
- Subscription writes and billing validation must be handled by backend/webhooks later.

## Public / Private Separation

Public profile data may include:

- Business name
- Logo
- Services
- Area served
- Public phone/WhatsApp/email
- Opening hours
- Published review link

Private data must never be public:

- Customer lists
- Customer phone numbers and addresses
- Jobs
- Quotes
- Invoices
- Invoice line items
- Banking details
- AI prompts
- Imported files
- Internal notes
- Payment or billing identifiers

## Admin / Service Role

Service role keys are backend-only.

Use service role only for:

- Billing webhooks
- Admin support tools
- Provider OAuth token storage
- Secure AI gateway operations
- Automation execution

Never expose service role keys through `EXPO_PUBLIC`.

## Analytics Safety

Safe analytics may include:

- Event name
- Screen
- Plan
- Status
- Count
- Entity type

Analytics must not include:

- Customer names
- Phone numbers
- Addresses
- Invoice contents
- Bank details
- AI prompts with customer data
- Imported document contents

## Production Checklist

- RLS enabled on every private table.
- Policies tested with two separate users and businesses.
- Public profile policy tested for published/draft states.
- Public request insert tested anonymously.
- Service role key stored only in backend environment.
- Billing webhook writes subscription records server-side.
- OAuth tokens stored only in backend-owned tables or vault.

