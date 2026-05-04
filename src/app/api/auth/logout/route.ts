import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import * as redisService from '@/lib/redisService';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;
    
    if (token) {
      await redisService.deleteSession(token);
    }
    
    // Also check authorization header for mobile clients
    const authHeader = req.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      const headerToken = authHeader.substring(7);
      await redisService.deleteSession(headerToken);
    }

    cookieStore.delete('authToken');

    return NextResponse.json({ message: 'Logged out successfully' }, { status: 200 });
  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json({ error: 'Failed to logout' }, { status: 500 });
  }
}
