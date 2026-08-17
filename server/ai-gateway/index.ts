import { createServer, IncomingMessage, ServerResponse } from "http";
import { verifyRequest } from "./auth";
import { buildGatewayPrompt, GatewayChatBody, inferIntent } from "./contextBuilder";
import { safeLog } from "./logger";
import { generateWithOllama, getOllamaModel, getOllamaStatus, isAITimeout } from "./ollama";
import { checkRateLimit } from "./rateLimit";
import { maskSensitive, safeError, stripThinking } from "./safety";
import { aiTestPrompt } from "./routes/aiTest";
import type { GatewayIntent, GatewayStructuredResponse } from "./types";

const PORT = Number(process.env.PORT ?? 8787);

function resolveAllowedOrigin() {
  if (process.env.ALLOWED_ORIGIN) return process.env.ALLOWED_ORIGIN;
  return process.env.NODE_ENV === "production" ? undefined : "*";
}

function send(response: ServerResponse, status: number, payload: Record<string, unknown>) {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS"
  };
  const allowedOrigin = resolveAllowedOrigin();
  if (allowedOrigin) headers["Access-Control-Allow-Origin"] = allowedOrigin;
  response.writeHead(status, headers);
  response.end(JSON.stringify(payload));
}

async function readJson(request: IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of request) chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  if (!chunks.length) return {};
  return JSON.parse(Buffer.concat(chunks).toString("utf8")) as Record<string, unknown>;
}

function clientKey(request: IncomingMessage, userId?: string) {
  const forwarded = request.headers["x-forwarded-for"];
  const ip = Array.isArray(forwarded) ? forwarded[0] : forwarded ?? request.socket.remoteAddress ?? "unknown";
  return `${userId ?? "anonymous"}:${ip}`;
}

async function handleHealth(response: ServerResponse) {
  send(response, 200, {
    ok: true,
    service: "pine-x-ai-gateway"
  });
}

async function handleStatus(response: ServerResponse) {
  const startedAt = Date.now();
  const ollama = await getOllamaStatus();
  send(response, ollama.ok ? 200 : 503, {
    ok: ollama.ok,
    provider: "ollama",
    model: ollama.model,
    ollamaConnected: Boolean(ollama.reachable && ollama.modelAvailable),
    responseTimeMs: ollama.responseTimeMs ?? Date.now() - startedAt,
    ollama: {
      ok: ollama.ok,
      reachable: ollama.reachable,
      modelAvailable: ollama.modelAvailable,
      models: ollama.models
    },
    error: ollama.error
  });
}

async function handleTest(request: IncomingMessage, response: ServerResponse) {
  const body = (await readJson(request)) as GatewayChatBody;
  const auth = await verifyRequest(request, body);
  if (!auth.ok) return send(response, 401, { ok: false, error: "unauthorized", message: auth.error ?? "Unauthorized." });

  const limit = checkRateLimit(clientKey(request, auth.userId));
  if (!limit.ok) return send(response, 429, { ok: false, error: "rate_limited", message: "AI is being used too quickly. Please wait a moment and try again." });

  const startedAt = Date.now();
  try {
    const prompt = typeof body.prompt === "string" ? body.prompt.slice(0, 1000) : aiTestPrompt;
    const answer = stripThinking(await generateWithOllama(prompt));
    safeLog("info", "ai_test_success", { userId: auth.userId, businessId: auth.businessId, responseTimeMs: Date.now() - startedAt });
    return send(response, 200, {
      ok: true,
      model: getOllamaModel(),
      response: answer,
      responseTimeMs: Date.now() - startedAt
    });
  } catch (error) {
    safeLog("warn", "ai_test_failed", { userId: auth.userId, businessId: auth.businessId, error: safeError(error) });
    if (isAITimeout(error)) return send(response, 504, { ok: false, error: "ai_timeout", message: "AI is taking too long right now. Please try again in a moment." });
    return send(response, 503, { ok: false, error: "ai_unavailable", message: "AI is unavailable right now. Please try again in a moment." });
  }
}

function fallbackActionForIntent(intent: GatewayIntent, body: GatewayChatBody) {
  const message = body.message ?? body.messages?.at(-1)?.content ?? "";
  if (intent === "create_job") return [{ type: "create_job", label: "Create Job", payload: { notes: message } }];
  if (intent === "custom_automation") return [{ type: "request_custom_automation", label: "Request Quick Automation", payload: { prefill: message, locationInApp: body.screen ?? "assistant" } }];
  if (intent === "money_waiting") return [{ type: "view_money", label: "View Money Waiting", payload: {} }];
  if (intent === "today") return [{ type: "view_today", label: "View Today", payload: {} }];
  if (intent === "reminder") return [{ type: "copy_message", label: "Copy Message", payload: {} }];
  return [];
}

