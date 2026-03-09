import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { sendOTPEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email });

    // Still return success even if user not found to prevent email enumeration,
    // though in our app we might just return an error for better UX. Let's return error.
    if (!user) {
      return NextResponse.json({ error: 'No account found with this email' }, { status: 404 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.resetPasswordOtp = otp;
    user.resetPasswordExpires = otpExpiry;
    await user.save();

    // Send email with 'reset' template
    const mailResult = await sendOTPEmail(email, otp, 'reset');

    if (!mailResult.success) {
      return NextResponse.json({ error: 'Failed to send reset email. Check configuration.' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Password reset OTP sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Forgot Password API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
