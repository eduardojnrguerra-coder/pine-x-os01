# Pine X Pocket OS - Prioritised Roadmap

## Phase 0: Stabilize The Launch Foundation

Goal: make the app safe to test with real beta users.

1. Fix Expo Doctor failures.
2. Add lint/test/validate scripts.
3. Add GitHub Actions CI.
4. Remove or isolate nested `pine-x-pocket-os/` generated project folder.
5. Add privacy/support URL placeholders and release checklist updates.
6. Resolve npm audit issues that can be fixed safely without SDK major upgrades.

## Phase 1: Lock The Core Job-To-Cash Loop

Goal: make Pocket OS valuable even before advanced systems exist.

1. Create first job under 30 seconds.
2. Job detail opens from every job card.
3. Mark done suggests invoice/review.
4. Create invoice from completed job with customer/job prefilled.
5. Generate real PDF quote/invoice.
6. Add payment link/manual EFT fields to invoice.
7. Share via WhatsApp/copy message reliably.
8. Money Waiting updates immediately.

## Phase 2: Cloud And Data Safety

Goal: real users do not lose data.

1. Deploy Supabase staging.
2. Apply migration.
3. Verify RLS with two users/two businesses.
4. Implement real signup/login/business creation flow.
5. Implement upsert/delete sync and conflict resolution.
6. Add migration prompt for local demo data.
7. Add JSON export for current business data.

## Phase 3: Subscription And Billing

Goal: paid plans become real and trustworthy.

1. Integrate RevenueCat or backend billing.
2. Validate entitlements server-side.
3. Add restore/manage subscription flows.
4. Keep data safe on downgrade.
5. Add paywall analytics with privacy-safe events.
6. Test Free limits on device.

## Phase 4: Growth Engine That Helps The User

Goal: users share because it makes them look professional.

1. Real public business profile backend.
2. Customer request/booking link backend.
3. Review request loop with Google review link.
4. Referral tracking backend.
5. Quote approval links.
6. Invoice payment links.

## Phase 5: Pine X AI Gateway

Goal: production AI is safe, structured, and reliable.

1. Add gateway model router for qwen3:4b, qwen3:8b, qwen3-vl:4b.
2. Add Supabase JWT/business membership validation.
3. Add redaction/context-budget tests.
4. Add rate-limit and timeout tests.
5. Add monitoring and App Health integration.

## Phase 6: Pine X Systems Revenue Layer

Goal: custom automation requests become operational revenue.

1. Sync custom automation requests to backend.
2. Add internal admin workflow for Pine X Systems.
3. Add email/WhatsApp notification to Pine X Systems when a request is submitted.
4. Add request status updates back into app.
5. Add deposit/payment workflow later.

## First Batch Prompt

```text
Fix Pine X Pocket OS launch foundation only. Do not redesign the app or add new features.

Tasks:
1. Make `npx expo-doctor` pass for the current Expo SDK 54 project.
2. Add `lint`, `test`, and `validate` scripts without destabilising the app.
3. Add GitHub Actions CI for install, typecheck, lint, and build/export.
4. Remove or isolate the nested generated `pine-x-pocket-os/` folder if it is not intentionally part of the mobile app.
5. Add app-store readiness placeholders/docs for privacy URL, support URL, icon/splash verification, and EAS project ID.
6. Re-run `npm run typecheck`, `npm run lint`, `npm run build`, `npx expo-doctor`, and summarise remaining issues.

Do not touch product UX unless required to fix launch blockers.
```
