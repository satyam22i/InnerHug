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

  // Fetch the org type to ensure it's HR
  const { data: org, error } = await supabase
    .from('organizations')
    .select('type')
    .eq('id', payload.userId)
    .single();

  if (error || org.type !== 'HR') {
    return NextResponse.json({ error: 'Invalid portal access' }, { status: 403 });
  }

  // --- MOCK MVP DATA FOR HR DASHBOARD ---
  // In a real scenario, this would query the mood_entries and users table filtered by org_id
  const mockData = {
    moodTrend: [
      { week: 'Week 1', score: 7.2 },
      { week: 'Week 2', score: 6.8 },
      { week: 'Week 3', score: 7.5 },
      { week: 'Week 4', score: 8.1 },
    ],
    usageStats: {
      activeEmployees: 145,
      totalEmployees: 200,
      sessionsPerWeek: 420,
    },
    burnoutRisk: {
      high: 12,    // Red zone
      medium: 35,  // Yellow zone
      low: 53,     // Green zone (Percentages)
    }
  };

  return NextResponse.json(mockData);
}
