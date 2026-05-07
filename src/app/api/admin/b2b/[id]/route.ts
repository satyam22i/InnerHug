import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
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

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  if (!isAdminAuthenticated(cookieStore)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ error: 'Missing organization ID' }, { status: 400 });

    const body = await req.json();
    const { name, slug, type, logo_url, org_code, subscription_tier, admin_email } = body;

    const updates: any = {};
    if (name) updates.name = name;
    if (slug) updates.slug = slug.toLowerCase();
    if (type) updates.type = type;
    if (logo_url !== undefined) updates.logo_url = logo_url;
    if (org_code) updates.org_code = org_code;
    if (subscription_tier) updates.subscription_tier = subscription_tier;
    if (admin_email) updates.admin_email = admin_email;

    const { data, error } = await supabase
      .from('organizations')
      .update(updates)
      .eq('id', id)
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

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const cookieStore = await cookies();
  if (!isAdminAuthenticated(cookieStore)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    if (!id) return NextResponse.json({ error: 'Missing organization ID' }, { status: 400 });

    // Step 1: Find all users in this organization
    const { data: usersToDowngrade } = await supabase
      .from('users')
      .select('id')
      .eq('org_id', id);

    // Step 2: Downgrade them to FREE plan and detach them from org
    if (usersToDowngrade && usersToDowngrade.length > 0) {
      const { error: downgradeError } = await supabase
        .from('users')
        .update({ plan: 'FREE', is_b2b_user: false, org_id: null })
        .eq('org_id', id);
        
      if (downgradeError) {
        console.error("Failed to downgrade users:", downgradeError);
      } else {
        // Step 3: Flag users in Redis so they see the popup alert on next login
        const { setOrgDeletedAlert } = await import('@/lib/redisService');
        for (const user of usersToDowngrade) {
          await setOrgDeletedAlert(user.id);
        }
      }
    }

    // Step 4: Finally, delete the organization
    const { error } = await supabase
      .from('organizations')
      .delete()
      .eq('id', id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
