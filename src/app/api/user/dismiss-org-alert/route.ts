import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { clearOrgDeletedAlert } from '@/lib/redisService';

export async function POST(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await clearOrgDeletedAlert(userId);

    return NextResponse.json({ success: true }, { status: 200 });
  } catch (error) {
    console.error('Dismiss Org Alert Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
