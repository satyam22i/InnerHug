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

  // Fetch the org type to ensure it's COLLEGE
  const { data: org, error } = await supabase
    .from('organizations')
    .select('type')
    .eq('id', payload.userId)
    .single();

  if (error || org.type !== 'COLLEGE') {
    return NextResponse.json({ error: 'Invalid portal access' }, { status: 403 });
  }

  // --- MOCK MVP DATA FOR COLLEGE DASHBOARD ---
  const mockData = {
    stressByDepartment: [
      { name: 'Computer Science', stressLevel: 8.2 },
      { name: 'Engineering', stressLevel: 7.5 },
      { name: 'Arts', stressLevel: 5.1 },
      { name: 'Business', stressLevel: 6.8 },
    ],
    heatmap: {
      examSeason: true,
      highDistressAlerts: 3, // Auto-notify counselor
    },
    onboardingStats: {
      registeredStudents: 850,
      totalStudents: 1200
    }
  };

  return NextResponse.json(mockData);
}
