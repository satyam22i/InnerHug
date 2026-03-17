import { NextResponse } from 'next/server';
import Razorpay from 'razorpay';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { Coupon } from '@/models/Coupon';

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

    const { plan, duration, currency, couponCode } = await req.json();

    if (!['CORE', 'PRO'].includes(plan)) {
      return NextResponse.json({ error: 'Invalid plan' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Enforce currency based on the user's country
    const expectedCurrency = user.country === 'India' ? 'INR' : 'USD';
    if (currency !== expectedCurrency) {
      return NextResponse.json({ error: 'Currency mismatch with country' }, { status: 400 });
    }

    let amount = 0;
    if (currency === 'INR') {
      if (plan === 'CORE') amount = 199;
      if (plan === 'PRO') amount = 399;
    } else {
      if (plan === 'CORE') amount = 5.99;
      if (plan === 'PRO') amount = 9.99;
    }

    if (duration === 'annual') {
      amount = amount * 12 * 0.9;
    }

    if (couponCode) {
      const activeCoupon = await Coupon.findOne({ 
        code: couponCode.toUpperCase(), 
        isActive: true 
      });
      if (activeCoupon) {
        amount = amount * (1 - activeCoupon.discountPercentage / 100);
      }
    }

    const finalAmount = Math.round(amount * 100);

    const order = await razorpay.orders.create({
      amount: finalAmount,
      currency: currency === 'INR' ? 'INR' : 'USD',
      receipt: `rcpt_${Date.now()}`.slice(0, 40), // ✅ FIXED: max 40 chars
    });

    return NextResponse.json({ order, plan, duration }, { status: 200 });

  } catch (error) {
    console.error('Create Order Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}