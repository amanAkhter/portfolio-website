type RateLimitBucket = {
  timestamps: number[];
};

const MAX_TRACKED_KEYS = 5000;
const store = new Map<string, RateLimitBucket>();

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
};

/**
 * In-memory sliding-window rate limiter keyed by client identifier/route.
 * Suitable for single-instance/dev deployments; swap backing store to Redis
 * (e.g. Upstash) for multi-region strict enforcement.
 */
export function checkRateLimit(
  key: string,
  { limit, windowMs }: { limit: number; windowMs: number },
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (store.size > MAX_TRACKED_KEYS) {
    for (const [k, bucket] of store.entries()) {
      const recent = bucket.timestamps.filter((t) => t > windowStart);
      if (recent.length === 0) store.delete(k);
    }
    if (store.size > MAX_TRACKED_KEYS) {
      store.clear();
    }
  }

  const existing = store.get(key);
  const recent = (existing?.timestamps ?? []).filter((t) => t > windowStart);

  if (recent.length >= limit) {
    const oldest = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000),
    );
    store.set(key, { timestamps: recent });
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  recent.push(now);
  store.set(key, { timestamps: recent });
  return {
    allowed: true,
    remaining: Math.max(0, limit - recent.length),
    retryAfterSeconds: 0,
  };
}

export function getClientIp(request: Request): string {
  const cfIp = request.headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const realIp = request.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0]?.trim() || "unknown";
  return "unknown";
}
