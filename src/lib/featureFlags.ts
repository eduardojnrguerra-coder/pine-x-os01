import Constants from "expo-constants";

const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;
const extra = (Constants.expoConfig?.extra ?? {}) as Record<string, string | undefined>;

export type FeatureFlagName =
  | "enableAI"
  | "enableDirectOllamaDev"
  | "enableGatewayAI"
  | "enablePublicBusinessProfile"
  | "enableReferrals"
  | "enableCustomAutomationRequests"
  | "enableImports"
  | "enableHelpTips"
  | "enableDebugScreens"
  | "enableAnalytics";

export type FeatureFlags = Record<FeatureFlagName, boolean>;

function boolFlag(name: string, fallback: boolean) {
  const value = processEnv?.[name] ?? extra[name];
  if (value === "true") return true;
  if (value === "false") return false;
  return fallback;
}

export function getAppEnvironment() {
  return processEnv?.EXPO_PUBLIC_APP_ENV ?? extra.EXPO_PUBLIC_APP_ENV ?? (__DEV__ ? "dev" : "production");
}

export function isProductionEnvironment() {
  return getAppEnvironment() === "production" && !__DEV__;
}

export const featureFlags: FeatureFlags = {
  enableAI: boolFlag("EXPO_PUBLIC_ENABLE_AI", true),
  enableDirectOllamaDev: __DEV__ && boolFlag("EXPO_PUBLIC_ENABLE_DIRECT_OLLAMA_DEV", (processEnv?.EXPO_PUBLIC_AI_PROVIDER ?? extra.EXPO_PUBLIC_AI_PROVIDER) === "direct-ollama-dev"),
  enableGatewayAI: boolFlag("EXPO_PUBLIC_ENABLE_GATEWAY_AI", true),
  enablePublicBusinessProfile: boolFlag("EXPO_PUBLIC_ENABLE_PUBLIC_BUSINESS_PROFILE", true),
  enableReferrals: boolFlag("EXPO_PUBLIC_ENABLE_REFERRALS", true),
  enableCustomAutomationRequests: boolFlag("EXPO_PUBLIC_ENABLE_CUSTOM_AUTOMATION_REQUESTS", true),
  enableImports: boolFlag("EXPO_PUBLIC_ENABLE_IMPORTS", true),
  enableHelpTips: boolFlag("EXPO_PUBLIC_ENABLE_HELP_TIPS", true),
  enableDebugScreens: __DEV__ || boolFlag("EXPO_PUBLIC_ENABLE_DEBUG_SCREENS", false),
  enableAnalytics: boolFlag("EXPO_PUBLIC_ENABLE_ANALYTICS", true)
};

export function isFeatureEnabled(name: FeatureFlagName) {
  return featureFlags[name];
}

export function isPrivateLanUrl(url = "") {
  return /localhost|127\.0\.0\.1|0\.0\.0\.0|192\.168\.|10\.|172\.(1[6-9]|2\d|3[0-1])\./i.test(url);
}

export function productionSafetyChecks(config: { ollamaBaseUrl?: string; provider?: string }, options: { production?: boolean } = {}) {
  const production = options.production ?? isProductionEnvironment();
  const warnings: string[] = [];
  if (production && config.provider === "direct-ollama-dev") {
    warnings.push("Production must not use direct Ollama dev mode.");
  }
  if (production && isPrivateLanUrl(config.ollamaBaseUrl)) {
    warnings.push("Production must not use direct Ollama LAN IPs.");
  }
  if (production && featureFlags.enableDebugScreens) {
    warnings.push("Debug screens should be hidden in production.");
  }
  return warnings;
}
