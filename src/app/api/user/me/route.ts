import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/authMiddleware';

/**
 * GET /api/user/me
 * Lightweight endpoint — only checks if user is authenticated.
 * Used by ConsentPopup to decide whether to show the dialog.
 */
export async function GET(req: Request) {
  const userId = await getUserIdFromRequest(req);
  if (!userId) {
    return NextResponse.json({ authenticated: false }, { status: 401 });
  }
  return NextResponse.json({ authenticated: true, userId });
}
