import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

import { findUserByEmail } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { signToken } from '@/lib/auth';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { checkAndDowngradeSubscription } from '@/lib/subscriptionHelper';
import { withRateLimit } from '@/lib/withRateLimit';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  password: z.string().min(1, 'Password is required').max(1024),
});

async function loginHandler(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email or password format' }, { status: 400 });
    }

    const { email, password } = parsed.data;

    const user = await findUserByEmail(email);

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (!user.isVerified) {
      return NextResponse.json(
        { error: 'Please complete registration and verify your email first.' },
        { status: 403 }
      );
    }

    // Google-only accounts have no password
    if (!user.password) {
      return NextResponse.json(
        { error: 'This account was registered with Google. Please continue with Google.' },
        { status: 400 }
      );
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // Record login IP
    pushIp(user, getClientIp(req), 'login');

    // Check and downgrade subscription if expired
    await checkAndDowngradeSubscription(user);
    await user.save();

    // Issue JWT
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan,
    });

    // Store session in Redis: key = session:{token}, value = userId
    // setSession signature: setSession(userId, token) — userId first, token second
    await redisService.setSession(user._id.toString(), token);

    // ─────────────────────────────────────────────────────────────────────────
    // THE BUG WAS HERE:
    //
    //   const cookieStore = await cookies();
    //   cookieStore.set('authToken', token, { ... });         ← WRONG
    //
    // cookies() from 'next/headers' is READ-ONLY inside Route Handlers.
    // Calling .set() on it silently does nothing — the browser never
    // receives a Set-Cookie header, so authToken is never stored,
    // authMiddleware always finds no cookie, and the app thinks you
    // are logged out on every subsequent request.
    //
    // FIX: Build the NextResponse first, then call response.cookies.set().
    // NextResponse.cookies is the write-capable API for route handlers.
    // ─────────────────────────────────────────────────────────────────────────
    const response = NextResponse.json(
      {
        message: 'Logged in successfully',
        token, // For React Native clients (stored via expo-secure-store)
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
        },
      },
      { status: 200 }
    );

    // ✅ CORRECT WAY to set cookies in a Next.js Route Handler
    response.cookies.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days — matches Redis TTL
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 5 login attempts per minute per IP — violations accumulate toward IP ban
export const POST = withRateLimit(loginHandler, { max: 5, windowSeconds: 60 });