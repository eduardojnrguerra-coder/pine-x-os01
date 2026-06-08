import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { getAIStatus } from "@/src/lib/ai/status";

const ERROR_LOG_KEY = "pine-x-pocket-os-safe-error-log";
const MAX_ERRORS = 50;

export type SafeErrorContext = {
  screen?: string;
  userAction?: string;
  source?: string;
};

export type SafeErrorLogEntry = {
  id: string;
  name: string;
  message: string;
  screen?: string;
  userAction?: string;
  source?: string;
  timestamp: string;
  appVersion: string;
  providerMode: string;
  device: {
    os: string;
    osVersion?: string;
  };
};

function sanitizeMessage(value: string) {
  return value
    .replace(/\b\d{13}\b/g, "[id-number-hidden]")
    .replace(/\b\d{8,16}\b/g, "[number-hidden]")
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email-hidden]")
    .slice(0, 280);
}

async function readErrors() {
  try {
    const stored = await AsyncStorage.getItem(ERROR_LOG_KEY);
    return stored ? JSON.parse(stored) as SafeErrorLogEntry[] : [];
  } catch {
    return [];
  }
}

export async function logSafeError(error: unknown, context: SafeErrorContext = {}) {
  const typed = error instanceof Error ? error : new Error(String(error));
  const entry: SafeErrorLogEntry = {
    id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: sanitizeMessage(typed.name || "Error"),
    message: sanitizeMessage(typed.message || "Unknown error"),
    screen: context.screen,
    userAction: context.userAction,
    source: context.source,
    timestamp: new Date().toISOString(),
    appVersion: Constants.expoConfig?.version ?? "unknown",
    providerMode: getAIStatus().provider,
    device: {
      os: Platform.OS,
      osVersion: String(Platform.Version)
    }
  };
  if (__DEV__) console.warn("[Safe error]", entry);
  const errors = await readErrors();
  await AsyncStorage.setItem(ERROR_LOG_KEY, JSON.stringify([entry, ...errors].slice(0, MAX_ERRORS)));
  return entry;
}

export async function getSafeErrorLog(limit = 20) {
  const errors = await readErrors();
  return errors.slice(0, limit);
}

export async function getSafeErrorCount() {
  const errors = await readErrors();
  return errors.length;
}
