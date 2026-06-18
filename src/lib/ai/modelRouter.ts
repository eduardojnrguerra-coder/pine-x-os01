import { aiConfig } from "@/src/lib/ai/aiConfig";
import { trackSafeEvent } from "@/src/lib/analytics/track";
import { AIModelTaskCategory, BusinessAIConfig } from "@/src/types/ai";

export type RoutedAIRequest = {
  category: AIModelTaskCategory;
  prompt: string;
  system?: string;
  images?: string[];
  responseFormat?: "json" | "text";
  timeoutMs?: number;
  allowSmartFallback?: boolean;
  confidenceThreshold?: number;
};

export type RoutedAIResponse = {
  content: string;
  model: string;
  category: AIModelTaskCategory;
  durationMs: number;
  fallbackUsed: boolean;
  structuredOutputValid?: boolean;
};

export type ModelAvailability = {
  fastModelAvailable: boolean;
  smartModelAvailable: boolean;
  visionModelAvailable: boolean;
  models: string[];
};

type OllamaChatResponse = {
  message?: {
    content?: string;
    thinking?: string;
  };
  error?: string;
};

type OllamaTagsResponse = {
  models?: Array<{ name?: string; model?: string }>;
};

export const deterministicNoAITasks = [
  "invoice calculations",
  "VAT calculations",
  "entitlement checks",
  "subscription limits",
  "data ownership checks",
  "database filtering",
  "record saving",
  "reminder scheduling",
  "logo resizing",
  "image format conversion",
  "automation execution",
  "permission enforcement"
];

export function getModelForTask(category: AIModelTaskCategory, config: BusinessAIConfig = aiConfig) {
  if (category === "complex_reasoning") return config.smartModel;
  if (category === "vision_analysis") return config.visionModel;
  return config.fastModel;
}

export function getTaskCategoryForProviderMethod(method: string): AIModelTaskCategory {
  if (["analyseBusinessHealth"].includes(method)) return "complex_reasoning";
  if (["extractJobFromText", "classifyImportContent", "suggestImportColumnMapping"].includes(method)) return "structured_extraction";
  if (["suggestNextActions"].includes(method)) return "deterministic_no_ai";
  return "fast_text";
}

export function stripModelThinking(text: string) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/<thinking>[\s\S]*?<\/thinking>/gi, "")
    .trim();
}

function baseUrl(config: BusinessAIConfig) {
  return config.ollamaBaseUrl.replace(/\/$/, "");
}

async function fetchWithTimeout(url: string, options: RequestInit, timeoutMs: number) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timeout);
  }
}

function isJsonLike(text: string) {
  try {
    JSON.parse(text);
    return true;
  } catch {
    return false;
  }
}

function confidenceFromJson(text: string) {
  try {
    const parsed = JSON.parse(text) as { confidence?: number | string };
    if (typeof parsed.confidence === "number") return parsed.confidence;
    if (parsed.confidence === "high") return 0.9;
    if (parsed.confidence === "medium") return 0.65;
    if (parsed.confidence === "low") return 0.35;
  } catch {
    return undefined;
  }
  return undefined;
}

async function trackRouterEvent(input: {
  category: AIModelTaskCategory;
  model: string;
  durationMs: number;
  success: boolean;
  fallbackUsed: boolean;
  structuredOutputValid?: boolean;
  timeout?: boolean;
}) {
  if (__DEV__) {
    console.info("[AI router]", {
      category: input.category,
      model: input.model,
      durationMs: input.durationMs,
      success: input.success,
      fallbackUsed: input.fallbackUsed,
      structuredOutputValid: input.structuredOutputValid,
      timeout: input.timeout
    });
  }
  await trackSafeEvent(input.success ? "ai_message_sent" : "ai_failed", {
    screen: "ai_router",
    status: input.success ? "success" : input.timeout ? "timeout" : "failed",
    source: `${input.category}:${input.model}${input.fallbackUsed ? ":fallback" : ""}`,
    elapsedMs: input.durationMs,
    entityType: "assistant"
  }).catch(() => undefined);
}

