# Pine X Pocket OS - Audit Evidence

## Repository

- Working directory: `C:\Users\eduar\Documents\Pine X Pocket Os`
- Git branch: `main`
- Git remote: `origin https://github.com/eduardojnrguerra-coder/pine-x-pocket-os.git`
- Current git status at audit time: many modified and untracked files existed before audit documentation was created.

## Commands Run

### `pwd`

Result: `C:\Users\eduar\Documents\Pine X Pocket Os`

### `git status --short`

Result: existing modified/untracked project files were present before audit documentation was created.

### `git remote -v`

Result: GitHub remote configured.

### `npm run typecheck`

Result: Passed.

Script:

```text
tsc --noEmit
```

### `npm run build`

Result: Passed.

Script:

```text
expo export
```

Output summary:

- iOS bundle created.
- Android bundle created.
- Static export output written to `dist`.

### `npm run lint`

Result: Failed because no script exists.

### `npm test`

Result: Failed because no script exists.

### `npx expo-doctor`

Result: Failed 3 checks.

Key findings:

1. Missing peer dependency `expo-font` for `@expo/vector-icons`.
2. Duplicate native module dependencies for `expo-font`.
3. Package versions not aligned with Expo SDK expectations: `expo`, `expo-router`, and `babel-preset-expo`.

### `npm audit --audit-level=low`

Result: Failed.

Summary:

- 22 vulnerabilities.
- 1 low.
- 21 moderate.

Important packages/advisories included:

- `esbuild` arbitrary file read risk when dev server runs on Windows.
- `js-yaml` denial of service via dependency chain.
- `postcss` line return parsing issue via Expo chain.
- `tar` file smuggling via dependency chain.
- `uuid` inefficiency issue via Expo chain.

Some automatic fixes propose major Expo/React Native upgrades. Do not apply force fixes blindly.

## Configuration Evidence

### `package.json`

Scripts:

- `start`: `expo start`
- `android`: `expo start --android`
- `ios`: `expo start --ios`
- `web`: `expo start --web`
- `ai:gateway`: `tsx server/ai-gateway/index.ts`
- `typecheck`: `tsc --noEmit`
- `build`: `expo export`

Missing:

- `lint`
- `test`
- `validate`

### `app.json`

- App name: Pine X Pocket OS
- Slug: pine-x-pocket-os
- iOS bundle: `com.pinexsystems.pocketos`
- Android package: `com.pinexsystems.pocketos`
- EAS projectId: empty string
- Permissions include notifications, photos, contacts, calendar.

### `.gitignore`

Includes:

- `node_modules/`
- `.expo/`
- `.env`
- `.env.*`
- `dist/`
- `build/`

## Code Evidence Highlights

### Chat duplicate key fix exists

- `src/lib/ai/messageIds.ts` creates unique chat IDs and repairs duplicate persisted message IDs.
- `src/state/AppContext.tsx` calls `repairDuplicateMessageIds` during hydration and save.
- `app/(tabs)/assistant.tsx` uses `keyExtractor={(message) => message.id}` with deduped messages.

### Remaining key/ID risks

- `app/documents/[id].tsx` uses line item description as key.
- Help steps use step text as key.
- Several records still use `Date.now()` IDs.
- `src/state/AppContext.tsx` document IDs use `d-${Date.now()}`.

### Supabase security planning exists

- `src/lib/supabase/client.ts` uses anon key only.
- `supabase/migrations/20260602_pocket_os_foundation.sql` includes RLS enable statements and policies.
- `docs/supabase-security-plan.md` states service role must stay backend-only.

### Sync gaps

- `src/lib/sync/syncQueue.ts` handles upsert queue.
- Delete sync returns “Delete sync is not implemented yet.”

### Billing state

- `src/lib/billing/plans.ts` defines Free, Starter, Pro, Team, Founding 100.
- `src/lib/billing/mockSubscriptionProvider.ts` is still placeholder/mock.
- `src/components/billing/PricingScreen.tsx` states subscriptions are mocked.

### AI state

- `src/lib/ai/aiConfig.ts` defines gateway/direct/mock modes and qwen model names.
- `src/lib/ai/providers.ts` blocks direct Ollama outside dev.
- `server/ai-gateway/ollama.ts` uses one `OLLAMA_MODEL`, default `qwen3:8b`.

## Competitor Evidence

Official source pages reviewed:

- Jobber field service management: quotes, scheduling, invoicing/payments, customer communication, reports, integrations.
- Housecall Pro features: scheduling, automated invoicing, dispatching, payments, AI, reporting.
- ServiceM8: digital job cards, notes/photos, text/email clients, estimates/invoices, mobile payments, QuickBooks/Xero sync, offline access.
- Tradify: inquiries, estimates, quotes, jobs, staff, invoices, online payments, price/profit tools.
