import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';

import { findUserByEmail } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { withRateLimit } from '@/lib/withRateLimit';
import { z } from 'zod';

const resetSchema = z.object({
  email: z.string().email('Invalid email format').max(255),
  otp: z.string().length(6, 'OTP must be 6 characters'),
  newPassword: z.string().min(8, 'Password must be at least 8 characters').max(1024),
});

async function resetPasswordHandler(req: Request): Promise<Response> {
  try {
    const body = await req.json();
    const parsed = resetSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email, otp, newPassword } = parsed.data;

    const user = await findUserByEmail(email);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Fetch bcrypt-hashed OTP from Redis
    const storedHashedOtp = await redisService.getOTPStrict(email);
    if (!storedHashedOtp) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    const isOtpValid = await bcrypt.compare(otp, storedHashedOtp);
    if (!isOtpValid) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    // Hash new password before saving
    const salt = await bcrypt.genSalt(12);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    // Delete OTP from Redis immediately after successful use
    await redisService.deleteOTP(email);

    return NextResponse.json({ message: 'Password reset successfully' }, { status: 200 });
  } catch (error) {
    console.error('Reset Password API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 5 attempts per minute per IP
export const POST = withRateLimit(resetPasswordHandler, { max: 5, windowSeconds: 60 });
