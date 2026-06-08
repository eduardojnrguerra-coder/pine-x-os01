import { maskSensitive } from "./safety";

type LogLevel = "info" | "warn" | "error";

export function safeLog(level: LogLevel, message: string, meta: Record<string, unknown> = {}) {
  const payload = {
    level,
    message,
    at: new Date().toISOString(),
    ...maskSensitive(meta)
  };
  const line = JSON.stringify(payload);
  if (level === "error") {
    console.error(line);
    return;
  }
  if (level === "warn") {
    console.warn(line);
    return;
  }
  console.log(line);
}
