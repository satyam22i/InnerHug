import { NextResponse } from 'next/server';
import bcrypt from 'bcrypt';
import { supabase } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';

export async function POST(req: Request) {
  try {
    const { org_code, otp, new_password } = await req.json();

    if (!org_code || !otp || !new_password) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    if (new_password.length < 8) {
      return NextResponse.json({ error: 'Password must be at least 8 characters long' }, { status: 400 });
    }

    // Lookup organization
    const { data: org, error } = await supabase
      .from('organizations')
      .select('id')
      .eq('org_code', org_code)
      .single();

    if (error || !org) {
      return NextResponse.json({ error: 'Invalid organization code' }, { status: 400 });
    }

    // Verify OTP
    const cachedOtp = await redisService.getOTPStrict(`B2B_RESET_${org_code}`);
    
    if (!cachedOtp || cachedOtp !== otp) {
      return NextResponse.json({ error: 'Invalid or expired OTP' }, { status: 400 });
    }

    // Hash new password
    const salt = await bcrypt.genSalt(10);
    const admin_password_hash = await bcrypt.hash(new_password, salt);

    // Update database
    const { error: updateError } = await supabase
      .from('organizations')
      .update({ admin_password_hash })
      .eq('id', org.id);

    if (updateError) {
      return NextResponse.json({ error: 'Failed to update password' }, { status: 500 });
    }

    // Delete OTP
    await redisService.deleteOTP(`B2B_RESET_${org_code}`);

    return NextResponse.json({ success: true, message: 'Password reset successfully' });

  } catch (err: any) {
    console.error('B2B Reset Password Error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
