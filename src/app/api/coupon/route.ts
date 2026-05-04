import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Coupon } from '@/models/Coupon';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { withRateLimit } from '@/lib/withRateLimit';
import { z } from 'zod';

const couponSchema = z.object({
  code: z.string().min(1).max(50).toUpperCase(),
});

async function couponHandler(req: Request): Promise<Response> {
  try {
    // Auth required — coupons should not be probed anonymously
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const parsed = couponSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid coupon code' }, { status: 400 });
    }

    const { code } = parsed.data;

    await dbConnect();
    const activeCoupon = await Coupon.findOne({
      code: code.toUpperCase(),
      isActive: true,
    });

    if (!activeCoupon) {
      return NextResponse.json({ error: 'Invalid or inactive coupon' }, { status: 404 });
    }

    // Return only the safe fields — never expose internal DB fields
    return NextResponse.json(
      {
        coupon: {
          code: activeCoupon.code,
          discountPercentage: activeCoupon.discountPercentage,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Validate Coupon Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 5 coupon lookups per minute per IP — requires auth
export const POST = withRateLimit(couponHandler, { max: 5, windowSeconds: 60 });
