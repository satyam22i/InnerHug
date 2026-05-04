import { NextResponse } from 'next/server';

import { findUserByEmail } from '@/lib/supabaseService';
import { z } from 'zod';
import { withRateLimit } from '@/lib/withRateLimit';

const emailSchema = z.object({
  email: z.string().email('Invalid email format').max(255, 'Email is too long'),
});

async function checkEmailHandler(req: Request): Promise<Response> {
  try {

    const body = await req.json();
    const parsed = emailSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { email } = parsed.data;

    const existingUser = await findUserByEmail(email);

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

export const POST = withRateLimit(checkEmailHandler, { max: 5, windowSeconds: 60 });
