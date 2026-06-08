# Pine X AI Gateway Deployment

## Production Flow

Production AI must use:

`Mobile App -> https://api.pinexsystems.co.za -> Pine X AI Gateway -> Private Ollama / AI provider`

The mobile app must not call Ollama directly in production.

## Mobile Env

```env
EXPO_PUBLIC_AI_PROVIDER=gateway
EXPO_PUBLIC_AI_GATEWAY_URL=https://api.pinexsystems.co.za
```

Development-only direct Ollama mode:

```env
EXPO_PUBLIC_AI_PROVIDER=direct-ollama-dev
EXPO_PUBLIC_OLLAMA_BASE_URL=http://LOCAL_IP:11434
EXPO_PUBLIC_OLLAMA_MODEL=qwen3:8b
```

Do not use direct Ollama mode in production.

## Backend Env

```env
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=qwen3:8b
AI_TIMEOUT_MS=25000
AI_MAX_PROMPT_CHARS=12000
AI_RATE_LIMIT_PER_MINUTE=20
PORT=8787
ALLOWED_ORIGIN=
```

Optional Supabase auth validation env:

```env
SUPABASE_URL=
SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

`SUPABASE_SERVICE_ROLE_KEY` is backend-only. Never expose it through `EXPO_PUBLIC`.

## Local Start

Start Ollama privately:

```bash
ollama serve
ollama pull qwen3:8b
```

Start gateway:

```bash
npm run ai:gateway
```

## Test Gateway

Health:

```bash
curl http://localhost:8787/health
```

Expected:

```json
{ "ok": true, "service": "pine-x-ai-gateway" }
```

AI status:

```bash
curl http://localhost:8787/ai/status
```

AI test:

```bash
curl -X POST http://localhost:8787/ai/test -H "Content-Type: application/json" -d "{}"
```

Expected response includes:

```json
{ "ok": true, "response": "connected" }
```

Chat:

```bash
curl -X POST http://localhost:8787/ai/chat \
  -H "Content-Type: application/json" \
  -d "{\"userId\":\"demo\",\"businessId\":\"demo-business\",\"screen\":\"assistant\",\"message\":\"What must I do today?\",\"localContext\":{}}"
```

## Safety Rules

- Do not return Ollama private URLs to the app.
- Do not return model thinking.
- Do not log full prompts.
- Do not log bank details, ID numbers, private documents, or import file contents.
- Use safe structured responses.
- Use friendly timeout/rate-limit errors.

## Changing Models

Change the backend-only env:

```env
OLLAMA_MODEL=new-model
```

Then restart the gateway and test `/ai/status`.

The mobile app does not need the private model server URL.

## Production Deployment

Deploy the gateway behind:

`https://api.pinexsystems.co.za`

Recommended production checklist:

- TLS configured.
- `OLLAMA_BASE_URL` points to private network/server only.
- Service role key stored only in backend environment.
- Rate limit enabled.
- Auth verification enabled before using production business data.
- `/health`, `/ai/status`, and `/ai/test` monitored.
- Logs reviewed for safe metadata only.

