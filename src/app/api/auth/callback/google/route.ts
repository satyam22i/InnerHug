import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
  const NEXT_PUBLIC_APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  if (error) {
    return NextResponse.redirect(`${NEXT_PUBLIC_APP_URL}/login?error=Google_Auth_Failed`);
  }

  if (!code) {
    return NextResponse.redirect(`${NEXT_PUBLIC_APP_URL}/login`);
  }

  try {
    const redirectUri = `${NEXT_PUBLIC_APP_URL}/api/auth/callback/google`;

    // 1. Exchange access code for access token
    const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code,
        client_id: GOOGLE_CLIENT_ID!,
        client_secret: GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri,
        grant_type: 'authorization_code',
      }),
    });

    const tokenData = await tokenRes.json();
    if (!tokenRes.ok) throw new Error(tokenData.error_description || 'Failed to fetch tokens');

    // 2. Fetch User Profile
    const userRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${tokenData.access_token}` },
    });

    const userData = await userRes.json();
    if (!userRes.ok) throw new Error('Failed to fetch user data');

    // 3. Find or Create User
    await dbConnect();
    let user = await User.findOne({ email: userData.email });

    if (!user) {
      user = new User({
        name: userData.name || userData.email.split('@')[0],
        email: userData.email,
        googleId: userData.id,
        isVerified: true, // Google accounts are verified
      });
      await user.save();
    } else if (!user.googleId) {
      user.googleId = userData.id;
      user.isVerified = true;
      await user.save();
    }

    const needsProfileCompletion = !user.country;

    // 4. Issue JWT
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan
    });

    // 5. Set Cookie
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // Must be lax to allow cross-origin redirect back tracking
      maxAge: 30 * 24 * 60 * 60, // 30 days
      path: '/',
    });

    if (needsProfileCompletion) {
      return NextResponse.redirect(`${NEXT_PUBLIC_APP_URL}/login?step=complete_profile`);
    }

    return NextResponse.redirect(`${NEXT_PUBLIC_APP_URL}/dashboard`);
  } catch (err) {
    console.error('Google callback error:', err);
    return NextResponse.redirect(`${NEXT_PUBLIC_APP_URL}/login?error=OAuth_Error`);
  }
}
