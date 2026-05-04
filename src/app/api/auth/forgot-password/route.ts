import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import crypto from 'crypto';

import { findUserByEmail } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { sendOTPEmail } from '@/lib/mailer';
import { withRateLimit } from '@/lib/withRateLimit';
import { z } from 'zod';

const emailSchema = z.object({
  email: z.string().email('Invalid email format').max(255),
});

async function forgotPasswordHandler(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const parsed = emailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email } = parsed.data;

    const user = await findUserByEmail(email);

    // Return success even if user not found to prevent email enumeration
    if (!user) {
      return NextResponse.json(
        { message: 'If an account with that email exists, an OTP has been sent.' },
        { status: 200 }
      );
    }

    // Generate 6-digit OTP and bcrypt hash it before storing
    const otp = crypto.randomInt(100000, 999999).toString();
    const salt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(otp, salt);

    // Store hash in Redis (TTL: 10 min)
    await redisService.setOTP(email, hashedOtp);

    const mailResult = await sendOTPEmail(email, otp, 'reset');
    if (!mailResult.success) {
      return NextResponse.json({ error: 'Failed to send reset email.' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Password reset OTP sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Forgot Password API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 3 password reset attempts per minute per IP
export const POST = withRateLimit(forgotPasswordHandler, { max: 3, windowSeconds: 60 });
