# Pine X Pocket OS — admin & marketing site

Next.js 15 App Router project with two parts:

- `/` — public marketing landing page.
- `/admin` — internal dashboard (users, businesses, subscriptions, custom automation requests, support inbox, beta users, AI gateway health). Currently backed by static data in `app/admin/adminData.ts`; intended to connect to the Supabase project used by the mobile app once a real backend is wired up.

## Admin auth flow

`/admin/*` is protected by `middleware.ts`, which checks a signed `admin_session` cookie (`lib/adminSession.ts`, HMAC-SHA256, 12-hour expiry) and redirects to `/admin/login` if it's missing or invalid.

`app/admin/login/actions.ts` handles sign-in: it rate-limits attempts per IP (`lib/rateLimit.ts`), compares the submitted password against `ADMIN_PASSWORD` using a timing-safe comparison, and on success sets an `httpOnly`, `sameSite=lax` cookie (`secure` in production) signed with `ADMIN_SESSION_SECRET`. There's a "Log out" action in the sidebar that clears it.

This is a single shared admin password, not per-user accounts — appropriate for a small internal tool with one team. If the dashboard grows multiple distinct admin users, this should move to real per-user auth (e.g. Supabase Auth with an `admin` role check) instead.

## Setup

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD and ADMIN_SESSION_SECRET
npm run dev
```

## Env vars

See `.env.example`:

- `ADMIN_PASSWORD` — shared password checked at `/admin/login`.
- `ADMIN_SESSION_SECRET` — HMAC signing secret for admin session cookies. Rotating it logs everyone out.
- `NEXT_PUBLIC_AI_GATEWAY_URL` — base URL used by the "AI Gateway Health" panel to call `/health`, `/ai/status`, `/ai/test`.
