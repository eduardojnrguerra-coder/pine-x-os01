# Pine X AI Gateway

Production mobile builds should use:

```env
EXPO_PUBLIC_AI_PROVIDER=gateway
EXPO_PUBLIC_AI_GATEWAY_URL=https://api.pinexsystems.co.za
EXPO_PUBLIC_OLLAMA_MODEL=qwen3:8b
```

The gateway runs next to the private Ollama host and uses backend-only env vars:

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:8b
AI_TIMEOUT_MS=25000
AI_MAX_PROMPT_CHARS=12000
AI_RATE_LIMIT_PER_MINUTE=20
```

Auth env (required — the gateway verifies every request's Supabase session before calling the model):

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
```

Optional env:

```env
SUPABASE_SERVICE_ROLE_KEY=
ALLOWED_ORIGIN=
PORT=8787
```

`SUPABASE_URL`/`SUPABASE_ANON_KEY` are used to verify the caller's bearer token via `supabase.auth.getUser()` — the gateway never trusts a `userId` sent in the request body. `SUPABASE_SERVICE_ROLE_KEY` is optional and, when set, is used to confirm the verified user is an active member of the `businessId` they're claiming (via the `business_members` table) rather than trusting it outright. Without it, the gateway still authenticates the caller but skips business-membership verification.

`ALLOWED_ORIGIN` should always be set in production (e.g. to the mobile app's own domain or nothing, since the mobile app doesn't call the gateway from a browser). If it's unset, the gateway defaults to `*` in development and to no CORS header at all (deny cross-origin) in production.

Run locally:

```bash
npm run ai:gateway
```

Endpoints:

- `GET /health`
- `GET /ai/status`
- `POST /ai/test`
- `POST /ai/chat`

The gateway requires a valid Supabase bearer token on every `/ai/*` request, never returns `OLLAMA_BASE_URL` to the mobile app, strips model thinking text, rate limits requests (keyed on the verified user, not a client-supplied one), and logs only sanitized metadata.

See `docs/ai-gateway-deployment.md` for deployment steps and production safety rules.
