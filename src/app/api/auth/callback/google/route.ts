import { NextResponse } from 'next/server';

import { findUserByEmail, createUser } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { signToken } from '@/lib/auth';
import { cookies } from 'next/headers';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { checkAndDowngradeSubscription } from '@/lib/subscriptionHelper';

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = url.searchParams.get('code');
  const error = url.searchParams.get('error');

  const GOOGLE_CLIENT_ID = process.env.GOOGLE_CLIENT_ID;
  const GOOGLE_CLIENT_SECRET = process.env.GOOGLE_CLIENT_SECRET;
  const origin = url.origin;

  if (error) {
    return NextResponse.redirect(`${origin}/login?error=Google_Auth_Failed`);
  }

  if (!code) {
    return NextResponse.redirect(`${origin}/login`);
  }

  try {
    const redirectUri = `${origin}/api/auth/callback/google`;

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

    let user: any = await findUserByEmail(userData.email);

    const clientIp = getClientIp(req);
    const countryHeader = req.headers.get('x-vercel-ip-country') || req.headers.get('cf-ipcountry') || '';
    let userCountry = countryHeader === 'IN' ? 'India' : 'Other';

    if (process.env.NODE_ENV === 'development') {
      userCountry = 'India';
    }

    if (!user) {
      user = await createUser({
        name: userData.name || userData.email.split('@')[0],
        email: userData.email,
        googleId: userData.id,
        country: userCountry,
        isVerified: true,
        ipHistory: [{ ip: clientIp, action: 'signup', at: new Date() }],
      });
    } else if (!user.googleId) {
      user.googleId = userData.id;
      if (!user.country) user.country = userCountry;
      user.isVerified = true;
      pushIp(user, clientIp, 'login');
      await user.save();
    } else {
      // Returning Google user
      if (!user.country) user.country = userCountry;
      pushIp(user, clientIp, 'login');
      await user.save();
    }

    // Check and Downgrade Subscription if expired
    await checkAndDowngradeSubscription(user);
    // Already saved above if it's an existing user, but we can save again safely
    await user.save();

    const needsProfileCompletion = !user.age || !user.gender;

    // 4. Issue JWT
    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      plan: user.plan
    });

    // ── FIXED: setSession(userId, token) — userId FIRST, token SECOND ─────────
    await redisService.setSession(user._id.toString(), token);

    // 5. Set Cookie
    const cookieStore = await cookies();
    cookieStore.set('authToken', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax', // Must be lax to allow cross-origin redirect back tracking
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: '/',
    });

    if (needsProfileCompletion) {
      return NextResponse.redirect(`${origin}/login?step=complete_profile`);
    }

    return NextResponse.redirect(`${origin}/dashboard`);
  } catch (err) {
    console.error('Google callback error:', err);
    return NextResponse.redirect(`${origin}/login?error=OAuth_Error`);
  }
}
