import Constants from "expo-constants";
import { AIProviderType, BusinessAIConfig } from "@/src/types/ai";

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

function env(name: string) {
  return processEnv?.[name] ?? extra[name];
}

export function normalizeProvider(value?: string): AIProviderType {
  if (value === "gateway" || value === "direct-ollama-dev" || value === "mock") return value;
  if (value === "ollama") return "direct-ollama-dev";
  return __DEV__ ? "mock" : "gateway";
}

export const aiConfig: BusinessAIConfig = {
  provider: normalizeProvider(env("EXPO_PUBLIC_AI_PROVIDER") ?? env("AI_PROVIDER")),
  gatewayUrl: env("EXPO_PUBLIC_AI_GATEWAY_URL") ?? "https://api.pinexsystems.co.za",
  ollamaBaseUrl: env("EXPO_PUBLIC_OLLAMA_BASE_URL") ?? "http://127.0.0.1:11434",
  ollamaModel: env("EXPO_PUBLIC_OLLAMA_MODEL") ?? env("EXPO_PUBLIC_OLLAMA_FAST_MODEL") ?? "qwen3:4b",
  fastModel: env("EXPO_PUBLIC_OLLAMA_FAST_MODEL") ?? env("EXPO_PUBLIC_OLLAMA_MODEL") ?? "qwen3:4b",
  smartModel: env("EXPO_PUBLIC_OLLAMA_SMART_MODEL") ?? "qwen3:8b",
  visionModel: env("EXPO_PUBLIC_OLLAMA_VISION_MODEL") ?? "qwen3-vl:4b",
  timeoutMs: Number(env("EXPO_PUBLIC_AI_TIMEOUT_MS") ?? 12000)
};
