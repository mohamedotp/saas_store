const rateLimitMap = new Map();

/**
 * Simple In-Memory Rate Limiter for API Routes
 * @param {string} ipKey - IP or User ID key
 * @param {number} maxRequests - Max allowed requests (default: 60)
 * @param {number} windowMs - Window duration in ms (default: 60000 ms / 1 minute)
 */
export function checkRateLimit(ipKey, maxRequests = 60, windowMs = 60000) {
  const now = Date.now();
  const userRecord = rateLimitMap.get(ipKey);

  if (!userRecord) {
    rateLimitMap.set(ipKey, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (now > userRecord.resetTime) {
    rateLimitMap.set(ipKey, { count: 1, resetTime: now + windowMs });
    return { allowed: true, remaining: maxRequests - 1 };
  }

  if (userRecord.count >= maxRequests) {
    return { allowed: false, remaining: 0 };
  }

  userRecord.count += 1;
  return { allowed: true, remaining: maxRequests - userRecord.count };
}
