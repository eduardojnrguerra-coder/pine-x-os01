import { aiConfig } from "@/src/lib/ai/aiConfig";
import { createGatewayProvider } from "@/src/lib/ai/gatewayProvider";
import { createOllamaProvider } from "@/src/lib/ai/ollamaProvider";
import { mockAIProvider } from "@/src/lib/ai/mockProvider";
import { getRuntimeAIProviderOverride, setAIStatus } from "@/src/lib/ai/status";
import { featureFlags, isPrivateLanUrl, isProductionEnvironment } from "@/src/lib/featureFlags";
import { BusinessAIConfig, BusinessAIProvider } from "@/src/types/ai";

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
    fastModel: activeConfig.fastModel,
    smartModel: activeConfig.smartModel,
    visionModel: activeConfig.visionModel,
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
export { aiConfig };
