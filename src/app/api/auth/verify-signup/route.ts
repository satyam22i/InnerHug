import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { setupRateLimit } from '@/lib/rateLimit';

const verifySignupLimiter = setupRateLimit({ max: 5, ttl: 60 * 1000 });

const verifySchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  otp: z.string().length(6, 'OTP must be 6 characters'),
});

export async function POST(req: Request) {
  try {
    if (!verifySignupLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, otp } = parsed.data;

    await dbConnect();

    const user = await User.findOne({ email });

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (user.otp !== otp) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    if (user.otpExpiry && new Date() > new Date(user.otpExpiry)) {
      return NextResponse.json({ error: 'OTP has expired' }, { status: 400 });
    }

    // OTP is valid — mark verified and record signup IP
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    pushIp(user, getClientIp(req), 'signup');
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
      message: 'Verified successfully',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        plan: user.plan
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Verify OTP Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
