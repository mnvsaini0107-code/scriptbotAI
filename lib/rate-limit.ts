interface RateLimitRecord {
  tokens: number;
  lastRefill: number;
}

const limiters = new Map<string, RateLimitRecord>();

export interface RateLimitOptions {
  limit: number;      // Maximum number of tokens (requests)
  windowMs: number;   // Window size in milliseconds
}

/**
 * Basic in-memory token-bucket rate limiter.
 * Ideal for MVP/local deployments.
 */
export function rateLimit(ip: string, options: RateLimitOptions) {
  const now = Date.now();
  const record = limiters.get(ip) || { tokens: options.limit, lastRefill: now };

  // Calculate token refill
  const timePassed = now - record.lastRefill;
  const refillRate = options.limit / options.windowMs;
  const tokensToAdd = timePassed * refillRate;
  
  const newTokens = Math.min(options.limit, record.tokens + tokensToAdd);
  const resetTime = record.lastRefill + options.windowMs;

  if (newTokens >= 1) {
    const updatedRecord = {
      tokens: newTokens - 1,
      lastRefill: now,
    };
    limiters.set(ip, updatedRecord);
    return {
      success: true,
      limit: options.limit,
      remaining: Math.floor(updatedRecord.tokens),
      reset: Math.ceil(Math.max(0, resetTime - now) / 1000),
    };
  } else {
    record.tokens = newTokens;
    limiters.set(ip, record);
    return {
      success: false,
      limit: options.limit,
      remaining: 0,
      reset: Math.ceil(Math.max(0, resetTime - now) / 1000),
    };
  }
}
