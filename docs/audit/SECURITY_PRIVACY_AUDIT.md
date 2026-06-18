# Pine X Pocket OS - Security And Privacy Audit

## Secret Scan Summary

No `.env` files were found in the inspected project root. `.gitignore` includes `.env`, `.env.*`, `node_modules`, `.expo`, `dist`, and `build`.

The mobile Supabase client uses:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

The service role key appears only in backend/docs contexts, not as a mobile app env variable.

## Positive Findings

- `.env` and `.env.*` are ignored.
- Supabase service role key is documented as backend-only.
- Supabase migration includes RLS enable statements and policies.
- AI provider flags block direct Ollama in production.
- Analytics/event logging is designed to be privacy-safe.
- Error logger is intended to log safe metadata only.
- App Health debug info is designed to avoid private customer data.

## Security Risks

### P0/P1: AsyncStorage stores sensitive operational data locally

- Location: `src/state/AppContext.tsx`
- Observed: Customers, jobs, invoices, documents, AI chats/memory, and settings are persisted in AsyncStorage.
- Risk: Device compromise/backups can expose business/customer data.
- Fix: Identify sensitive fields, use SecureStore/encrypted storage where practical, add app-level privacy docs, and avoid storing bank/customer secrets unnecessarily.

### P1: Supabase RLS is planned but not proven live

- Location: `supabase/migrations/20260602_pocket_os_foundation.sql`
- Observed: RLS policies exist in migration file.
- Risk: If not applied/tested, cloud data separation is unproven.
- Fix: Apply migrations to staging, run multi-user RLS tests, and add automated policy tests.

### P1: Public profiles/requests need careful private/public data separation

- Location: `public_business_profiles`, `public_requests`, portal routes.
- Risk: Public profile must expose only intentionally public data. Public requests should allow insert, not public read.
- Fix: Keep public profile payload minimal, validate slug ownership, sanitize customer request input server-side.

### P1: Billing entitlements are local/mock

- Risk: Users can manipulate local state if used for paid access.
- Fix: Server/provider-validated entitlements before paid launch.

### P1: AI privacy depends on context builder discipline

- Risk: AI prompts can accidentally include customer/private data.
- Fix: Add redaction/context tests and log only safe summaries.

### P1: Nested generated Next folder

- Location: `pine-x-pocket-os/`
- Risk: Adds stale generated files and another `node_modules` tree, increasing audit and secret-scan noise.
- Fix: Remove or split into a separate repo/project.

## Privacy Requirements Before Store Launch

1. Public privacy policy URL.
2. Support/contact URL.
3. Data deletion process.
4. Export-my-data process.
5. App Store privacy nutrition labels / Play Data Safety answers.
6. Clear permission rationale for notifications, photos, contacts, calendar.
7. AI data handling statement.
8. Billing/subscription terms once payments are live.

## Recommended Security Tests

- Verify no `SUPABASE_SERVICE_ROLE_KEY` is present in app bundle/env.
- Verify production AI provider cannot use LAN/private Ollama URLs.
- Verify analytics events never include customer names/phones/addresses/invoice items.
- Verify RLS denies cross-business reads/writes.
- Verify public profile read only exposes published public data.
- Verify public request insert cannot read other requests.
- Verify support report debug info excludes private data.
