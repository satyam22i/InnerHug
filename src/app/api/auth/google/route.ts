import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const origin = new URL(req.url).origin;

  if (!GOOGLE_CLIENT_ID) {
    return NextResponse.json({ error: 'Google Client ID is missing configured in environment' }, { status: 500 });
  }

  // Use dynamic origin to completely prevent redirect_uri_mismatch errors
  const redirectUri = `${origin}/api/auth/callback/google`;
  const scope = 'https://www.googleapis.com/auth/userinfo.profile https://www.googleapis.com/auth/userinfo.email';

  const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=${encodeURIComponent(scope)}&access_type=offline&prompt=consent`;

  return NextResponse.redirect(googleAuthUrl);
}
