import Constants from "expo-constants";
import { createGatewayProvider } from "@/src/lib/ai/gatewayProvider";
import { createOllamaProvider } from "@/src/lib/ai/ollamaProvider";
import { mockAIProvider } from "@/src/lib/ai/mockProvider";
import { getRuntimeAIProviderOverride, setAIStatus } from "@/src/lib/ai/status";
import { featureFlags, isPrivateLanUrl, isProductionEnvironment } from "@/src/lib/featureFlags";
import { AIProviderType, BusinessAIConfig, BusinessAIProvider } from "@/src/types/ai";

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

function normalizeProvider(value?: string): AIProviderType {
  if (value === "gateway" || value === "direct-ollama-dev" || value === "mock") return value;
  if (value === "ollama") return "direct-ollama-dev";
  return __DEV__ ? "mock" : "gateway";
}

export const aiConfig: BusinessAIConfig = {
  provider: normalizeProvider(processEnv?.EXPO_PUBLIC_AI_PROVIDER ?? extra.EXPO_PUBLIC_AI_PROVIDER ?? processEnv?.AI_PROVIDER ?? extra.AI_PROVIDER),
  gatewayUrl: processEnv?.EXPO_PUBLIC_AI_GATEWAY_URL ?? extra.EXPO_PUBLIC_AI_GATEWAY_URL ?? "https://api.pinexsystems.co.za",
  ollamaBaseUrl: processEnv?.EXPO_PUBLIC_OLLAMA_BASE_URL ?? extra.EXPO_PUBLIC_OLLAMA_BASE_URL ?? "http://127.0.0.1:11434",
  ollamaModel: processEnv?.EXPO_PUBLIC_OLLAMA_MODEL ?? extra.EXPO_PUBLIC_OLLAMA_MODEL ?? "qwen3:8b"
};

export function getBusinessAIProvider(config = aiConfig): BusinessAIProvider {
  const override = getRuntimeAIProviderOverride();
  const activeConfig = override ? { ...config, provider: override } : config;
  if (!featureFlags.enableAI) return mockAIProvider;
  if (activeConfig.provider === "gateway" && featureFlags.enableGatewayAI) return createGatewayProvider(activeConfig);
  if (activeConfig.provider === "direct-ollama-dev" && __DEV__ && featureFlags.enableDirectOllamaDev && !isProductionEnvironment()) return createOllamaProvider(activeConfig);

  const blockedDirectOllama = activeConfig.provider === "direct-ollama-dev" && (!__DEV__ || isPrivateLanUrl(activeConfig.ollamaBaseUrl) || isProductionEnvironment());
  setAIStatus({
    provider: "mock",
    available: true,
    modeLabel: "Demo AI",
    gatewayUrl: activeConfig.gatewayUrl,
    baseUrl: __DEV__ ? activeConfig.ollamaBaseUrl : undefined,
    model: activeConfig.ollamaModel,
    reachable: false,
    gatewayReachable: false,
    ollamaReachable: false,
    modelAvailable: false,
    generateWorks: false,
    fallbackUsed: blockedDirectOllama,
    lastError: blockedDirectOllama ? "Direct Ollama is disabled outside development. Use the Pine X AI Gateway." : undefined
  });
  return mockAIProvider;
}

export { mockAIProvider };
