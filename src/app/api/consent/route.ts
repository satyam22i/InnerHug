import { NextResponse } from 'next/server';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { supabase } from '@/lib/supabaseService';
import { getClientIp } from '@/lib/ipHelper';

/**
 * POST /api/consent
 * Records user's acceptance of Privacy Policy & Terms.
 * Stores: user_id (or email for pre-signup), consent datetime (UTC), IP, policy_version.
 *
 * Called by:
 *  - ConsentPopup  → existing logged-in users (one-time popup)
 *  - AuthForm      → new users via signup checkbox (email passed in body)
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const ip = getClientIp(req) || 'unknown';
    const policyVersion = body.policyVersion || '2026-06-18';
    const consentAt = new Date().toISOString();
    const consentType = body.consentType || 'signup_checkbox';

    // ── Existing logged-in user ──────────────────────────────
    const userId = await getUserIdFromRequest(req);

    if (userId) {
      // Insert into audit log
      const { error: logError } = await supabase.from('consent_logs').insert([{
        user_id: userId,
        ip_address: ip,
        policy_version: policyVersion,
        consented_at: consentAt,
        consent_type: consentType,
      }]);

      if (logError) {
        console.error('Consent log error (existing user):', logError);
        return NextResponse.json({ error: 'Failed to record consent' }, { status: 500 });
      }

      // Stamp the user row with latest consent info
      await supabase.from('users').update({
        consent_accepted_at: consentAt,
        consent_ip: ip,
        consent_version: policyVersion,
      }).eq('id', userId);

      return NextResponse.json({ success: true, consentAt });
    }

    // ── New user (not yet logged in) — signup checkbox ───────
    const { email } = body;
    if (!email) {
      return NextResponse.json({ error: 'Authentication required or email must be provided' }, { status: 400 });
    }

    const { error: logError } = await supabase.from('consent_logs').insert([{
      email,
      ip_address: ip,
      policy_version: policyVersion,
      consented_at: consentAt,
      consent_type: consentType,
    }]);

    if (logError) {
      // Non-fatal: log it but don't block the signup flow
      console.error('Consent log error (new user):', logError);
    }

    return NextResponse.json({ success: true, consentAt });
  } catch (err) {
    console.error('Consent API error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
