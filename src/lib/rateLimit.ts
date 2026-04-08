import { LRUCache } from 'lru-cache';
import { getClientIp } from './ipHelper';

type RateLimitOptions = {
  max: number;
  ttl: number; // in milliseconds
};

export function setupRateLimit(options: RateLimitOptions) {
  const cache = new LRUCache<string, number>({
    max: 1000,
    ttl: options.ttl,
  });

  return {
    check: (req: Request) => {
      const ip = getClientIp(req);
      const count = cache.get(ip) || 0;
      if (count >= options.max) {
        return false; // Rate limit exceeded
      }
      cache.set(ip, count + 1);
      return true; // OK
    },
  };
}
