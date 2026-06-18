# Pine X Pocket OS - Release Blockers

This file lists issues that should be closed before a public paid launch. Private beta can continue if testers are told clearly what is real, local-only, and placeholder.

## P0 Blockers

### P0-1: Expo native dependency health is not clean

- Location: `package.json`, `package-lock.json`, `app.json`, `node_modules`
- Observed: `npx expo-doctor` failed 3 checks. It reported missing peer dependency `expo-font`, duplicate native module dependencies for `expo-font`, and package versions not matching Expo SDK 54 expectations.
- Expected: Expo Doctor should pass before EAS/dev/store builds.
- User impact: A build that works in Expo Go/export may fail or behave differently in development builds and production store builds.
- Business impact: App store launch delays, native runtime surprises, and harder debugging.
- Severity: P0
- Fix recommendation: Use `npx expo install --check`, install missing SDK-compatible dependencies, align `expo`, `expo-router`, and `babel-preset-expo` to SDK 54-compatible versions, then rerun Expo Doctor.
- Effort: 0.5-1 day
- Blocks launch: Yes

### P0-2: Paid subscription layer is still mock/client-only

- Location: `src/lib/billing/mockSubscriptionProvider.ts`, `src/components/billing/PricingScreen.tsx`, `src/components/billing/UpgradeModal.tsx`, `src/lib/billing/entitlements.ts`
- Observed: Pricing and entitlements exist, but purchase/restore/manage subscription flows are placeholders. Status `mock` grants access locally.
- Expected: Real App Store / Google Play / RevenueCat or backend-validated subscription state before paid public launch.
- User impact: Users cannot actually subscribe or restore purchases.
- Business impact: Revenue capture is not possible and entitlement state can be manipulated client-side.
- Severity: P0 for paid launch; P1 for unpaid beta.
- Fix recommendation: Integrate RevenueCat or a backend subscription endpoint, validate entitlements server-side, and keep local state as cache only.
- Effort: 3-7 days
- Blocks launch: Yes for paid launch

### P0-3: Cloud sync/account flow is not production-proven

- Location: `src/lib/supabase/*`, `src/lib/sync/*`, `supabase/migrations/20260602_pocket_os_foundation.sql`, `src/state/AppContext.tsx`
- Observed: Supabase client/migrations/RLS planning exist, but app still falls back to local mock auth when Supabase env is missing. Sync queue handles upsert only and delete sync is explicitly not implemented.
- Expected: Real signup/login/business creation, cloud restore, conflict handling, and RLS verification before promising cloud accounts.
- User impact: Users may expect their data to survive phone changes, but production sync is not fully proven.
- Business impact: Data-loss risk and support burden.
- Severity: P0 if launch promise includes cloud accounts; P1 for local-only beta.
- Fix recommendation: Deploy Supabase project, apply migrations, verify RLS with real accounts, implement sync processing and conflict strategy, and clearly label demo mode.
- Effort: 5-10 days
- Blocks launch: Yes for cloud SaaS launch

### P0-4: No automated release gate exists

- Location: `package.json`, `.github` missing
- Observed: `npm run typecheck` and `npm run build` pass. `npm run lint` and `npm test` fail because scripts do not exist. Maestro flows exist but are not wired into CI.
- Expected: CI should run typecheck, lint, export/build, and at least smoke tests before release.
- User impact: Bugs can ship unnoticed.
- Business impact: Fragile launch process and higher support cost.
- Severity: P0 for public launch
- Fix recommendation: Add lint/test/validate scripts and GitHub Actions. Keep the first test layer small but mandatory.
- Effort: 1-2 days
- Blocks launch: Yes

### P0-5: Privacy/App Store compliance package is incomplete

- Location: `app.json`, docs, app settings copy
- Observed: Permission descriptions exist, but no production privacy policy/support URL/app store data-safety package is configured in app metadata. Sensitive business data is stored locally in AsyncStorage.
- Expected: Public privacy policy, support URL, data retention/export/deletion story, and platform-specific privacy answers before app store submission.
- User impact: Users do not have enough trust/compliance clarity.
- Business impact: App Store/Play review risk and legal/privacy risk.
- Severity: P0 for store launch
- Fix recommendation: Add privacy/support URLs, document data collection and storage, implement data deletion/export path, and review permissions.
- Effort: 1-3 days
- Blocks launch: Yes

## P1 Issues

1. `npm audit --audit-level=low` reports 22 vulnerabilities. Fix carefully because some automated fixes propose major Expo/React Native upgrades.
2. EAS project ID is empty in `app.json`, so production push/build workflows are not ready.
3. Public Business Profile and customer portal are local previews, not real public backend pages.
4. Quotes/invoices include send/share placeholders, but real PDF generation, payment links, and approval links are not complete.
5. AI Gateway exists but production gateway uses one configured model while mobile direct mode has richer model routing.
6. Direct Ollama LAN testing failed from this environment, so local AI availability is unverified here.
7. AppContext is very large and centralizes many domains, increasing regression/performance risk.
8. Several non-chat IDs use timestamp-only or timestamp-heavy IDs, especially documents and activity logs.
9. Some React keys are derived from display text and can duplicate.
10. AsyncStorage stores business/customer/job/document state in plaintext on-device.
11. Notifications are mostly local/demo; Expo project ID/push-token setup is not production-ready.
12. A nested `pine-x-pocket-os` Next.js/generated folder exists inside the repo and should be removed or deliberately separated.
13. Settings is overloaded and may overwhelm non-technical users.
14. App icon/splash/adaptive icon asset readiness was not proven.
