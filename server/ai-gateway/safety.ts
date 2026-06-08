const ID_NUMBER = /\b\d{6,13}\b/g;
const BANK_NUMBER = /\b\d{8,12}\b/g;
const PASSPORT_LIKE = /\b[A-Z]\d{7,9}\b/gi;
const EMAIL = /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi;
const PHONE = /(?:\+27|0)\d[\d\s-]{7,}/g;

export function maskSensitive(value: unknown): unknown {
  if (typeof value === "string") {
    return value
      .replace(EMAIL, "[email]")
      .replace(PHONE, "[phone]")
      .replace(PASSPORT_LIKE, "[passport]")
      .replace(ID_NUMBER, "[id-number]")
      .replace(BANK_NUMBER, "[account-number]");
  }
  if (Array.isArray(value)) return value.map(maskSensitive);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, item]) => [key, key.toLowerCase().includes("prompt") ? "[prompt-hidden]" : maskSensitive(item)]));
  }
  return value;
}

export function stripThinking(text: string) {
  return text
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .replace(/```(?:json)?|```/gi, "")
    .trim();
}

export function limitPrompt(prompt: string, maxChars: number) {
  if (prompt.length <= maxChars) return prompt;
  return `${prompt.slice(0, maxChars)}\n\n[Prompt truncated by gateway safety limit.]`;
}

export function safeError(error: unknown) {
  if (error instanceof Error) {
    if (error.name === "AbortError") return "AI request timed out.";
    return error.message.replace(/https?:\/\/[^\s]+/g, "[url-hidden]");
  }
  return "AI request failed.";
}
