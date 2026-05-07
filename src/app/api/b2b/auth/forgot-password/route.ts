import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { sendOTPEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { org_code } = await req.json();

    if (!org_code) {
      return NextResponse.json({ error: 'Organization code is required' }, { status: 400 });
    }

    // Lookup organization
    const { data: org, error } = await supabase
      .from('organizations')
      .select('id, admin_email')
      .eq('org_code', org_code)
      .single();

    if (error || !org) {
      return NextResponse.json({ error: 'Invalid organization code' }, { status: 400 });
    }

    if (!org.admin_email) {
      return NextResponse.json({ error: 'No recovery email is set for this organization. Please contact InnerHug support.' }, { status: 400 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();

    // Store in Redis (valid for 10 minutes)
    await redisService.setOTP(`B2B_RESET_${org_code}`, otp);

    // Send email
    const mailResult = await sendOTPEmail(org.admin_email, otp, 'signup'); // Reuse signup template for now, or create a specific reset template

    if (!mailResult.success) {
      return NextResponse.json({ error: 'Failed to send OTP email.' }, { status: 500 });
    }

    return NextResponse.json({ success: true, message: 'OTP sent successfully' });

  } catch (err: any) {
    console.error('B2B Forgot Password Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
