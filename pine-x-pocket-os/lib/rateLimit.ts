type Bucket = {
  startedAt: number;
  count: number;
};

const buckets = new Map<string, Bucket>();

export function checkRateLimit(key: string, limitPerWindow = 5, windowMs = 5 * 60_000) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || now - bucket.startedAt > windowMs) {
    buckets.set(key, { startedAt: now, count: 1 });
    return { ok: true, remaining: Math.max(limitPerWindow - 1, 0) };
  }
  bucket.count += 1;
  return {
    ok: bucket.count <= limitPerWindow,
    remaining: Math.max(limitPerWindow - bucket.count, 0)
  };
}
