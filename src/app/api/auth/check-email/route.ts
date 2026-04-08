import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { z } from 'zod';
import { setupRateLimit } from '@/lib/rateLimit';

const checkEmailLimiter = setupRateLimit({ max: 5, ttl: 60 * 1000 }); // 5 per minute

const emailSchema = z.object({
  email: z.string().email('Invalid email format').max(255, 'Email is too long'),
});

export async function POST(req: Request) {
  try {
    if (!checkEmailLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const body = await req.json();
    const parsed = emailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email } = parsed.data;

    await dbConnect();
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      // User exists, they should log in
      return NextResponse.json({ exists: true }, { status: 200 });
    } else {
      // User doesn't exist, they should sign up
      return NextResponse.json({ exists: false }, { status: 200 });
    }
  } catch (error) {
    console.error('Check email error:', error);
    return NextResponse.json({ error: 'Failed to verify email' }, { status: 500 });
  }
}
