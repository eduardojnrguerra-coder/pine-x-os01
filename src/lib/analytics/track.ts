import { featureFlags } from "@/src/lib/featureFlags";
import { trackEvent } from "@/src/lib/analytics/analytics";
import { AnalyticsEventName, AnalyticsPayload } from "@/src/lib/analytics/events";

const ALLOWED_PAYLOAD_KEYS: Array<keyof AnalyticsPayload> = ["screen", "status", "plan", "count", "elapsedMs", "entityType", "source"];

export async function trackSafeEvent(name: AnalyticsEventName, payload: AnalyticsPayload = {}) {
  if (!featureFlags.enableAnalytics) return undefined;
  const safePayload = ALLOWED_PAYLOAD_KEYS.reduce<AnalyticsPayload>((acc, key) => {
    if (payload[key] !== undefined) {
      (acc as Record<string, unknown>)[key] = payload[key];
    }
    return acc;
  }, {});
  return trackEvent(name, safePayload);
}
