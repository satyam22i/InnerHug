import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { PlanType } from '@/models/User';
import { cookies } from 'next/headers';
import { signToken } from '@/lib/auth';
import { sendSubscriptionSuccessEmail } from '@/lib/mailer';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, plan, duration } = await req.json();

    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const user = await findUserById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Update Plan
    user.plan = plan as PlanType;

    // Set expiry
    const endDate = new Date();
    if (duration === 'annual') {
      endDate.setDate(endDate.getDate() + 365);
    } else {
      endDate.setDate(endDate.getDate() + 30);
    }
    user.subscriptionEndsAt = endDate;

    await user.save();

    // Trigger Welcome Email async (fire-and-forget)
    sendSubscriptionSuccessEmail(user.email, user.plan, duration).catch(console.error);

    // Re-issue JWT with new plan
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan
    });

    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    return NextResponse.json({ message: 'Payment verified and plan updated successfully' }, { status: 200 });

  } catch (error) {
    console.error('Verify Payment Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
