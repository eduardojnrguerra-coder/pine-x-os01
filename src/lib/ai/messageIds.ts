import { AIChatMessage, SuggestedAIAction } from "@/src/types/ai";

type PartialChatMessage = Partial<AIChatMessage> & Pick<AIChatMessage, "role" | "content">;

function randomPart() {
  const cryptoApi = globalThis.crypto as { randomUUID?: () => string } | undefined;
  if (cryptoApi?.randomUUID) return cryptoApi.randomUUID().replace(/-/g, "").slice(0, 16);
  return `${Math.random().toString(36).slice(2, 10)}${Math.random().toString(36).slice(2, 8)}`;
}

export function createChatMessageId() {
  return `chat_${Date.now()}_${randomPart()}`;
}

export function createSuggestedActionId(prefix = "action") {
  return `${prefix}_${Date.now()}_${randomPart()}`;
}

export function ensureMessageHasId<T extends PartialChatMessage>(message: T): T & { id: string } {
  return {
    ...message,
    id: typeof message.id === "string" && message.id.trim() ? message.id : createChatMessageId()
  };
}

export function ensureSuggestedActionIds(actions: SuggestedAIAction[] | undefined) {
  const seen = new Set<string>();
  return (actions ?? []).map((action) => {
    const incomingId = typeof action.id === "string" && action.id.trim() ? action.id : createSuggestedActionId();
    const id = seen.has(incomingId) ? createSuggestedActionId() : incomingId;
    seen.add(id);
    return { ...action, id };
  });
}

export function dedupeMessagesById<T extends { id?: string }>(messages: T[]) {
  const seen = new Set<string>();
  return messages.filter((message) => {
    if (!message.id) return true;
    if (seen.has(message.id)) return false;
    seen.add(message.id);
    return true;
  });
}

export function repairDuplicateMessageIds<T extends PartialChatMessage>(messages: T[], options: { debugLabel?: string } = {}) {
  const seen = new Set<string>();
  let repairedCount = 0;
  const repaired = messages.map((message) => {
    const withId = ensureMessageHasId(message);
    if (!seen.has(withId.id)) {
      seen.add(withId.id);
      return withId;
    }
    repairedCount += 1;
    const repairedMessage = { ...withId, id: createChatMessageId() };
    seen.add(repairedMessage.id);
    return repairedMessage;
  });

  if (__DEV__ && repairedCount > 0) {
    console.warn(`[AI chat] Repaired ${repairedCount} duplicate chat message id${repairedCount === 1 ? "" : "s"}${options.debugLabel ? ` during ${options.debugLabel}` : ""}.`);
  }

  return repaired;
}
