import { AIChatMessage, AIMemoryEntry, AIMemoryType } from "@/src/types/ai";

function matchesTerm(value: string, terms: string[]) {
  const lower = value.toLowerCase();
  return terms.some((term) => lower.includes(term));
}

export function addMemory(input: {
  memories: AIMemoryEntry[];
  userId: string;
  businessId?: string;
  type: AIMemoryType;
  title: string;
  content: string;
  source: string;
  importance?: number;
  tags?: string[];
}) {
  const now = new Date().toISOString();
  const memory: AIMemoryEntry = {
    id: `mem-${Date.now()}`,
    userId: input.userId,
    businessId: input.businessId,
    type: input.type,
    title: input.title,
    content: input.content,
    source: input.source,
    createdAt: now,
    updatedAt: now,
    importance: input.importance ?? 2,
    tags: input.tags ?? [],
    isActive: true
  };
  return [memory, ...input.memories];
}

export function updateMemory(memories: AIMemoryEntry[], userId: string, id: string, patch: Partial<AIMemoryEntry>) {
  return memories.map((memory) =>
    memory.userId === userId && memory.id === id
      ? { ...memory, ...patch, userId: memory.userId, updatedAt: new Date().toISOString() }
      : memory
  );
}

export function searchUserMemory(memories: AIMemoryEntry[], userId: string, query: string, businessId?: string) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  return memories
    .filter((memory) => memory.userId === userId)
    .filter((memory) => !businessId || !memory.businessId || memory.businessId === businessId)
    .filter((memory) => memory.isActive)
    .filter((memory) =>
      terms.length
        ? matchesTerm(`${memory.title} ${memory.content} ${memory.tags.join(" ")}`, terms)
        : true
    )
    .sort((a, b) => b.importance - a.importance)
    .slice(0, 6);
}

export function getRelevantMemoryForPrompt(memories: AIMemoryEntry[], userId: string, query: string, businessId?: string) {
  return searchUserMemory(memories, userId, query, businessId);
}

export function summariseChatToMemory(input: {
  messages: AIChatMessage[];
  userId: string;
  businessId?: string;
}) {
  const ownedMessages = input.messages.filter((message) => message.userId === input.userId).slice(-6);
  if (!ownedMessages.length) return undefined;
  const now = new Date().toISOString();
  return {
    id: `mem-chat-${Date.now()}`,
    userId: input.userId,
    businessId: input.businessId,
    type: "ai_chat_summary" as const,
    title: "Recent assistant conversation",
    content: ownedMessages.map((message) => `${message.role}: ${message.content}`).join("\n"),
    source: "ai_chat",
    createdAt: now,
    updatedAt: now,
    importance: 2,
    tags: ["chat", "assistant"],
    isActive: true
  };
}
