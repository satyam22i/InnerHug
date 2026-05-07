import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

import { findUserByEmail } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { supabase } from '@/lib/supabaseService';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { withRateLimit } from '@/lib/withRateLimit';

const verifySchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  otp: z.string().length(6, 'OTP must be 6 characters'),
});

async function verifySignupHandler(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const parsed = verifySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, otp } = parsed.data;

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // OTP is a bcrypt hash stored in Redis
    const storedHashedOtp = await redisService.getOTPStrict(email);
    if (!storedHashedOtp) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    // OTP is fetched from Redis (which has its own 10-min TTL)
    // user.otp is also set from Redis in findUserByEmail — use the direct Redis value for accuracy
    const isOtpValid = await bcrypt.compare(otp, storedHashedOtp);
    if (!isOtpValid) {
      return NextResponse.json({ error: 'Invalid OTP' }, { status: 400 });
    }

    // OTP valid — mark verified, clear OTP, record signup IP
    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;
    pushIp(user, getClientIp(req), 'signup');
    await user.save();

    // Delete OTP from Redis now that it's used
    await redisService.deleteOTP(email);

    // If B2B user, mark their invite as used
    if (user.isB2bUser && user.orgId) {
      await supabase
        .from('b2b_invites')
        .update({ is_used: true })
        .eq('email', email)
        .eq('org_id', user.orgId);
    }

    // Issue JWT
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan,
    });

    // ── FIXED: setSession(userId, token) — userId FIRST, token SECOND ─────────
    await redisService.setSession(user._id.toString(), token);

    // Set HTTP-only cookie (web)
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60,
      path: '/',
    });

    return NextResponse.json(
      {
        message: 'Verified successfully',
        token, // For React Native clients
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          plan: user.plan,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Verify OTP Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 5 OTP verification attempts per minute per IP
export const POST = withRateLimit(verifySignupHandler, { max: 5, windowSeconds: 60 });
