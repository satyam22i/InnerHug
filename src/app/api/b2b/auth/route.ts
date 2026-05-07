import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import bcrypt from 'bcrypt';
import { supabase } from '@/lib/supabaseService';
import { signToken } from '@/lib/auth';

const COOKIE_NAME = 'b2b_admin_session';

export async function POST(req: Request) {
  try {
    const { org_code, password } = await req.json();

    if (!org_code || !password) {
      return NextResponse.json({ error: 'Org code and password are required' }, { status: 400 });
    }

    const { data: org, error } = await supabase
      .from('organizations')
      .select('id, name, slug, type, admin_password_hash')
      .eq('org_code', org_code)
      .single();

    if (error || !org) {
      return NextResponse.json({ error: 'Invalid organization code' }, { status: 401 });
    }

    const isMatch = await bcrypt.compare(password, org.admin_password_hash);

    if (!isMatch) {
      return NextResponse.json({ error: 'Incorrect password' }, { status: 401 });
    }

    // Generate token
    const token = signToken({
      userId: org.id, // Treat org id as the user id for the B2B session
      email: `${org.slug}@b2b.admin`,
      plan: 'B2B',
    });

    const response = NextResponse.json({ 
      ok: true, 
      organization: { id: org.id, name: org.name, slug: org.slug, type: org.type } 
    });

    response.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      path: '/',
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return response;
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete(COOKIE_NAME);
  return response;
}
