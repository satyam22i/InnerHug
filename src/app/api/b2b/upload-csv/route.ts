import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { verifyToken } from '@/lib/auth';
import { supabase } from '@/lib/supabaseService';

const COOKIE_NAME = 'b2b_admin_session';

export async function POST(req: Request) {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get(COOKIE_NAME)?.value;

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || payload.plan !== 'B2B') {
      return NextResponse.json({ error: 'Invalid session' }, { status: 401 });
    }

    // Get the org details
    const { data: org, error } = await supabase
      .from('organizations')
      .select('slug, type')
      .eq('id', payload.userId)
      .single();

    if (error || !org) {
      return NextResponse.json({ error: 'Organization not found' }, { status: 404 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    const text = await file.text();
    // A very simple MVP parser: split by lines, take the first column
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    
    // Assuming CSV has a header, skip it if it says "email" or "roll"
    if (lines.length > 0 && (lines[0].toLowerCase().includes('email') || lines[0].toLowerCase().includes('roll'))) {
      lines.shift();
    }

    const invitees = lines.map(line => line.split(',')[0].trim());

    // Generate unique anonymized signup links for each
    const signupLinks = invitees.map(identifier => {
      // In production, we would store these in a temporary `invites` table
      // and send an email or give the admin a copyable list.
      return `https://innerhug.in/org/${org.slug}?invite=${Buffer.from(identifier).toString('base64')}`;
    });

    return NextResponse.json({ 
      success: true, 
      processed: invitees.length,
      links: signupLinks // Returning links for the admin to distribute or for MVP demonstration
    });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
