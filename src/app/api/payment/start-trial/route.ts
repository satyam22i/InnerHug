import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';
import { PlanType } from '@/models/User';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { sendFreeTrialStartEmail } from '@/lib/mailer';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

// Map plan + duration to Razorpay plan IDs (India / INR only)
function getIndiaPlanId(plan: 'CORE' | 'PRO', duration: 'monthly' | 'annual'): string {
  const map: Record<string, string> = {
    'CORE_monthly': process.env.RAZORPAY_PLAN_CORE_MONTHLY || '',
    'CORE_annual':  process.env.RAZORPAY_PLAN_CORE_ANNUAL  || '',
    'PRO_monthly':  process.env.RAZORPAY_PLAN_PRO_MONTHLY  || '',
    'PRO_annual':   process.env.RAZORPAY_PLAN_PRO_ANNUAL   || '',
  };
  return map[`${plan}_${duration}`] || '';
}

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Please log in first' }, { status: 401 });
    }

    const { plan, duration, isResume } = await req.json();

    if (!['CORE', 'PRO'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }
    if (!['monthly', 'annual'].includes(duration)) {
      return NextResponse.json({ error: 'Invalid duration' }, { status: 400 });
    }

    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if user is already on a paid plan
    // Treat null/undefined/empty as 'FREE' to match client-side normalisation
    const effectivePlan = user.plan || 'FREE';
    if (effectivePlan !== 'FREE') {
      return NextResponse.json({ error: 'You are already on a paid plan' }, { status: 400 });
    }

    // Resume trial: allowed if trial was used but days remain
    if (isResume) {
      if (!user.freeTrialUsed || !user.freeTrialEndsAt || new Date() >= user.freeTrialEndsAt) {
        return NextResponse.json({ error: 'No trial to resume' }, { status: 400 });
      }
    } else {
      // New trial: only if never used
      if (user.freeTrialUsed) {
        return NextResponse.json({ error: 'You have already used your free trial' }, { status: 400 });
      }
    }

    const isIndia = (user.country || '').toLowerCase() === 'india';

    // ─── INTERNATIONAL USERS: Activate trial directly ──────────────────────────
    // Razorpay USD subscriptions require special account enablement.
    // For international users, we activate the trial immediately in the DB.
    // At trial end, the user is prompted to complete a regular payment.
    if (!isIndia) {
      if (!isResume) {
        user.freeTrialPlan    = plan;
        user.freeTrialDuration = duration;
        user.freeTrialStartedAt = new Date();
        user.freeTrialEndsAt  = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        user.freeTrialUsed    = true;
      }
      // Upgrade plan immediately so the user can access features
      user.plan = plan as PlanType;
      await user.save();

      // Re-issue JWT with new plan
      const token = signToken({
        userId: user._id.toString(),
        email:  user.email,
        plan:   user.plan,
      });
      const cookieStore = await cookies();
      cookieStore.set('authToken', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60,
        path: '/',
      });

      // Send welcome email (fire-and-forget)
      const trialEndDate = user.freeTrialEndsAt!;
      sendFreeTrialStartEmail(user.email, plan, trialEndDate).catch(console.error);

      return NextResponse.json({
        directTrial: true,
        message: 'Free trial activated! Enjoy your 7-day trial.',
      }, { status: 200 });
    }

    // ─── INDIA USERS: Razorpay subscription mandate flow ───────────────────────
    const razorpayPlanId = getIndiaPlanId(plan, duration);
    if (!razorpayPlanId) {
      return NextResponse.json({ error: 'Plan configuration missing' }, { status: 500 });
    }

    // Calculate start_at
    let startAtTimestamp: number;
    if (isResume && user.freeTrialEndsAt) {
      // Resume: billing starts at original trial end date
      startAtTimestamp = Math.floor(user.freeTrialEndsAt.getTime() / 1000);
    } else {
      // New trial: billing starts 7 days from now
      startAtTimestamp = Math.floor(Date.now() / 1000) + (7 * 24 * 60 * 60);
    }

    // Total billing cycles: annual = 1, monthly = 12
    const totalCount = duration === 'annual' ? 1 : 12;

    // Create Razorpay subscription with delayed start (free trial period)
    const subscription = await razorpay.subscriptions.create({
      plan_id: razorpayPlanId,
      total_count: totalCount,
      start_at: startAtTimestamp,
      customer_notify: 1,
      notes: {
        userId:   String(userId),
        plan:     String(plan),
        duration: String(duration),
        type:     isResume ? 'trial_resume' : 'free_trial',
      },
    });

    // IMPORTANT: Do NOT upgrade user yet!
    // User stays on FREE until payment is verified via /api/payment/verify-trial
    user.razorpaySubscriptionId = subscription.id;
    user.freeTrialDuration      = duration;
    if (!isResume) {
      user.freeTrialPlan = plan;
    }

    await user.save();

    return NextResponse.json({
      subscriptionId: subscription.id,
      message: isResume
        ? 'Resume subscription created'
        : 'Trial subscription created — complete payment to activate',
    }, { status: 200 });

  } catch (error: any) {
    // Razorpay SDK throws non-standard errors: { statusCode, error: { description } }
    const message =
      error?.message ||
      error?.error?.description ||
      error?.description ||
      (typeof error === 'object' ? JSON.stringify(error) : 'Internal Server Error');
    console.error('Start Trial Error:', JSON.stringify(error));
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
