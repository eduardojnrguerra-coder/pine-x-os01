import Constants from "expo-constants";
import { createOllamaProvider } from "@/src/lib/ai/ollamaProvider";
import { mockAIProvider } from "@/src/lib/ai/mockProvider";
import { getRuntimeAIProviderOverride, setAIStatus } from "@/src/lib/ai/status";
import { BusinessAIConfig, BusinessAIProvider } from "@/src/types/ai";

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export const aiConfig: BusinessAIConfig = {
  provider: (processEnv?.EXPO_PUBLIC_AI_PROVIDER ?? extra.EXPO_PUBLIC_AI_PROVIDER ?? processEnv?.AI_PROVIDER ?? extra.AI_PROVIDER ?? "mock") as BusinessAIConfig["provider"],
  ollamaBaseUrl: processEnv?.EXPO_PUBLIC_OLLAMA_BASE_URL ?? extra.EXPO_PUBLIC_OLLAMA_BASE_URL ?? processEnv?.OLLAMA_BASE_URL ?? extra.OLLAMA_BASE_URL ?? "http://localhost:11434",
  ollamaModel: processEnv?.EXPO_PUBLIC_OLLAMA_MODEL ?? extra.EXPO_PUBLIC_OLLAMA_MODEL ?? processEnv?.OLLAMA_MODEL ?? extra.OLLAMA_MODEL ?? "llama3.2"
};

export function getBusinessAIProvider(config = aiConfig): BusinessAIProvider {
  const override = getRuntimeAIProviderOverride();
  const activeConfig = override ? { ...config, provider: override } : config;
  const localOllama = activeConfig.ollamaBaseUrl.includes("localhost") || activeConfig.ollamaBaseUrl.includes("127.0.0.1");
  if (activeConfig.provider === "ollama" && (!localOllama || __DEV__)) return createOllamaProvider(activeConfig);
  setAIStatus({
    provider: "mock",
    available: true,
    modeLabel: "Demo AI",
    baseUrl: activeConfig.ollamaBaseUrl,
    model: activeConfig.ollamaModel,
    reachable: false,
    modelAvailable: false,
    generateWorks: false,
    fallbackUsed: activeConfig.provider === "ollama",
    lastError: activeConfig.provider === "ollama" ? "Localhost Ollama is disabled outside development." : undefined
  });
  return mockAIProvider;
}

export { mockAIProvider };
