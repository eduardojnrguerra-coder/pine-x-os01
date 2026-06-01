import { KnowledgeChunk, KnowledgeSource, KnowledgeSourceType } from "@/src/types/ai";

function tokenize(value: string) {
  return value.toLowerCase().split(/[^a-z0-9]+/).filter((term) => term.length > 2);
}

export function createKnowledgeSource(input: {
  userId: string;
  businessId?: string;
  type: KnowledgeSourceType;
  title: string;
  content: string;
  metadata?: Record<string, unknown>;
}) {
  const source: KnowledgeSource = {
    id: `ks-${Date.now()}`,
    userId: input.userId,
    businessId: input.businessId,
    type: input.type,
    title: input.title,
    content: input.content,
    metadata: input.metadata,
    createdAt: new Date().toISOString()
  };
  const chunk: KnowledgeChunk = {
    id: `kc-${Date.now()}`,
    userId: input.userId,
    businessId: input.businessId,
    sourceId: source.id,
    content: input.content,
    metadata: input.metadata,
    createdAt: source.createdAt
  };
  return { source, chunks: [chunk] };
}

export function searchUserKnowledge(input: {
  chunks: KnowledgeChunk[];
  userId: string;
  businessId?: string;
  query: string;
  limit?: number;
}) {
  const terms = tokenize(input.query);
  return input.chunks
    .filter((chunk) => chunk.userId === input.userId)
    .filter((chunk) => !input.businessId || !chunk.businessId || chunk.businessId === input.businessId)
    .map((chunk) => {
      const haystack = tokenize(`${chunk.content} ${JSON.stringify(chunk.metadata ?? {})}`);
      const score = terms.reduce((sum, term) => sum + (haystack.includes(term) ? 1 : 0), 0);
      return { chunk, score };
    })
    .filter((item) => item.score > 0 || !terms.length)
    .sort((a, b) => b.score - a.score)
    .slice(0, input.limit ?? 5)
    .map((item) => item.chunk);
}
