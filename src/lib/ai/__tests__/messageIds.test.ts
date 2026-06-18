import { createChatMessageId, repairDuplicateMessageIds } from "@/src/lib/ai/messageIds";
import type { AIChatMessage } from "@/src/types/ai";

describe("chat message ids", () => {
  it("creates unique chat ids", () => {
    const ids = new Set(Array.from({ length: 100 }, () => createChatMessageId()));

    expect(ids.size).toBe(100);
    for (const id of ids) {
      expect(id).toMatch(/^chat_/);
    }
  });

  it("repairs duplicate persisted chat ids", () => {
    const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => undefined);
    const duplicateId = "chat_duplicate";
    const messages: AIChatMessage[] = [
      { id: duplicateId, userId: "u1", businessId: "b1", role: "user", content: "Hello", createdAt: "2026-01-01T00:00:00.000Z" },
      { id: duplicateId, userId: "u1", businessId: "b1", role: "assistant", content: "Hi", createdAt: "2026-01-01T00:00:01.000Z" }
    ];

    const repaired = repairDuplicateMessageIds(messages, { debugLabel: "test" });

    expect(repaired).toHaveLength(2);
    expect(repaired[0].id).toBe(duplicateId);
    expect(repaired[1].id).not.toBe(duplicateId);
    expect(new Set(repaired.map((message) => message.id)).size).toBe(2);
    warnSpy.mockRestore();
  });
});
