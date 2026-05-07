import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import bcrypt from 'bcrypt';
import { supabase } from '@/lib/supabaseService';

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || '';
const COOKIE_NAME    = 'ih_admin_session';
const COOKIE_SECRET  = process.env.JWT_SECRET || '';

function makeToken(password: string): string {
  const hmac = createHmac('sha256', COOKIE_SECRET);
  hmac.update(password);
  return hmac.digest('hex');
}

function isAdminAuthenticated(cookieStore: any): boolean {
  const session = cookieStore.get(COOKIE_NAME)?.value;
  return !!ADMIN_PASSWORD && session === makeToken(ADMIN_PASSWORD);
}

// GET all organizations
export async function GET() {
  const cookieStore = await cookies();
  if (!isAdminAuthenticated(cookieStore)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { data: orgs, error } = await supabase
    .from('organizations')
    .select('*, users!users_org_id_fkey(count)')
    .order('created_at', { ascending: false });

  if (error) {
    // Fallback if the foreign key relation name is different
    const { data: orgsFallback, error: errFallback } = await supabase
      .from('organizations')
      .select('*')
      .order('created_at', { ascending: false });
      
    if (errFallback) {
      return NextResponse.json({ error: errFallback.message }, { status: 500 });
    }
    
    return NextResponse.json({ organizations: orgsFallback });
  }

  // Flatten the users count
  const organizations = orgs.map(org => ({
    ...org,
    userCount: org.users && org.users[0] && org.users[0].count ? org.users[0].count : 0
  }));

  return NextResponse.json({ organizations });
}

// POST create a new organization
export async function POST(req: Request) {
  const cookieStore = await cookies();
  if (!isAdminAuthenticated(cookieStore)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { name, slug, type, logo_url, org_code, admin_password, subscription_tier, admin_email } = body;

    if (!name || !slug || !type || !org_code || !admin_password || !admin_email) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const salt = await bcrypt.genSalt(10);
    const admin_password_hash = await bcrypt.hash(admin_password, salt);

    const { data, error } = await supabase
      .from('organizations')
      .insert([
        {
          name,
          slug: slug.toLowerCase(),
          type,
          logo_url,
          org_code,
          admin_password_hash,
          admin_email,
          subscription_tier: subscription_tier || 'TRIAL'
        }
      ])
      .select('*')
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ organization: data });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
