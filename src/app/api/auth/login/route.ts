import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { checkAndDowngradeSubscription } from '@/lib/subscriptionHelper';

import { z } from 'zod';
import { setupRateLimit } from '@/lib/rateLimit';

const loginLimiter = setupRateLimit({ max: 10, ttl: 60 * 1000 }); // 10 attempts per minute

const loginSchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  password: z.string().min(1, 'Password is required').max(1024),
});

export async function POST(req: Request) {
  try {
    if (!loginLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many login attempts. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid email or password format' }, { status: 400 });
    }

    const { email, password } = parsed.data;

    await dbConnect();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    if (!user.isVerified) {
      return NextResponse.json({ error: 'Please complete registration and verify your email first.' }, { status: 403 });
    }

    // Google accounts might not have a password
    if (!user.password) {
      return NextResponse.json({ error: 'This account was registered with Google. Please continue with Google.' }, { status: 400 });
    }

    // Compare raw password against hashed password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return NextResponse.json({ error: 'Invalid credentials' }, { status: 401 });
    }

    // ─── Record login IP ───────────────────────────────────────────────
    pushIp(user, getClientIp(req), 'login');

    // ─── Check and Downgrade Subscription if expired ──────────────────
    await checkAndDowngradeSubscription(user);

    await user.save();

    // Issue JWT
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan
    });

    // Set HTTP-only cookie
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    return NextResponse.json({
      message: 'Logged in successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
