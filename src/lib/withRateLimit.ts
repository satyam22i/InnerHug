/**
 * withRateLimit — Global route-level rate limiter using Redis.
 *
 * USAGE:
 *   export const POST = withRateLimit(async (req) => { ... }, { max: 5, windowSeconds: 60 });
 *
 * FEATURES:
 *   - Redis-backed: works across all Vercel serverless instances
 *   - IP ban check: blocked IPs get 429 immediately
 *   - Progressive ban: after 5 rate-limit hits → IP banned 15 min
 *   - Per-route keying: one endpoint's quota doesn't affect others
 */
import { NextResponse } from 'next/server';
import { getClientIp } from './ipHelper';
import { rateLimitCheck, isIPBanned, incrementViolations } from './redisService';

type RouteHandler = (req: Request, context?: any) => Promise<Response>;

type Options = {
  /** Max requests allowed per window. Default: 60 */
  max?: number;
  /** Window duration in seconds. Default: 60 */
  windowSeconds?: number;
  /** Custom key suffix (e.g. route name). Auto-detected from URL if omitted. */
  routeKey?: string;
};

export function withRateLimit(handler: RouteHandler, options: Options = {}): RouteHandler {
  const { windowSeconds = 60 } = options;

  return async (req: Request, context?: any): Promise<Response> => {
    try {
      const ip = getClientIp(req);

      // 1. Check if IP is already banned
      if (await isIPBanned(ip)) {
        return NextResponse.json(
          { error: 'Access temporarily blocked due to repeated violations. Try again later.' },
          {
            status: 429,
            headers: { 'Retry-After': '900' },
          }
        );
      }

      // 2. Check per-route rate limit
      const url = new URL(req.url);
      const route = options.routeKey || url.pathname;
      const method = req.method;
      const key = `ratelimit:${method}:${route}:${ip}`;

      // Dynamic limits based on route and method if not overridden
      let max = options.max;
      if (max === undefined) {
        if (method === 'GET') {
          max = 30; // Public read routes
        } else if (method === 'POST' && route.includes('/api/auth/')) {
          max = 5;  // Auth POST routes
        } else {
          max = 60; // Default
        }
      }

      const allowed = await rateLimitCheck(key, max, windowSeconds);
      if (!allowed) {
        // Increment violation counter — may trigger IP ban after threshold
        await incrementViolations(ip);
        return NextResponse.json(
          { error: 'Too many requests. Please slow down.' },
          {
            status: 429,
            headers: {
              'Retry-After': String(windowSeconds),
              'X-RateLimit-Limit': String(max),
            },
          }
        );
      }
    } catch (redisErr) {
      // If Redis is down, fail open to avoid breaking the app
      console.error('[RateLimit] Redis error, failing open:', redisErr);
    }

    return handler(req, context);
  };
}