function confidenceNumber(value: unknown) {
  if (typeof value === "number" && Number.isFinite(value)) return Math.max(0, Math.min(1, value));
  if (value === "high") return 0.85;
  if (value === "medium") return 0.65;
  if (value === "low") return 0.35;
  return 0.65;
}

function normaliseChatAnswer(raw: string, body: GatewayChatBody): Omit<GatewayStructuredResponse, "ok" | "model" | "responseTimeMs"> {
  const cleaned = stripThinking(raw);
  const intent = inferIntent(body.message ?? body.messages?.at(-1)?.content ?? body.prompt ?? "", body.requestedAction) as GatewayIntent;
  try {
    const parsed = JSON.parse(cleaned) as Record<string, unknown>;
    const parsedIntent = typeof parsed.intent === "string" ? parsed.intent as GatewayIntent : intent;
    return {
      answer: typeof parsed.answer === "string" ? stripThinking(parsed.answer) : cleaned,
      intent: parsedIntent,
      confidence: confidenceNumber(parsed.confidence),
      contextUsed: Array.isArray(parsed.contextUsed) ? parsed.contextUsed.filter((item) => typeof item === "string") : ["gateway"],
      suggestedActions: Array.isArray(parsed.suggestedActions) ? parsed.suggestedActions : fallbackActionForIntent(parsedIntent, body)
    };
  } catch {
    return {
      answer: cleaned,
      intent,
      confidence: 0.55,
      contextUsed: ["gateway"],
      suggestedActions: fallbackActionForIntent(intent, body)
    };
  }
}

async function handleChat(request: IncomingMessage, response: ServerResponse) {
  const body = (await readJson(request)) as GatewayChatBody;
  const auth = await verifyRequest(request, body);
  if (!auth.ok) return send(response, 401, { ok: false, error: "unauthorized", message: auth.error ?? "Unauthorized." });

  const limit = checkRateLimit(clientKey(request, auth.userId));
  if (!limit.ok) return send(response, 429, { ok: false, error: "rate_limited", message: "AI is being used too quickly. Please wait a moment and try again." });

  const startedAt = Date.now();
  try {
    const prompt = buildGatewayPrompt({
      ...body,
      userId: auth.userId,
      businessId: auth.businessId ?? body.businessId
    });
    const raw = await generateWithOllama(prompt);
    const chat = normaliseChatAnswer(raw, body);
    safeLog("info", "ai_chat_success", {
      userId: auth.userId,
      businessId: auth.businessId ?? body.businessId,
      taskType: body.taskType,
      responseTimeMs: Date.now() - startedAt,
      contextKeys: Object.keys((body.localContext ?? {}) as Record<string, unknown>)
    });
    return send(response, 200, {
      ok: true,
      model: getOllamaModel(),
      ...chat,
      responseTimeMs: Date.now() - startedAt
    });
  } catch (error) {
    safeLog("warn", "ai_chat_failed", {
      userId: auth.userId,
      businessId: auth.businessId ?? body.businessId,
      body: maskSensitive({ taskType: body.taskType, intent: body.intent }),
      error: safeError(error)
    });
    if (isAITimeout(error)) return send(response, 504, { ok: false, error: "ai_timeout", message: "AI is taking too long right now. Please try again in a moment." });
    return send(response, 503, { ok: false, error: "ai_unavailable", message: "AI is unavailable right now. Please try again in a moment." });
  }
}

const server = createServer(async (request, response) => {
  try {
    if (request.method === "OPTIONS") return send(response, 204, {});
    const url = new URL(request.url ?? "/", `http://${request.headers.host ?? "localhost"}`);

    if (request.method === "GET" && url.pathname === "/health") return handleHealth(response);
    if (request.method === "GET" && url.pathname === "/ai/status") return handleStatus(response);
    if (request.method === "POST" && url.pathname === "/ai/test") return handleTest(request, response);
    if (request.method === "POST" && url.pathname === "/ai/chat") return handleChat(request, response);

    return send(response, 404, { ok: false, error: "Not found." });
  } catch (error) {
    safeLog("error", "gateway_request_failed", { error: safeError(error) });
    return send(response, 500, { ok: false, error: "Gateway error." });
  }
});

server.listen(PORT, () => {
  safeLog("info", "pine_x_ai_gateway_started", { port: PORT, model: getOllamaModel() });
});
