import { AIStatus } from "@/src/types/ai";

let aiStatus: AIStatus = {
  provider: "mock",
  available: true,
  modeLabel: "Demo AI",
  fallbackUsed: false
};

let runtimeProviderOverride: AIStatus["provider"] | undefined;

export function setAIStatus(patch: Partial<AIStatus>) {
  aiStatus = { ...aiStatus, ...patch };
}

export function getAIStatus(): AIStatus {
  return aiStatus;
}

export function setRuntimeAIProviderOverride(provider: AIStatus["provider"] | undefined) {
  runtimeProviderOverride = provider;
  if (provider === "mock") {
    setAIStatus({
      provider: "mock",
      available: true,
      modeLabel: "Demo AI",
      reachable: false,
      modelAvailable: false,
      generateWorks: false,
      fallbackUsed: false,
      lastError: undefined
    });
  }
}

export function getRuntimeAIProviderOverride() {
  return runtimeProviderOverride;
}
