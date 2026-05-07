import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import crypto from 'crypto';
import { verifyToken } from '@/lib/auth';
import { supabase } from '@/lib/supabaseService';
import { sendB2BInviteEmail } from '@/lib/mailer';

const COOKIE_NAME = 'b2b_admin_session';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload || payload.plan !== 'B2B') return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

    const orgId = payload.userId;
    const { email } = await req.json();

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
    }

    // Get org details for email template
    const { data: org, error: orgError } = await supabase
      .from('organizations')
      .select('name, slug')
      .eq('id', orgId)
      .single();

    if (orgError || !org) return NextResponse.json({ error: 'Org not found' }, { status: 404 });

    // Check if already invited
    const { data: existing } = await supabase
      .from('b2b_invites')
      .select('id')
      .eq('email', email)
      .eq('org_id', orgId)
      .single();

    if (existing) {
      return NextResponse.json({ error: 'User has already been invited.' }, { status: 400 });
    }

    // Generate and Insert
    const secretCode = crypto.randomBytes(3).toString('hex').toUpperCase();
    const { error: insertError } = await supabase
      .from('b2b_invites')
      .insert({
        org_id: orgId,
        email: email,
        secret_code: secretCode
      });

    if (insertError) {
      return NextResponse.json({ error: insertError.message }, { status: 500 });
    }

    // Dispatch Email
    sendB2BInviteEmail(email, org.name, org.slug, secretCode).catch(console.error);

    return NextResponse.json({ success: true, email: email });

  } catch (err: any) {
    console.error('POST /api/b2b/invite error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