async function callOllamaChat(input: {
  config: BusinessAIConfig;
  model: string;
  category: AIModelTaskCategory;
  prompt: string;
  system?: string;
  images?: string[];
  responseFormat?: "json" | "text";
  timeoutMs: number;
  fallbackUsed: boolean;
}): Promise<RoutedAIResponse> {
  const startedAt = Date.now();
  try {
    const messages = [
      input.system ? { role: "system", content: input.system } : undefined,
      { role: "user", content: input.prompt, images: input.images }
    ].filter(Boolean);
    const response = await fetchWithTimeout(`${baseUrl(input.config)}/api/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        model: input.model,
        messages,
        stream: false,
        think: false,
        keep_alive: "30m",
        format: input.responseFormat === "json" ? "json" : undefined
      })
    }, input.timeoutMs);
    if (!response.ok) throw new Error(`Ollama ${input.model} returned ${response.status}.`);
    const data = (await response.json()) as OllamaChatResponse;
    if (data.error) throw new Error(data.error);
    const content = stripModelThinking(data.message?.content ?? "");
    const structuredOutputValid = input.responseFormat === "json" ? isJsonLike(content) : undefined;
    const durationMs = Date.now() - startedAt;
    await trackRouterEvent({
      category: input.category,
      model: input.model,
      durationMs,
      success: Boolean(content),
      fallbackUsed: input.fallbackUsed,
      structuredOutputValid
    });
    return {
      content,
      model: input.model,
      category: input.category,
      durationMs,
      fallbackUsed: input.fallbackUsed,
      structuredOutputValid
    };
  } catch (error) {
    const durationMs = Date.now() - startedAt;
    await trackRouterEvent({
      category: input.category,
      model: input.model,
      durationMs,
      success: false,
      fallbackUsed: input.fallbackUsed,
      timeout: error instanceof Error && error.name === "AbortError"
    });
    throw error;
  }
}

export async function routeOllamaRequest(request: RoutedAIRequest, config: BusinessAIConfig = aiConfig): Promise<RoutedAIResponse> {
  if (request.category === "deterministic_no_ai") {
    throw new Error("This task must be handled by deterministic app code, not AI.");
  }

  const timeoutMs = request.timeoutMs ?? config.timeoutMs;
  const primaryModel = getModelForTask(request.category, config);
  const primary = await callOllamaChat({
    config,
    model: primaryModel,
    category: request.category,
    prompt: request.prompt,
    system: request.system,
    images: request.images,
    responseFormat: request.responseFormat,
    timeoutMs,
    fallbackUsed: false
  });

  const needsStructuredRetry = request.responseFormat === "json" && !primary.structuredOutputValid;
  const confidence = primary.structuredOutputValid ? confidenceFromJson(primary.content) : undefined;
  const confidenceTooLow = typeof confidence === "number" && confidence < (request.confidenceThreshold ?? 0.55);
  const canFallbackToSmart = request.allowSmartFallback !== false && request.category !== "vision_analysis" && primary.model !== config.smartModel;

  if (!canFallbackToSmart || (!needsStructuredRetry && !confidenceTooLow)) return primary;

  return callOllamaChat({
    config,
    model: config.smartModel,
    category: "complex_reasoning",
    prompt: request.prompt,
    system: request.system,
    responseFormat: request.responseFormat,
    timeoutMs,
    fallbackUsed: true
  });
}

export async function getOllamaModelAvailability(config: BusinessAIConfig = aiConfig): Promise<ModelAvailability> {
  const response = await fetchWithTimeout(`${baseUrl(config)}/api/tags`, {}, 10000);
  if (!response.ok) throw new Error(`Ollama tags returned ${response.status}.`);
  const data = (await response.json()) as OllamaTagsResponse;
  const models = (data.models ?? []).map((model) => model.name ?? model.model ?? "").filter(Boolean);
  const hasModel = (name: string) => models.some((model) => model === name || model.startsWith(`${name}:`));
  return {
    fastModelAvailable: hasModel(config.fastModel),
    smartModelAvailable: hasModel(config.smartModel),
    visionModelAvailable: hasModel(config.visionModel),
    models
  };
}

export async function testRoutedModel(category: AIModelTaskCategory, prompt: string, config: BusinessAIConfig = aiConfig) {
  return routeOllamaRequest({
    category,
    prompt,
    responseFormat: category === "structured_extraction" || category === "fast_text" ? "json" : "text",
    allowSmartFallback: true
  }, config);
}
