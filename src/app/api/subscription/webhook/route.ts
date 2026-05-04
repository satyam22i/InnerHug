import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { sendSubscriptionSuccessEmail } from '@/lib/mailer';

export async function POST(req: Request) {
    try {
        const rawBody = await req.text();
        const signature = req.headers.get('x-razorpay-signature');

        if (!signature) {
            return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_SUBSCRIPTION_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '')
            .update(rawBody)
            .digest('hex');

        if (expectedSignature !== signature) {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }

        const payload = JSON.parse(rawBody);
        const event = payload.event;

        await dbConnect();


        // Trial mandate registered — user authenticated the autopay
        if (event === 'subscription.authenticated') {
            const subscriptionId = payload.payload?.subscription?.entity?.id;
            console.log(`[Sub Webhook] Subscription ${subscriptionId} authenticated (mandate registered).`);
            // No action needed — user upgrade happens via verify-trial endpoint
        }

        // First real charge succeeded after trial ends (Day 8) or recurring charge
        if (event === 'subscription.activated' || event === 'subscription.charged') {
            const subscriptionEntity = payload.payload?.subscription?.entity;
            const subscriptionId = subscriptionEntity?.id;
            const notes = subscriptionEntity?.notes || {};

            if (subscriptionId) {
                const user = await User.findOne({ razorpaySubscriptionId: subscriptionId });

                if (user) {
                    const plan = (notes.plan || user.freeTrialPlan || 'CORE') as string;
                    const duration = (notes.duration || user.freeTrialDuration || 'monthly') as string;

                    // Set the proper paid subscription
                    user.plan = plan as PlanType;

                    const endDate = new Date();
                    if (duration === 'annual') {
                        endDate.setDate(endDate.getDate() + 365);
                    } else {
                        endDate.setDate(endDate.getDate() + 30);
                    }
                    user.subscriptionEndsAt = endDate;

                    // Clear trial fields (transition to paid)
                    user.freeTrialPlan = undefined;
                    user.freeTrialStartedAt = undefined;
                    user.freeTrialEndsAt = undefined;
                    user.freeTrialDuration = undefined;
                    // Keep razorpaySubscriptionId for future charges
                    // Keep freeTrialUsed = true to prevent re-use

                    await user.save();
                    console.log(`[Sub Webhook] Subscription ${subscriptionId} charged. User ${user.email} now on ${plan} plan.`);

                    // Send paid plan welcome email
                    sendSubscriptionSuccessEmail(user.email, plan, duration).catch(console.error);
                } else {
                    console.warn(`[Sub Webhook] No user found for subscription ${subscriptionId}`);
                }
            }
        }

        // ─── subscription.cancelled ─────────────────────────────────────────
        if (event === 'subscription.cancelled') {
            const subscriptionId = payload.payload?.subscription?.entity?.id;

            if (subscriptionId) {
                const user = await User.findOne({ razorpaySubscriptionId: subscriptionId });

                if (user) {
                    // Only downgrade if user is still on trial (not already paid)
                    if (user.freeTrialPlan) {
                        user.plan = PlanType.FREE;
                        user.razorpaySubscriptionId = undefined;
                        // Keep freeTrialPlan, freeTrialEndsAt for resume
                        await user.save();
                        console.log(`[Sub Webhook] Subscription ${subscriptionId} cancelled. User ${user.email} downgraded to FREE.`);
                    } else {
                        // Paid subscription cancelled — let it expire naturally
                        console.log(`[Sub Webhook] Paid subscription ${subscriptionId} cancelled for ${user.email}. Will expire at ${user.subscriptionEndsAt}.`);
                    }
                }
            }
        }

        // ─── subscription.halted ────────────────────────────────────────────
        // All payment retries failed
        if (event === 'subscription.halted') {
            const subscriptionId = payload.payload?.subscription?.entity?.id;

            if (subscriptionId) {
                const user = await User.findOne({ razorpaySubscriptionId: subscriptionId });

                if (user) {
                    user.plan = PlanType.FREE;
                    user.freeTrialPlan = undefined;
                    user.freeTrialStartedAt = undefined;
                    user.freeTrialEndsAt = undefined;
                    user.freeTrialDuration = undefined;
                    user.razorpaySubscriptionId = undefined;
                    user.subscriptionEndsAt = undefined;
                    await user.save();
                    console.log(`[Sub Webhook] Subscription ${subscriptionId} halted (payment failed). User ${user.email} downgraded to FREE.`);
                }
            }
        }

        // ─── subscription.pending ───────────────────────────────────────────
        // Payment retry in progress
        if (event === 'subscription.pending') {
            const subscriptionId = payload.payload?.subscription?.entity?.id;
            console.warn(`[Sub Webhook] Subscription ${subscriptionId} pending — payment retry in progress.`);
        }

        return NextResponse.json({ status: 'ok' }, { status: 200 });

    } catch (error) {
        console.error('Subscription Webhook Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
