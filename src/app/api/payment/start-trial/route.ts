import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { findUserById } from '@/lib/supabaseService';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

// Map plan + duration to Razorpay plan IDs
// isIndia: true → INR plans (India), false → USD plans (international)
function getRazorpayPlanId(plan: 'CORE' | 'PRO', duration: 'monthly' | 'annual', isIndia: boolean): string {
  if (isIndia) {
    const map: Record<string, string> = {
      'CORE_monthly': process.env.RAZORPAY_PLAN_CORE_MONTHLY || '',
      'CORE_annual': process.env.RAZORPAY_PLAN_CORE_ANNUAL || '',
      'PRO_monthly': process.env.RAZORPAY_PLAN_PRO_MONTHLY || '',
      'PRO_annual': process.env.RAZORPAY_PLAN_PRO_ANNUAL || '',
    };
    return map[`${plan}_${duration}`] || '';
  } else {
    // International (non-India) — USD pricing plans
    const map: Record<string, string> = {
      'CORE_monthly': process.env.RAZORPAY_PLAN_CORE_MONTHLY_INTL || '',
      'CORE_annual': process.env.RAZORPAY_PLAN_CORE_ANNUAL_INTL || '',
      'PRO_monthly': process.env.RAZORPAY_PLAN_PRO_MONTHLY_INTL || '',
      'PRO_annual': process.env.RAZORPAY_PLAN_PRO_ANNUAL_INTL || '',
    };
    return map[`${plan}_${duration}`] || '';
  }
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

    // Check if user is already on a paid plan (not a cancelled trial)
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
    const razorpayPlanId = getRazorpayPlanId(plan, duration, isIndia);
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
        userId: String(userId),
        plan: String(plan),
        duration: String(duration),
        type: isResume ? 'trial_resume' : 'free_trial',
      },
    });

    // IMPORTANT: Do NOT upgrade user yet!
    // Just save the subscription ID and pending plan info.
    // User stays on FREE until payment is verified via /api/payment/verify-trial
    user.razorpaySubscriptionId = subscription.id;
    user.freeTrialDuration = duration;

    // For new trials, save the pending plan (for resume, it's already saved)
    if (!isResume) {
      user.freeTrialPlan = plan;
    }

    await user.save();

    return NextResponse.json({
      subscriptionId: subscription.id,
      message: isResume ? 'Resume subscription created' : 'Trial subscription created — complete payment to activate',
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
