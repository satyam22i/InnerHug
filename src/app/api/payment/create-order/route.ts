import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || '',
  key_secret: process.env.RAZORPAY_KEY_SECRET || '',
});

export async function POST(req: Request) {
  try {
    const userId = req.headers.get('x-user-id');
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { plan, duration, currency } = await req.json(); // plan: 'CORE' | 'PRO', duration: 'monthly' | 'annual', currency: 'INR' | 'USD'

    if (!['CORE', 'PRO'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    // Pricing Logic
    let amount = 0;

    if (currency === 'INR') {
      if (plan === 'CORE') amount = 199;
      if (plan === 'PRO') amount = 399;
    } else {
      if (plan === 'CORE') amount = 5.99;
      if (plan === 'PRO') amount = 9.99;
    }

    if (duration === 'annual') {
      amount = amount * 12 * 0.9; // 10% discount for annual
    }

    // Razorpay amount is in paise/cents
    const finalAmount = Math.round(amount * 100);

    const options = {
      amount: finalAmount,
      currency: currency === 'INR' ? 'INR' : 'USD',
      receipt: `receipt_${userId}_${Date.now()}`,
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({ order, plan, duration }, { status: 200 });

  } catch (error) {
    console.error('Create Order Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

