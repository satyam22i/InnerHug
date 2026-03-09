import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { MoodEntry } from '@/models/MoodEntry';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';

export async function POST(req: Request) {
  try {
    let userId = req.headers.get('x-user-id');
    
    // Fallback: Manually extract and verify JWT from cookies
    if (!userId) {
      const cookieStore = await cookies();
      const token = cookieStore.get('authToken')?.value;
      if (token) {
        try {
          const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
          const { payload } = await jwtVerify(token, JWT_SECRET);
          userId = payload.userId as string;
        } catch (e) {
          console.error("Direct JWT verify error in mood API:", e);
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { moodLevel, notes } = await req.json();

    if (moodLevel === undefined || moodLevel < 1 || moodLevel > 10) {
      return NextResponse.json({ error: 'Invalid mood level' }, { status: 400 });
    }

    await dbConnect();

    const moodEntry = new MoodEntry({
      userId,
      moodLevel,
      notes,
    });

    await moodEntry.save();

    return NextResponse.json({ message: 'Mood recorded successfully', moodEntry }, { status: 201 });
  } catch (error) {
    console.error('Mood API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    let userId = req.headers.get('x-user-id');
    
    // Fallback: Manually extract and verify JWT from cookies
    if (!userId) {
      const cookieStore = await cookies();
      const token = cookieStore.get('authToken')?.value;
      if (token) {
        try {
          const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
          const { payload } = await jwtVerify(token, JWT_SECRET);
          userId = payload.userId as string;
        } catch (e) {
          console.error("Direct JWT verify error in mood API GET:", e);
        }
      }
    }

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Get the last 7 mood entries for the user
    const moodEntries = await MoodEntry.find({ userId })
      .sort({ createdAt: -1 })
      .limit(7);

    return NextResponse.json({ moodEntries }, { status: 200 });
  } catch (error) {
    console.error('Mood API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
