import AsyncStorage from "@react-native-async-storage/async-storage";
import { AnalyticsEvent, AnalyticsEventName, AnalyticsPayload, FlowTimerName, FlowTimerResult } from "@/src/lib/analytics/events";

const EVENTS_KEY = "pine-x-pocket-os-qa-events";
const TIMER_STARTS_KEY = "pine-x-pocket-os-qa-timer-starts";
const TIMER_RESULTS_KEY = "pine-x-pocket-os-qa-timer-results";
const MAX_EVENTS = 80;

type TimerStarts = Partial<Record<FlowTimerName, string>>;

function safePayload(payload: AnalyticsPayload = {}): AnalyticsPayload {
  return {
    screen: payload.screen,
    status: payload.status,
    plan: payload.plan,
    count: payload.count,
    elapsedMs: payload.elapsedMs,
    entityType: payload.entityType,
    source: payload.source
  };
}

async function readJson<T>(key: string, fallback: T): Promise<T> {
  try {
    const stored = await AsyncStorage.getItem(key);
    return stored ? JSON.parse(stored) as T : fallback;
  } catch {
    return fallback;
  }
}

export async function trackEvent(name: AnalyticsEventName, payload: AnalyticsPayload = {}) {
  const event: AnalyticsEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    createdAt: new Date().toISOString(),
    payload: safePayload(payload)
  };
  if (__DEV__) {
    console.log("[QA analytics]", event.name, event.payload);
  }
  const events = await readJson<AnalyticsEvent[]>(EVENTS_KEY, []);
  await AsyncStorage.setItem(EVENTS_KEY, JSON.stringify([event, ...events].slice(0, MAX_EVENTS)));
  return event;
}

export async function getRecentAnalyticsEvents(limit = 20) {
  const events = await readJson<AnalyticsEvent[]>(EVENTS_KEY, []);
  return events.slice(0, limit);
}

export async function startFlowTimer(name: FlowTimerName) {
  const starts = await readJson<TimerStarts>(TIMER_STARTS_KEY, {});
  starts[name] = new Date().toISOString();
  await AsyncStorage.setItem(TIMER_STARTS_KEY, JSON.stringify(starts));
}

export async function completeFlowTimer(name: FlowTimerName) {
  const starts = await readJson<TimerStarts>(TIMER_STARTS_KEY, {});
  const startedAt = starts[name] ?? new Date().toISOString();
  const completedAt = new Date().toISOString();
  const elapsedMs = Math.max(0, new Date(completedAt).getTime() - new Date(startedAt).getTime());
  const result: FlowTimerResult = { name, startedAt, completedAt, elapsedMs };
  const results = await readJson<FlowTimerResult[]>(TIMER_RESULTS_KEY, []);
  await AsyncStorage.setItem(TIMER_RESULTS_KEY, JSON.stringify([result, ...results].slice(0, 20)));
  await trackEvent(name === "time_to_invoice_created" ? "invoice_created" : name === "time_to_first_job" ? "first_job_created" : "quick_job_created", {
    elapsedMs,
    source: "flow_timer"
  });
  return result;
}

export async function getFlowTimerResults(limit = 10) {
  const results = await readJson<FlowTimerResult[]>(TIMER_RESULTS_KEY, []);
  return results.slice(0, limit);
}

export async function clearAnalytics() {
  await AsyncStorage.multiRemove([EVENTS_KEY, TIMER_STARTS_KEY, TIMER_RESULTS_KEY]);
}
