import { NextResponse } from 'next/server';
import crypto from 'crypto';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';

export async function POST(req: Request) {
    try {
        const rawBody = await req.text();
        const signature = req.headers.get('x-razorpay-signature');

        if (!signature) {
            return NextResponse.json({ error: 'Missing signature' }, { status: 400 });
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET || '')
            .update(rawBody)
            .digest('hex');

        if (expectedSignature !== signature) {
            return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
        }

        const payload = JSON.parse(rawBody);

        // Listen for refund events
        if (payload.event === 'refund.processed' || payload.event === 'payment.refunded') {
            // The email typically comes inside the payment entity part of the payload
            const email = payload.payload?.payment?.entity?.email || payload.payload?.refund?.entity?.notes?.email;

            if (email) {
                await dbConnect();
                const user = await User.findOne({ email });

                if (user) {
                    user.plan = PlanType.FREE;
                    user.subscriptionEndsAt = undefined;
                    await user.save();
                    console.log(`[Webhook] Refund processed for ${email}. Plan downgraded to FREE.`);
                } else {
                    console.warn(`[Webhook] User with email ${email} not found for refund downgrade.`);
                }
            } else {
                console.warn(`[Webhook] No email found in webhook payload for refund.`);
            }
        }

        return NextResponse.json({ status: 'ok' }, { status: 200 });

    } catch (error) {
        console.error('Webhook Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
