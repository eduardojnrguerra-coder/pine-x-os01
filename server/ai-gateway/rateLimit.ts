type Bucket = {
  startedAt: number;
  count: number;
};

const buckets = new Map<string, Bucket>();

export function checkRateLimit(key: string, limitPerMinute = Number(process.env.AI_RATE_LIMIT_PER_MINUTE ?? 20)) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now - bucket.startedAt > 60_000) {
    buckets.set(key, { startedAt: now, count: 1 });
    return { ok: true, remaining: Math.max(limitPerMinute - 1, 0) };
  }
  bucket.count += 1;
  return {
    ok: bucket.count <= limitPerMinute,
    remaining: Math.max(limitPerMinute - bucket.count, 0)
  };
}
