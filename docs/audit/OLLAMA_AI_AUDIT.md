# Pine X Pocket OS - Ollama / AI Audit

## Current AI Architecture

The app has three provider modes:

- `mock`
- `direct-ollama-dev`
- `gateway`

Production default is gateway. Direct Ollama is guarded behind development checks and feature flags.

Key files:

- `src/lib/ai/aiConfig.ts`
- `src/lib/ai/providers.ts`
- `src/lib/ai/modelRouter.ts`
- `src/lib/ai/ollamaProvider.ts`
- `src/lib/ai/gatewayProvider.ts`
- `server/ai-gateway/ollama.ts`

## Model Routing

Mobile direct-Ollama mode is configured for:

- Fast text: `qwen3:4b`
- Smart reasoning: `qwen3:8b`
- Vision: `qwen3-vl:4b`

This is the right shape. The app should use the small model for short text, the bigger model for harder structured reasoning, and the vision model only when the user explicitly provides an image.

## Gateway Gap

The production AI Gateway currently uses a single backend `OLLAMA_MODEL` defaulting to `qwen3:8b` in `server/ai-gateway/ollama.ts`.

Expected production behavior:

- Gateway should own routing, not the mobile app.
- Mobile app should not know internal model names in production.
- Gateway should select fast/smart/vision models based on task category.
- Gateway should strip thinking text and never return it.

Severity: P1

## Local Connectivity Result

Direct Ollama smoke testing from this Codex environment previously failed for:

- `/api/tags`
- `qwen3:4b`
- `qwen3:8b`
- `qwen3-vl:4b`

Error class: unable to connect to remote server.

Interpretation: this does not prove Ollama is broken on the PC, but it means this audit session could not verify live local model responses.

## Strengths

- AI action-first UX is present.
- Assistant can create jobs from messy text locally.
- Help articles are reused for known help questions.
- Gateway provider falls back safely rather than freezing.
- Feature flags prevent direct Ollama in production.
- Chat message duplicate key fix is present via `src/lib/ai/messageIds.ts`.

## Risks

| Risk | Impact | Severity | Fix |
|---|---|---:|---|
| Gateway lacks multi-model router | Production AI may be slower/costlier/less reliable | P1 | Move model routing to server gateway |
| Gateway auth/business validation is not proven live | AI could trust client-provided context if backend is not locked down | P1 | Add Supabase JWT validation and business membership checks |
| Mock fallback can make AI seem connected when it is not | User trust issue | P2 | Show explicit fallback/demo state |
| Full prompts/customer data may be sent if context builder expands too much | Privacy risk | P1 | Add context budget and redaction tests |
| No automated AI tests | Regressions likely | P1 | Add tests for intents, JSON fallback, rate limit, timeout, thinking stripping |

## Required AI Launch Tests

1. Start gateway locally.
2. `GET /health` returns ok.
3. `GET /ai/status` sees Ollama and installed models.
4. `POST /ai/test` returns connected.
5. `POST /ai/chat` for today/money/create job/custom automation returns structured response.
6. qwen thinking is stripped.
7. Timeout returns safe user-facing error.
8. Rate limit returns safe user-facing error.
9. Production build with `EXPO_PUBLIC_AI_PROVIDER=direct-ollama-dev` falls back or warns.
10. No private AI URLs are exposed in app production debug info.

## Recommendation

Keep AI available in beta as demo/gateway-dev. Do not sell “production AI assistant” until gateway auth, model routing, redaction, and availability monitoring are complete.
