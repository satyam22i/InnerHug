import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';

export async function POST(req: Request) {
  try {
    const { email } = await req.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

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
