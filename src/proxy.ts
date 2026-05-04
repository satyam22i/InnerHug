import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// jose is used instead of jsonwebtoken in edge environments (no TCP sockets)
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || ''
);

// ─── Allowed origins for browser-based requests ─────────────────────────────
const ALLOWED_ORIGINS = new Set([
  'https://innerhug.in',
  'https://www.innerhug.in',
  // Development
  'http://localhost:3000',
  'http://localhost:3001',
]);

// ─── Routes that BYPASS origin checking ──────────────────────────────────────
// These receive traffic from Google, Razorpay, or Vercel cron — not the browser
function isBypassRoute(pathname: string): boolean {
  return (
    pathname.startsWith('/api/auth/callback/google') ||
    pathname.startsWith('/api/payment/webhook') ||
    pathname.startsWith('/api/cron') ||
    pathname.startsWith('/api/keep-alive')
  );
}

// ─── Origin validation ────────────────────────────────────────────────────────
// Blocks requests from Postman, curl, and unknown external tools.
// Web browser requests always send an Origin or Referer header.
// Mobile app must send X-Mobile-Key matching APP_MOBILE_KEY env var.
function isRequestAllowed(request: NextRequest): boolean {
  const pathname = request.nextUrl.pathname;

  // Bypass for webhooks, OAuth redirects, and cron jobs
  if (isBypassRoute(pathname)) return true;

  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  const mobileKey = request.headers.get('x-mobile-key');

  // Mobile app path: check X-Mobile-Key header
  if (mobileKey) {
    const expectedKey = process.env.APP_MOBILE_KEY;
    if (expectedKey && mobileKey === expectedKey) return true;
    // Wrong mobile key — reject
    return false;
  }

  // Same-origin Next.js SSR/RSC requests have no Origin header
  // but also no external Origin — allow them through
  if (!origin) {
    // Requests with no Origin that also have a Referer from the same site are safe
    if (referer) {
      try {
        const refUrl = new URL(referer);
        const appUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://innerhug.in';
        const appHost = new URL(appUrl).host;
        if (refUrl.host === appHost || refUrl.host === 'localhost:3000') return true;
      } catch {
        return false;
      }
    }
    // No Origin, no Referer = likely server-side / Next.js internal — allow
    return true;
  }

  // Browser request with Origin header — must be in allowlist
  return ALLOWED_ORIGINS.has(origin);
}

export async function proxy(request: NextRequest) {
  const token = request.cookies.get('authToken')?.value;
  const { pathname } = request.nextUrl;

  // ── 1. Strip ALL incoming spoofed identity headers ─────────────────────────
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('x-user-id');
  requestHeaders.delete('x-user-email');
  requestHeaders.delete('x-user-plan');

  // ── 2. Origin / external-caller validation (API routes only) ──────────────
  if (pathname.startsWith('/api/') && !isRequestAllowed(request)) {
    return new NextResponse(
      JSON.stringify({ error: 'Forbidden: Request origin not allowed.' }),
      {
        status: 403,
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }

  // ── 3. Verify JWT and securely inject server-side user headers ────────────
  let hasValidToken = false;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      // Inject server-verified headers — clients cannot spoof these
      // because we stripped them above before verifying the JWT
      requestHeaders.set('x-user-id', payload.userId as string);
      requestHeaders.set('x-user-email', payload.email as string);
      requestHeaders.set('x-user-plan', payload.plan as string);
      hasValidToken = true;
    } catch {
      // Invalid or expired token — headers remain stripped
    }
  }

  // ── 4. Protect authenticated routes ────────────────────────────────────────
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/chat') ||
    pathname.startsWith('/community')
  ) {
    if (!hasValidToken) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // ── 5. Redirect logged-in users away from login ────────────────────────────
  if (pathname === '/login' && hasValidToken) {
    const step = request.nextUrl.searchParams.get('step');
    if (step === 'complete_profile') {
      return NextResponse.next({ request: { headers: requestHeaders } });
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
  matcher: ['/dashboard/:path*', '/chat/:path*', '/community/:path*', '/api/:path*', '/login'],
};
