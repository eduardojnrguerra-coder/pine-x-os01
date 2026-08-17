# Pine X Pocket OS

A mobile business-management app for solo tradespeople (mechanics, plumbers, electricians, etc.) — jobs, customers, quotes/invoices, and an AI assistant, built to work fully offline with optional cloud sync.

## Architecture

The repo has three parts:

| Part | Path | Stack |
| --- | --- | --- |
| Mobile app | `app/`, `src/` | Expo (React Native) + `expo-router`, Supabase (auth + Postgres) |
| Admin & marketing site | `pine-x-pocket-os/` | Next.js 15 (App Router), Tailwind CSS |
| AI gateway | `server/ai-gateway/` | Standalone Node HTTP server, proxies to a self-hosted Ollama model |

The mobile app is local-first: all data lives on-device by default (encrypted, see below) and works with no account. Signing in to a "Cloud Account" turns on Supabase sync, gated entirely by Postgres Row Level Security — see `supabase/migrations/20260602_pocket_os_foundation.sql` and `docs/supabase-security-plan.md`.

## Setup

**Mobile app** (repo root):

```bash
npm install
npm run start
```

Copy `.env.example` to `.env` and fill in the Supabase project values to enable cloud sync; without them the app runs entirely offline against local mock data.

**Admin/marketing site** (`pine-x-pocket-os/`):

```bash
cd pine-x-pocket-os
npm install
npm run dev
```

Copy `pine-x-pocket-os/.env.example` to `pine-x-pocket-os/.env.local` and set `ADMIN_PASSWORD`/`ADMIN_SESSION_SECRET` to reach `/admin`.

**AI gateway** (`server/ai-gateway/`):

```bash
npm run ai:gateway
```

See `server/ai-gateway/README.md` for its required env vars.

## Security model

- **Row Level Security is the real data boundary.** Every business-owned table (`customers`, `jobs`, `invoices`, ...) is scoped by `business_id` and gated by an `is_business_member()` Postgres function — client-side scoping in `src/state/AppContext.tsx` is bookkeeping for the UI, not a security control.
- **Admin dashboard auth.** `pine-x-pocket-os/middleware.ts` gates every `/admin/*` route behind a signed, `httpOnly` session cookie (`pine-x-pocket-os/lib/adminSession.ts`, HMAC-SHA256 over an expiry timestamp). The login form (`app/admin/login/`) checks the submitted password against `ADMIN_PASSWORD` with a timing-safe comparison and rate-limits attempts per IP.
- **AI gateway auth.** `server/ai-gateway/auth.ts` verifies every request's Supabase bearer token via `supabase.auth.getUser()` — it never trusts a client-supplied `userId`. When a service-role key is configured, it also checks the caller is an active member of the `business_id` they're claiming before using it.
- **Encrypted on-device storage.** `src/lib/secureStorage.ts` implements the standard Supabase/Expo "large secure store" pattern: an AES-256 key lives in the platform Keychain/Keystore (via `expo-secure-store`), and it's used to encrypt the Supabase session and the full local app state (customers, jobs, invoices) before they're written to `AsyncStorage`.
- **No secrets ship to the client.** The mobile app only ever holds the Supabase anon key (`EXPO_PUBLIC_*`); service-role keys and the private Ollama host URL stay server-side only, enforced at runtime by `assertNoServiceRoleKey()` in `src/lib/supabase/client.ts`.

## Testing

- `npm run typecheck` (root and `pine-x-pocket-os/`)
- `.maestro/*.yaml` — end-to-end UI flows for the mobile app, run via [Maestro](https://maestro.mobile.dev/)
