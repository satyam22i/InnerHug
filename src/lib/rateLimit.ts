/**
 * PROGRESSIVE BAN:
 *   After 5 consecutive rate-limit violations from the same IP,
 *   the IP is banned for 15 minutes in Redis.
 */
import { getClientIp } from './ipHelper';
import { rateLimitCheck, isIPBanned, incrementViolations } from './redisService';

type RateLimitOptions = {
  max: number;           // Maximum requests allowed in the window
  windowSeconds: number; // Time window in seconds
};

export function setupRateLimit(options: RateLimitOptions) {
  return {
    /**
     * Returns true (allowed) or false (rate limited / banned).
     * MUST be awaited: `if (!await limiter.check(req))`
     */
    check: async (req: Request, customKey?: string): Promise<boolean> => {
      try {
        const ip = getClientIp(req);

        // 1. Hard block if IP is banned
        if (await isIPBanned(ip)) {
          return false;
        }

        // 2. Check rate limit window
        const url = new URL(req.url);
        const route = url.pathname;
        const method = req.method;
        const key = customKey || `${method}:${route}:${ip}`;
        
        const allowed = await rateLimitCheck(key, options.max, options.windowSeconds);

        // 3. On violation — increment and potentially auto-ban
        if (!allowed) {
          await incrementViolations(ip);
          return false;
        }

        return true;
      } catch (err) {
        // If Redis is unreachable, fail open to avoid breaking the app
        console.error('[RateLimit] Redis error, failing open:', err);
        return true;
      }
    },
  };
}
