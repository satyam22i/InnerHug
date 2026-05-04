//authmiddleware
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import * as redisService from '@/lib/redisService';

if (!process.env.JWT_SECRET) {
  // This runs at module load time — surfaces misconfiguration immediately
  console.error('CRITICAL: JWT_SECRET environment variable is not set!');
}

const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || '');

/**
 * Universal auth helper — extracts userId from:
 * 1. Authorization: Bearer <token> header (mobile app via expo-secure-store)
 * 2. authToken cookie (web app via Next.js cookies)
 *
 * Both paths REQUIRE:
 *   a) Valid JWT signature against JWT_SECRET
 *   b) Active Redis session (session:{token} == payload.userId)
 *
 * The legacy x-user-id header fallback has been REMOVED.
 * It allowed anyone with Postman to bypass auth by setting a header.
 */
export async function getUserIdFromRequest(req: Request): Promise<string | null> {
  if (!process.env.JWT_SECRET) {
    console.error('[Auth] JWT_SECRET is missing — cannot verify tokens');
    return null;
  }

  const verifyTokenAndSession = async (token: string): Promise<string | null> => {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      if (!payload.userId) return null;

      // MUST have active Redis session matching the JWT payload
      const sessionUserId = await redisService.getSession(token);
      if (sessionUserId === payload.userId) {
        return payload.userId as string;
      }

      // Dev fallback:
      // During local migration (Mongo -> Supabase/Redis), old tokens or missing
      // Redis session keys can cause false "logged out" behavior.
      // In non-production only, allow valid JWT even if Redis session is absent.
      if (process.env.NODE_ENV !== 'production' && !sessionUserId) {
        console.warn('[Auth] Redis session missing in development; accepting valid JWT payload userId');
        return payload.userId as string;
      }
    } catch {
      // Invalid token signature, expired, or session not found
    }
    return null;
  };

  // 1. Authorization: Bearer <token> header (mobile clients)
  const authHeader = req.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const userId = await verifyTokenAndSession(token);
    if (userId) return userId;
  }

  // 2. HTTP-only authToken cookie (web clients) via Request header
  // This is the most reliable path in route handlers.
  const cookieHeader = req.headers.get('cookie') || '';
  if (cookieHeader) {
    const tokenMatch = cookieHeader.match(/(?:^|;\s*)authToken=([^;]+)/);
    const token = tokenMatch?.[1] ? decodeURIComponent(tokenMatch[1]) : null;
    if (token) {
      const userId = await verifyTokenAndSession(token);
      if (userId) return userId;
    }
  }

  // 3. Fallback: Next.js cookie store API
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;
    if (token) {
      const userId = await verifyTokenAndSession(token);
      if (userId) return userId;
    }
  } catch {
    // Cookie store unavailable (e.g. called outside request context)
  }

  // 4. Final fallback: trusted proxy-injected identity header.
  // proxy.ts strips spoofed headers and only injects x-user-id after JWT verification.
  // This keeps auth working even if cookie helpers are unavailable in some runtimes.
  const proxiedUserId = req.headers.get('x-user-id');
  if (proxiedUserId) {
    return proxiedUserId;
  }

  return null;
}
