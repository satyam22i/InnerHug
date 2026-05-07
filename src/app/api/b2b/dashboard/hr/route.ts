import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { supabase } from '@/lib/supabaseService';

const COOKIE_NAME = 'b2b_admin_session';

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;

  if (!token) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const payload = verifyToken(token);
  if (!payload || payload.plan !== 'B2B') {
    return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
  }

  // Fetch the org type and info
  const { data: org, error } = await supabase
    .from('organizations')
    .select('id, type, name, logo_url')
    .eq('id', payload.userId)
    .single();

  if (error || org.type !== 'HR') {
    return NextResponse.json({ error: 'Invalid portal access' }, { status: 403 });
  }

  // Fetch real onboarding stats
  const { data: invites } = await supabase
    .from('b2b_invites')
    .select('is_used')
    .eq('org_id', payload.userId);

  const totalEmployees = invites ? invites.length : 0;
  const activeEmployees = invites ? invites.filter(i => i.is_used).length : 0;

  // Real data structure
  const realData = {
    org: {
      name: org.name,
      logoUrl: org.logo_url
    },
    moodTrend: [], // No real data yet
    usageStats: {
      activeEmployees,
      totalEmployees,
      sessionsPerWeek: 0, // Placeholder as session tracking is not fully aggregated yet
    },
    burnoutRisk: null // No real data yet
  };

  return NextResponse.json(realData);
}
