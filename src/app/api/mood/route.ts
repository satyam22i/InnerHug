import { NextResponse } from 'next/server';

import { createMoodEntry, getUserMoodHistory } from '@/lib/moodService';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { withRateLimit } from '@/lib/withRateLimit';

async function moodPostHandler(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { moodLevel, notes } = await req.json();

    if (moodLevel === undefined || moodLevel < 1 || moodLevel > 10) {
      return NextResponse.json({ error: 'Invalid mood level' }, { status: 400 });
    }



    const moodEntry = await createMoodEntry(userId, moodLevel, notes);

    return NextResponse.json({ message: 'Mood recorded successfully', moodEntry }, { status: 201 });
  } catch (error) {
    console.error('Mood API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

async function moodGetHandler(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }



    // Get the last 7 mood entries for the user
    const moodEntries = await getUserMoodHistory(userId, 7);

    return NextResponse.json({ moodEntries }, { status: 200 });
  } catch (error) {
    console.error('Mood API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export const POST = withRateLimit(moodPostHandler, { max: 10, windowSeconds: 60, routeKey: '/api/mood/post' });
export const GET = withRateLimit(moodGetHandler, { max: 20, windowSeconds: 60, routeKey: '/api/mood/get' });
