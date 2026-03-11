import { NextResponse } from 'next/server';
import crypto from 'crypto';
import Razorpay from 'razorpay';
import dbConnect from '@/lib/mongodb';
import { User, PlanType } from '@/models/User';
import { sendRefundProcessedEmail } from '@/lib/mailer';

const razorpay = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID || '',
    key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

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
            // Attempt to get email directly from payload
            let email = payload.payload?.payment?.entity?.email || payload.payload?.refund?.entity?.notes?.email;

            // If a manual dashboard refund occurred on a refund.processed event, it may lack the payment entity entirely.
            // We can fetch the primary payment object from Razorpay using the payment_id on the refund to guarantee we get the email.
            if (!email) {
                const paymentId = payload.payload?.refund?.entity?.payment_id;
                if (paymentId) {
                    try {
                        const originalPayment = await razorpay.payments.fetch(paymentId);
                        email = originalPayment.email;
                    } catch (err) {
                        console.error(`[Webhook] Failed to fetch original payment for ${paymentId}:`, err);
                    }
                }
            }

            if (email) {
                await dbConnect();
                const user = await User.findOne({ email });

                if (user) {
                    user.plan = PlanType.FREE;
                    user.subscriptionEndsAt = undefined;
                    await user.save();
                    console.log(`[Webhook] Refund processed for ${email}. Plan downgraded to FREE.`);

                    // Trigger Refund Email async (fire-and-forget)
                    sendRefundProcessedEmail(email).catch(console.error);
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
