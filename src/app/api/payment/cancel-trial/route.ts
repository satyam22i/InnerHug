import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { PlanType } from '@/models/User';
import { cookies } from 'next/headers';
import { signToken } from '@/lib/auth';
import { sendTrialCancelledEmail } from '@/lib/mailer';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user has an active trial (plan is upgraded and trial end is in the future)
    if (user.plan === PlanType.FREE) {
      return NextResponse.json({ error: 'No active free trial found' }, { status: 400 });
    }
    if (!user.freeTrialPlan || !user.freeTrialEndsAt || new Date() > user.freeTrialEndsAt) {
      return NextResponse.json({ error: 'No active free trial found' }, { status: 400 });
    }

    // Cancel the Razorpay subscription
    if (user.razorpaySubscriptionId) {
      try {
        // You can actually pass 'cancel_at_cycle_end' option if we wanted, 
        // but for free trial we want immediate cancellation to stop the charge.
        // Explicitly passing `false` to avoid Razorpay SDK default param edge cases.
        await razorpay.subscriptions.cancel(user.razorpaySubscriptionId, false);
        console.log(`[Trial] Cancelled Razorpay subscription ${user.razorpaySubscriptionId} for ${user.email}`);
      } catch (err: any) {
        console.error(`[Trial] Failed to cancel Razorpay subscription:`, err);
        // CRITICAL FIX: If Razorpay fails to cancel, DO NOT downgrade the user locally.
        // Return an error so they know it failed and can try again or contact support.
        return NextResponse.json({
          error: 'Failed to cancel subscription at Razorpay end. Please try again or contact support.'
        }, { status: 500 });
      }
    }

    // Downgrade user to FREE but KEEP trial end date and plan info
    // This allows "Resume" if days remain
    user.plan = PlanType.FREE;
    user.razorpaySubscriptionId = undefined;
    // KEEP: freeTrialPlan, freeTrialStartedAt, freeTrialEndsAt, freeTrialUsed, freeTrialDuration
    // So frontend can detect "cancelled trial with days remaining" and show Resume

    await user.save();

    // Re-issue JWT with FREE plan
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

    // Send cancellation email (fire-and-forget)
    sendTrialCancelledEmail(user.email).catch(console.error);

    return NextResponse.json({ message: 'Free trial cancelled successfully' }, { status: 200 });

  } catch (error: any) {
    console.error('Cancel Trial Error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
