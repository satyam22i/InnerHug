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
      .select('id, name, slug, type')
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
    console.log("Raw file text snippet:", text.substring(0, 100)); // Log first 100 chars
    
    const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
    console.log(`Found ${lines.length} lines after splitting by newline.`);

    // Assuming CSV has a header, skip it if it says "email" or "roll"
    if (lines.length > 0 && (lines[0].toLowerCase().includes('email') || lines[0].toLowerCase().includes('roll'))) {
      console.log("Skipping header line:", lines[0]);
      lines.shift();
    }

    const invitees = lines.map(line => line.split(',')[0].trim());
    console.log(`Extracted invitees:`, invitees);

    let processed = 0;
    let firstError = null;

    // Process invites
    for (const email of invitees) {
      // Basic email validation
      if (!email.includes('@')) {
        console.log(`Skipping invalid email: ${email}`);
        continue;
      }
      console.log(`Processing valid email: ${email}`);

      const secretCode = crypto.randomBytes(3).toString('hex').toUpperCase();

        // Insert into b2b_invites
        const { error: insertError } = await supabase
          .from('b2b_invites')
          .insert({
            org_id: org.id,
            email: email,
            secret_code: secretCode
          });

        if (!insertError) {
          // Send email asynchronously
          sendB2BInviteEmail(email, org.name, org.slug, secretCode).catch(console.error);
          processed++;
        } else {
          console.error("Insert error for email", email, insertError);
          if (!firstError) firstError = insertError.message || insertError;
        }
      }

      if (processed === 0 && firstError) {
        return NextResponse.json({ error: `Database error: ${firstError}` }, { status: 400 });
      }

      return NextResponse.json({ 
        success: true, 
        processed: processed
      });

  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
