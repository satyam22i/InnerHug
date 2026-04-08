import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// jose is used instead of jsonwebtoken in edge environments like middleware
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'supersecret'
);

export async function proxy(request: NextRequest) {
  const token = request.cookies.get('authToken')?.value;
  const { pathname } = request.nextUrl;

  // 1. Defensively strip completely any incoming spoofed headers
  const requestHeaders = new Headers(request.headers);
  requestHeaders.delete('x-user-id');
  requestHeaders.delete('x-user-email');
  requestHeaders.delete('x-user-plan');

  // 2. Unconditionally verify token and securely inject headers if valid
  let hasValidToken = false;
  if (token) {
    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      requestHeaders.set('x-user-id', payload.userId as string);
      requestHeaders.set('x-user-email', payload.email as string);
      requestHeaders.set('x-user-plan', payload.plan as string);
      hasValidToken = true;
    } catch (error) {
      // Token invalid, leave headers stripped
    }
  }

  // Protect dashboard, chat, and community routes (user JWT auth)
  // Admin routes have their own independent password gate — NOT protected here
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/chat') ||
    pathname.startsWith('/community')
  ) {
    if (!hasValidToken) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Redirect logged-in users away from login page
  // BUT allow through if they need to complete their profile (Google OAuth flow)
  if (pathname === '/login' && hasValidToken) {
    const step = request.nextUrl.searchParams.get('step');
    if (step === 'complete_profile') {
      return NextResponse.next({ request: { headers: requestHeaders } }); // Let the complete_profile step render
    }
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/dashboard/:path*', '/chat/:path*', '/community/:path*', '/api/:path*', '/login'],
};
