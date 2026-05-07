import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { supabase } from '@/lib/supabaseService';

const COOKIE_NAME = 'b2b_admin_session';

export async function GET() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload || payload.plan !== 'B2B') return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

    const orgId = payload.userId;

    // Fetch invites
    const { data: invites, error: inviteError } = await supabase
      .from('b2b_invites')
      .select('*')
      .eq('org_id', orgId)
      .order('created_at', { ascending: false });

    if (inviteError) throw inviteError;

    // Fetch registered users for this org
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, email, name')
      .eq('org_id', orgId);

    if (usersError) throw usersError;

    // Merge data
    const employees = (invites || []).map(inv => {
      const user = (users || []).find(u => u.email === inv.email);
      return {
        id: inv.id,
        email: inv.email,
        secret_code: inv.secret_code,
        is_used: inv.is_used,
        created_at: inv.created_at,
        name: user ? user.name : null,
        user_id: user ? user.id : null
      };
    });

    return NextResponse.json({ employees });
  } catch (err: any) {
    console.error('GET /api/b2b/employees error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const payload = verifyToken(token);
    if (!payload || payload.plan !== 'B2B') return NextResponse.json({ error: 'Invalid session' }, { status: 401 });

    const orgId = payload.userId;
    const { email } = await req.json();

    if (!email) return NextResponse.json({ error: 'Email required' }, { status: 400 });

    // 1. Delete user from the platform if they exist and belong to this org
    await supabase.from('users').delete().eq('email', email).eq('org_id', orgId);

    // 2. Delete the invite
    await supabase.from('b2b_invites').delete().eq('email', email).eq('org_id', orgId);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error('DELETE /api/b2b/employees error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
