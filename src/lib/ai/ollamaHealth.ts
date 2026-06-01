import { aiConfig } from "@/src/lib/ai/providers";
import { getAIStatus, setAIStatus } from "@/src/lib/ai/status";
import { OllamaHealthResult } from "@/src/types/ai";

type OllamaTagsResponse = {
  models?: Array<{ name?: string; model?: string }>;
};

type OllamaGenerateResponse = {
  response?: string;
};

function now() {
  return Date.now();
}

function friendlyError(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "AbortError") return "Request timed out after 10 seconds.";
    return error.message;
  }
  return "Ollama is not reachable.";
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 10000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function emptyResult(startedAt: number, error?: string): OllamaHealthResult {
  return {
    provider: aiConfig.provider === "ollama" ? "ollama" : "mock",
    baseUrl: aiConfig.ollamaBaseUrl,
    model: aiConfig.ollamaModel,
    reachable: false,
    modelAvailable: false,
    generateWorks: false,
    responseTimeMs: now() - startedAt,
    error,
    modeLabel: aiConfig.provider === "ollama" ? "Ollama unavailable. Using demo AI." : "Demo AI",
    fallbackUsed: aiConfig.provider === "ollama"
  };
}

export async function getOllamaModels(): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const response = await fetchWithTimeout(`${aiConfig.ollamaBaseUrl}/api/tags`);
    if (!response.ok) throw new Error(`Ollama tags returned ${response.status}.`);
    const data = (await response.json()) as OllamaTagsResponse;
    const models = (data.models ?? []).map((model) => model.name ?? model.model ?? "").filter(Boolean);
    const modelAvailable = models.some((model) => model === aiConfig.ollamaModel || model.startsWith(`${aiConfig.ollamaModel}:`));
    const result: OllamaHealthResult = {
      provider: aiConfig.provider === "ollama" ? "ollama" : "mock",
      baseUrl: aiConfig.ollamaBaseUrl,
      model: aiConfig.ollamaModel,
      reachable: true,
      modelAvailable,
      generateWorks: false,
      responseTimeMs: now() - startedAt,
      modeLabel: modelAvailable && aiConfig.provider === "ollama" ? "Ollama connected" : "Demo AI",
      models,
      fallbackUsed: aiConfig.provider !== "ollama"
    };
    setAIStatus({
      provider: result.provider,
      available: result.provider === "ollama" && result.modelAvailable,
      modeLabel: result.modeLabel,
      baseUrl: result.baseUrl,
      model: result.model,
      reachable: result.reachable,
      modelAvailable: result.modelAvailable,
      generateWorks: result.generateWorks,
      lastRequestTimeMs: result.responseTimeMs,
      fallbackUsed: result.fallbackUsed,
      lastError: result.modelAvailable ? undefined : "Configured model was not found."
    });
    return result;
  } catch (error) {
    const result = emptyResult(startedAt, friendlyError(error));
    setAIStatus({
      provider: result.provider,
      available: false,
      modeLabel: result.modeLabel,
      baseUrl: result.baseUrl,
      model: result.model,
      reachable: result.reachable,
      modelAvailable: result.modelAvailable,
      generateWorks: result.generateWorks,
      lastRequestTimeMs: result.responseTimeMs,
      fallbackUsed: true,
      lastError: result.error
    });
    return result;
  }
}

export async function testOllamaGenerate(prompt = "Reply with only the word connected."): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const modelsResult = await getOllamaModels();
    if (!modelsResult.reachable) return modelsResult;
    if (!modelsResult.modelAvailable) {
      return { ...modelsResult, error: "Configured model was not found.", modeLabel: "Ollama unavailable. Using demo AI.", fallbackUsed: true };
    }
    const response = await fetchWithTimeout(`${aiConfig.ollamaBaseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: aiConfig.ollamaModel,
        prompt,
        stream: false
      })
    });
    if (!response.ok) throw new Error(`Ollama generate returned ${response.status}.`);
    const data = (await response.json()) as OllamaGenerateResponse;
    const result: OllamaHealthResult = {
      provider: aiConfig.provider === "ollama" ? "ollama" : "mock",
      baseUrl: aiConfig.ollamaBaseUrl,
      model: aiConfig.ollamaModel,
      reachable: true,
      modelAvailable: true,
      generateWorks: Boolean(data.response),
      responseTimeMs: now() - startedAt,
      modeLabel: aiConfig.provider === "ollama" ? "Ollama connected" : "Demo AI",
      response: data.response,
      models: modelsResult.models,
      fallbackUsed: aiConfig.provider !== "ollama"
    };
    setAIStatus({
      provider: result.provider,
      available: result.provider === "ollama" && result.generateWorks,
      modeLabel: result.modeLabel,
      baseUrl: result.baseUrl,
      model: result.model,
      reachable: result.reachable,
      modelAvailable: result.modelAvailable,
      generateWorks: result.generateWorks,
      lastRequestTimeMs: result.responseTimeMs,
      fallbackUsed: result.fallbackUsed,
      lastError: result.generateWorks ? undefined : "Ollama returned an empty response."
    });
    return result;
  } catch (error) {
    const result = emptyResult(startedAt, friendlyError(error));
    setAIStatus({
      provider: result.provider,
      available: false,
      modeLabel: result.modeLabel,
      baseUrl: result.baseUrl,
      model: result.model,
      reachable: result.reachable,
      modelAvailable: result.modelAvailable,
      generateWorks: result.generateWorks,
      lastRequestTimeMs: result.responseTimeMs,
      fallbackUsed: true,
      lastError: result.error
    });
    return result;
  }
}

export async function checkOllamaConnection(): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const modelsResult = await getOllamaModels();
    if (!modelsResult.reachable || !modelsResult.modelAvailable) return modelsResult;
    const generateResult = await testOllamaGenerate();
    return {
      ...generateResult,
      responseTimeMs: now() - startedAt
    };
  } catch (error) {
    const result = emptyResult(startedAt, friendlyError(error));
    setAIStatus({
      provider: result.provider,
      available: false,
      modeLabel: result.modeLabel,
      baseUrl: result.baseUrl,
      model: result.model,
      reachable: result.reachable,
      modelAvailable: result.modelAvailable,
      generateWorks: result.generateWorks,
      lastRequestTimeMs: result.responseTimeMs,
      fallbackUsed: true,
      lastError: result.error
    });
    return result;
  }
}

export function getAIProviderStatus() {
  const status = getAIStatus();
  return {
    provider: status.provider,
    baseUrl: status.baseUrl ?? aiConfig.ollamaBaseUrl,
    model: status.model ?? aiConfig.ollamaModel,
    reachable: Boolean(status.reachable),
    modelAvailable: Boolean(status.modelAvailable),
    generateWorks: Boolean(status.generateWorks),
    responseTimeMs: status.lastRequestTimeMs ?? 0,
    error: status.lastError,
    modeLabel: status.modeLabel,
    fallbackUsed: Boolean(status.fallbackUsed)
  };
}
