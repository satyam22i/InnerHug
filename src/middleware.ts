import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

// jose is used instead of jsonwebtoken in edge environments like middleware
const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || 'supersecret'
);

export async function middleware(request: NextRequest) {
  const token = request.cookies.get('authToken')?.value;

  const { pathname } = request.nextUrl;

  // Protect dashboard, chat, and community routes (user JWT auth)
  // Admin routes have their own independent password gate — NOT protected here
  if (
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/chat') ||
    pathname.startsWith('/community')
  ) {
    if (!token) {
      return NextResponse.redirect(new URL('/login', request.url));
    }

    try {
      const { payload } = await jwtVerify(token, JWT_SECRET);
      
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', payload.userId as string);
      requestHeaders.set('x-user-email', payload.email as string);
      requestHeaders.set('x-user-plan', payload.plan as string);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    } catch (error) {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Redirect logged-in users away from login page
  // BUT allow through if they need to complete their profile (Google OAuth flow)
  if (pathname === '/login' && token) {
    const step = request.nextUrl.searchParams.get('step');
    if (step === 'complete_profile') {
      return NextResponse.next(); // Let the complete_profile step render
    }
    try {
      await jwtVerify(token, JWT_SECRET);
      return NextResponse.redirect(new URL('/dashboard', request.url));
    } catch (error) {
      // Token invalid, allow login page
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*', '/chat/:path*', '/community/:path*', '/api/chat/:path*', '/api/chat', '/login'],
};
