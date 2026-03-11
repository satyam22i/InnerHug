import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Coupon } from '@/models/Coupon';

export async function POST(req: Request) {
  try {
    const { code } = await req.json();
    if (!code) {
      return NextResponse.json({ error: 'Coupon code is required' }, { status: 400 });
    }

    await dbConnect();
    const activeCoupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });

    if (!activeCoupon) {
      return NextResponse.json({ error: 'Invalid or inactive coupon' }, { status: 404 });
    }

    return NextResponse.json({ coupon: activeCoupon }, { status: 200 });
  } catch (error) {
    console.error('Validate Coupon Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
