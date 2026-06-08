# Pine X Pocket OS Data Security Plan

This plan prepares Pocket OS for a future Supabase or backend launch.

## Core Rules

1. Every private table must include `user_id` and `business_id`.
2. Row Level Security must be enabled before production.
3. Users must only access their own business data.
4. Service role keys must never be placed in the mobile app.
5. Public profile data must be separated from private business data.
6. Sensitive fields must be masked in logs.
7. All backend writes must validate authentication.
8. All backend writes must validate ownership.
9. Support reports must avoid customer private data where possible.
10. Analytics must never include customer names, phone numbers, addresses, invoice line items, AI prompts, or imported file contents.

## Required Private Tables

- customers
- jobs
- quotes
- invoices
- reminders
- ai_memory
- imports
- referrals
- review_requests
- custom_automation_requests
- support_reports

## Public Data Separation

Public business profiles should use a separate public-safe table with only:

- business name
- logo URL
- description
- services
- area served
- public contact details
- opening hours
- published status
- branding status

Private records such as customers, jobs, invoices, notes, AI memory, imports, and payment data must not be exposed through public routes.

## Logging Rules

Safe logs may include:

- error name
- short sanitized message
- screen
- action
- timestamp
- app version
- provider mode

Safe logs must not include:

- customer names
- phone numbers
- addresses
- ID numbers
- bank details
- invoice contents
- full AI prompts
- full imported files
- private documents

## Backend Launch Checklist

- [ ] RLS enabled on every private table.
- [ ] Auth required for private reads/writes.
- [ ] `business_id` enforced server-side.
- [ ] Public profile route reads only public profile data.
- [ ] Service role key kept server-side only.
- [ ] Mobile app uses anon/public keys only where safe.
- [ ] No secret key uses `EXPO_PUBLIC`.
- [ ] Error logs sanitize sensitive fields.
- [ ] Analytics payloads are allowlisted.
- [ ] Support reports are reviewed for sensitive data handling.
