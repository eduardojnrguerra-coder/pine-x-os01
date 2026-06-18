import { aiConfig } from "@/src/lib/ai/providers";
import { getAIStatus, setAIStatus } from "@/src/lib/ai/status";
import { getModelForTask, getOllamaModelAvailability, routeOllamaRequest } from "@/src/lib/ai/modelRouter";
import { AIModelTaskCategory, OllamaHealthResult } from "@/src/types/ai";

type GatewayStatusResponse = {
  ok?: boolean;
  service?: string;
  provider?: string;
  model?: string;
  ollamaConnected?: boolean;
  responseTimeMs?: number;
  ollama?: {
    ok?: boolean;
    reachable?: boolean;
    modelAvailable?: boolean;
    models?: string[];
  };
  response?: string;
  error?: string;
  message?: string;
};

type OllamaTagsResponse = {
  models?: Array<{ name?: string; model?: string }>;
};

type OllamaGenerateResponse = {
  response?: string;
};

function now() {
  return Date.now();
}

function stripThinking(text: string) {
  return text.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
}

function friendlyError(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "AbortError") return "Request timed out.";
    return error.message;
  }
  return "AI service is not reachable.";
}

async function fetchWithTimeout(url: string, options: RequestInit = {}, timeoutMs = 12000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function result(input: Partial<OllamaHealthResult>): OllamaHealthResult {
  const provider = input.provider ?? aiConfig.provider;
  const ok = Boolean(input.reachable && (input.generateWorks || input.modelAvailable));
  return {
    provider,
    gatewayUrl: input.gatewayUrl ?? aiConfig.gatewayUrl,
    baseUrl: __DEV__ ? input.baseUrl ?? aiConfig.ollamaBaseUrl : "",
    model: input.model ?? aiConfig.ollamaModel,
    selectedModel: input.selectedModel ?? input.model ?? aiConfig.ollamaModel,
    fastModel: input.fastModel ?? aiConfig.fastModel,
    smartModel: input.smartModel ?? aiConfig.smartModel,
    visionModel: input.visionModel ?? aiConfig.visionModel,
    taskCategory: input.taskCategory,
    reachable: Boolean(input.reachable),
    gatewayReachable: input.gatewayReachable,
    ollamaReachable: input.ollamaReachable,
    modelAvailable: Boolean(input.modelAvailable),
    generateWorks: Boolean(input.generateWorks),
    responseTimeMs: input.responseTimeMs ?? 0,
    error: input.error,
    modeLabel: input.modeLabel ?? (provider === "gateway" && ok ? "Pine X AI connected" : provider === "direct-ollama-dev" && ok ? "Direct Ollama dev mode" : provider === "mock" ? "Demo AI" : "AI unavailable"),
    models: input.models,
    response: input.response,
    fastModelAvailable: input.fastModelAvailable,
    smartModelAvailable: input.smartModelAvailable,
    visionModelAvailable: input.visionModelAvailable,
    fallbackUsed: input.fallbackUsed
  };
}

function applyStatus(health: OllamaHealthResult) {
  setAIStatus({
    provider: health.provider,
    available: health.provider === "gateway" ? Boolean(health.gatewayReachable && health.ollamaReachable) : Boolean(health.reachable && health.generateWorks),
    modeLabel: health.modeLabel,
    gatewayUrl: health.gatewayUrl,
    baseUrl: __DEV__ ? health.baseUrl : undefined,
    model: health.model,
    fastModel: health.fastModel,
    smartModel: health.smartModel,
    visionModel: health.visionModel,
    selectedModel: health.selectedModel,
    selectedTaskCategory: health.taskCategory,
    fastModelAvailable: health.fastModelAvailable,
    smartModelAvailable: health.smartModelAvailable,
    visionModelAvailable: health.visionModelAvailable,
    reachable: health.reachable,
    gatewayReachable: health.gatewayReachable,
    ollamaReachable: health.ollamaReachable,
    modelAvailable: health.modelAvailable,
    generateWorks: health.generateWorks,
    lastRequestTimeMs: health.responseTimeMs,
    fallbackUsed: health.fallbackUsed,
    lastError: health.error
  });
}

export async function checkGatewayConnection(): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const response = await fetchWithTimeout(`${aiConfig.gatewayUrl.replace(/\/$/, "")}/health`);
    const data = (await response.json().catch(() => ({}))) as GatewayStatusResponse;
    if (!response.ok) throw new Error(data.error ?? `Gateway returned ${response.status}.`);
    const health = result({
      provider: "gateway",
      reachable: true,
      gatewayReachable: true,
      ollamaReachable: undefined,
      modelAvailable: false,
      generateWorks: false,
      responseTimeMs: now() - startedAt,
      modeLabel: "Pine X AI connected",
      fallbackUsed: false
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "gateway",
      reachable: false,
      gatewayReachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

export async function testOllamaThroughGateway(): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const response = await fetchWithTimeout(`${aiConfig.gatewayUrl.replace(/\/$/, "")}/ai/status`);
    const data = (await response.json().catch(() => ({}))) as GatewayStatusResponse;
    if (!response.ok) throw new Error(data.error ?? `Gateway status returned ${response.status}.`);
    const ollamaReachable = Boolean(data.ollamaConnected ?? data.ollama?.ok ?? data.ollama?.reachable);
    const modelAvailable = Boolean(data.ollama?.modelAvailable ?? ollamaReachable);
    const health = result({
      provider: "gateway",
      model: data.model ?? aiConfig.ollamaModel,
      reachable: true,
      gatewayReachable: true,
      ollamaReachable,
      modelAvailable,
      generateWorks: ollamaReachable,
      responseTimeMs: data.responseTimeMs ?? now() - startedAt,
      models: data.ollama?.models,
      modeLabel: ollamaReachable ? "Pine X AI connected" : "AI unavailable",
      error: ollamaReachable ? undefined : "Gateway is online, but Ollama is not reachable behind it.",
      fallbackUsed: !ollamaReachable
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "gateway",
      reachable: false,
      gatewayReachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

export async function testGatewayGenerate(prompt = "Reply with only the word connected."): Promise<OllamaHealthResult> {
  const startedAt = now();
  try {
    const response = await fetchWithTimeout(`${aiConfig.gatewayUrl.replace(/\/$/, "")}/ai/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prompt })
    });
    const data = (await response.json().catch(() => ({}))) as GatewayStatusResponse;
    if (!response.ok) throw new Error(data.message ?? data.error ?? `Gateway test returned ${response.status}.`);
    const answer = stripThinking(data.response ?? "");
    const health = result({
      provider: "gateway",
      model: data.model ?? aiConfig.ollamaModel,
      reachable: true,
      gatewayReachable: true,
      ollamaReachable: true,
      modelAvailable: true,
      generateWorks: Boolean(answer),
      responseTimeMs: data.responseTimeMs ?? now() - startedAt,
      response: answer,
      modeLabel: "Pine X AI connected",
      fallbackUsed: false
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "gateway",
      reachable: false,
      gatewayReachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

function directOllamaBlocked(startedAt: number): OllamaHealthResult {
  const health = result({
    provider: "direct-ollama-dev",
    reachable: false,
    ollamaReachable: false,
    responseTimeMs: now() - startedAt,
    error: "Direct Ollama tests only run in development. Production must use the Pine X AI Gateway.",
    modeLabel: "AI unavailable",
    fallbackUsed: true
  });
  applyStatus(health);
  return health;
}

export async function getOllamaModels(): Promise<OllamaHealthResult> {
  const startedAt = now();
  if (aiConfig.provider !== "direct-ollama-dev" || !__DEV__) return directOllamaBlocked(startedAt);
  try {
    const response = await fetchWithTimeout(`${aiConfig.ollamaBaseUrl}/api/tags`);
    if (!response.ok) throw new Error(`Ollama tags returned ${response.status}.`);
    const data = (await response.json()) as OllamaTagsResponse;
    const models = (data.models ?? []).map((model) => model.name ?? model.model ?? "").filter(Boolean);
    const modelAvailable = models.some((model) => model === aiConfig.ollamaModel || model.startsWith(`${aiConfig.ollamaModel}:`));
    const fastModelAvailable = models.some((model) => model === aiConfig.fastModel || model.startsWith(`${aiConfig.fastModel}:`));
    const smartModelAvailable = models.some((model) => model === aiConfig.smartModel || model.startsWith(`${aiConfig.smartModel}:`));
    const visionModelAvailable = models.some((model) => model === aiConfig.visionModel || model.startsWith(`${aiConfig.visionModel}:`));
    const health = result({
      provider: "direct-ollama-dev",
      reachable: true,
      ollamaReachable: true,
      modelAvailable,
      fastModelAvailable,
      smartModelAvailable,
      visionModelAvailable,
      responseTimeMs: now() - startedAt,
      models,
      modeLabel: modelAvailable ? "Direct Ollama dev mode" : "AI unavailable",
      fallbackUsed: !modelAvailable,
      error: modelAvailable ? undefined : "Configured model was not found."
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "direct-ollama-dev",
      reachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

export async function testOllamaGenerate(prompt = "Reply with only the word connected."): Promise<OllamaHealthResult> {
  const startedAt = now();
  if (aiConfig.provider !== "direct-ollama-dev" || !__DEV__) return directOllamaBlocked(startedAt);
  try {
    const modelsResult = await getOllamaModels();
    if (!modelsResult.reachable || !modelsResult.modelAvailable) return modelsResult;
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
    const answer = stripThinking(data.response ?? "");
    const health = result({
      provider: "direct-ollama-dev",
      reachable: true,
      ollamaReachable: true,
      modelAvailable: true,
      generateWorks: Boolean(answer),
      responseTimeMs: now() - startedAt,
      response: answer,
      models: modelsResult.models,
      modeLabel: "Direct Ollama dev mode",
      fallbackUsed: false
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "direct-ollama-dev",
      reachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

export async function testDirectOllamaRoutedModel(input: {
  category: AIModelTaskCategory;
  prompt: string;
  responseFormat?: "json" | "text";
}): Promise<OllamaHealthResult> {
  const startedAt = now();
  if (aiConfig.provider !== "direct-ollama-dev" || !__DEV__) return directOllamaBlocked(startedAt);
  try {
    const availability = await getOllamaModelAvailability(aiConfig);
    const selectedModel = getModelForTask(input.category, aiConfig);
    const routed = await routeOllamaRequest({
      category: input.category,
      prompt: input.prompt,
      responseFormat: input.responseFormat ?? "text",
      allowSmartFallback: input.category !== "vision_analysis"
    }, aiConfig);
    const health = result({
      provider: "direct-ollama-dev",
      model: selectedModel,
      selectedModel: routed.model,
      taskCategory: input.category,
      reachable: true,
      ollamaReachable: true,
      modelAvailable: true,
      generateWorks: Boolean(routed.content),
      responseTimeMs: routed.durationMs || now() - startedAt,
      response: stripThinking(routed.content),
      models: availability.models,
      fastModelAvailable: availability.fastModelAvailable,
      smartModelAvailable: availability.smartModelAvailable,
      visionModelAvailable: availability.visionModelAvailable,
      modeLabel: "Direct Ollama dev mode",
      fallbackUsed: routed.fallbackUsed
    });
    applyStatus(health);
    return health;
  } catch (error) {
    const health = result({
      provider: "direct-ollama-dev",
      reachable: false,
      ollamaReachable: false,
      responseTimeMs: now() - startedAt,
      error: friendlyError(error),
      modeLabel: "AI unavailable",
      fallbackUsed: true
    });
    applyStatus(health);
    return health;
  }
}

export async function checkOllamaConnection(): Promise<OllamaHealthResult> {
  return testOllamaGenerate();
}

export function getAIProviderStatus() {
  const status = getAIStatus();
  return {
    provider: status.provider,
    gatewayUrl: status.gatewayUrl ?? aiConfig.gatewayUrl,
    baseUrl: __DEV__ ? status.baseUrl ?? aiConfig.ollamaBaseUrl : "",
    model: status.model ?? aiConfig.ollamaModel,
    fastModel: status.fastModel ?? aiConfig.fastModel,
    smartModel: status.smartModel ?? aiConfig.smartModel,
    visionModel: status.visionModel ?? aiConfig.visionModel,
    selectedModel: status.selectedModel,
    selectedTaskCategory: status.selectedTaskCategory,
    fastModelAvailable: Boolean(status.fastModelAvailable),
    smartModelAvailable: Boolean(status.smartModelAvailable),
    visionModelAvailable: Boolean(status.visionModelAvailable),
    reachable: Boolean(status.reachable),
    gatewayReachable: Boolean(status.gatewayReachable),
    ollamaReachable: Boolean(status.ollamaReachable),
    modelAvailable: Boolean(status.modelAvailable),
    generateWorks: Boolean(status.generateWorks),
    responseTimeMs: status.lastRequestTimeMs ?? 0,
    error: status.lastError,
    modeLabel: status.modeLabel,
    fallbackUsed: Boolean(status.fallbackUsed)
  };
}
