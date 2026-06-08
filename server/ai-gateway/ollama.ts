import { safeError, stripThinking } from "./safety";

export type OllamaStatus = {
  ok: boolean;
  reachable: boolean;
  model: string;
  modelAvailable: boolean;
  models: string[];
  error?: string;
  responseTimeMs?: number;
};

const OLLAMA_BASE_URL = process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434";
const OLLAMA_MODEL = process.env.OLLAMA_MODEL ?? "qwen3:8b";
const AI_TIMEOUT_MS = Number(process.env.AI_TIMEOUT_MS ?? 25_000);

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = AI_TIMEOUT_MS) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

export function isAITimeout(error: unknown) {
  return error instanceof Error && error.name === "AbortError";
}

export function getOllamaModel() {
  return OLLAMA_MODEL;
}

export async function getOllamaStatus(): Promise<OllamaStatus> {
  const startedAt = Date.now();
  try {
    const response = await fetchWithTimeout(`${OLLAMA_BASE_URL.replace(/\/$/, "")}/api/tags`, {}, 8000);
    if (!response.ok) throw new Error(`Ollama returned ${response.status}.`);
    const data = (await response.json()) as { models?: Array<{ name?: string; model?: string }> };
    const models = (data.models ?? []).map((item) => item.name ?? item.model ?? "").filter(Boolean);
    const modelAvailable = models.some((model) => model === OLLAMA_MODEL || model.startsWith(`${OLLAMA_MODEL}:`));
    return {
      ok: modelAvailable,
      reachable: true,
      model: OLLAMA_MODEL,
      modelAvailable,
      models,
      responseTimeMs: Date.now() - startedAt,
      error: modelAvailable ? undefined : "Configured model is not installed in Ollama."
    };
  } catch (error) {
    return {
      ok: false,
      reachable: false,
      model: OLLAMA_MODEL,
      modelAvailable: false,
      models: [],
      responseTimeMs: Date.now() - startedAt,
      error: safeError(error)
    };
  }
}

export async function generateWithOllama(prompt: string) {
  const response = await fetchWithTimeout(`${OLLAMA_BASE_URL.replace(/\/$/, "")}/api/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: OLLAMA_MODEL,
      prompt,
      stream: false
    })
  });
  const data = (await response.json().catch(() => ({}))) as { response?: string; message?: { content?: string; thinking?: string }; thinking?: string; error?: string };
  if (!response.ok) throw new Error(data.error ?? `Ollama generate returned ${response.status}.`);
  return stripThinking(data.response ?? data.message?.content ?? "");
}
