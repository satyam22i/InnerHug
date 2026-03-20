import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const COOKIE_NAME    = 'ih_admin_session';
const COOKIE_SECRET  = process.env.JWT_SECRET || 'supersecret';

/** Build a verifiable token from the password */
function makeToken(password: string): string {
  const hmac = createHmac('sha256', COOKIE_SECRET);
  hmac.update(password);
  return hmac.digest('hex');
}

function getExpectedToken(): string {
  return makeToken(ADMIN_PASSWORD);
}

// ─── GET — Check if current session is valid ──────────────────────────────────
export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;
  const valid = !!ADMIN_PASSWORD && session === getExpectedToken();
  return NextResponse.json({ admin: valid });
}

// ─── POST — Verify password, set session cookie ───────────────────────────────
export async function POST(req: Request) {
  if (!ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Admin not configured' }, { status: 500 });
  }

  const { password } = await req.json();

  if (!password || password !== ADMIN_PASSWORD) {
    return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
  }

  const token = makeToken(password);
  const response = NextResponse.json({ ok: true });

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 8, // 8 hours
  });

  return response;
}

// ─── DELETE — Log out (clear session cookie) ─────────────────────────────────
export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
