import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { PlanType } from '@/models/User';
import { cookies } from 'next/headers';
import { signToken } from '@/lib/auth';
import { sendFreeTrialStartEmail } from '@/lib/mailer';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
    }

    const {
      razorpay_payment_id,
      razorpay_subscription_id,
      razorpay_signature,
    } = await req.json();

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
      return NextResponse.json({ error: 'Missing payment details' }, { status: 400 });
    }

    // Verify signature: HMAC-SHA256(payment_id + '|' + subscription_id, key_secret)
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || '')
      .update(razorpay_payment_id + '|' + razorpay_subscription_id)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Verify this subscription belongs to this user
    if (user.razorpaySubscriptionId !== razorpay_subscription_id) {
      return NextResponse.json({ error: 'Subscription mismatch' }, { status: 400 });
    }

    const plan = user.freeTrialPlan;
    if (!plan) {
      return NextResponse.json({ error: 'No pending trial found' }, { status: 400 });
    }

    // Payment verified! NOW upgrade the user
    const isResume = user.freeTrialUsed && user.freeTrialEndsAt && new Date() < user.freeTrialEndsAt;

    user.plan = plan as PlanType;

    if (!isResume) {
      // New trial: set dates
      const trialEndDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
      user.freeTrialStartedAt = new Date();
      user.freeTrialEndsAt = trialEndDate;
      user.freeTrialUsed = true;
    }
    // For resume: freeTrialStartedAt and freeTrialEndsAt are already set from original trial

    await user.save();

    // Re-issue JWT with new plan
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan,
    });

    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 30 * 24 * 60 * 60,
      path: '/',
    });

    // Send trial welcome email (fire-and-forget)
    const trialEndDate = user.freeTrialEndsAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    sendFreeTrialStartEmail(user.email, plan, trialEndDate).catch(console.error);

    return NextResponse.json({
      message: 'Free trial activated successfully',
      plan: user.plan,
    }, { status: 200 });

  } catch (error: any) {
    console.error('Verify Trial Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
