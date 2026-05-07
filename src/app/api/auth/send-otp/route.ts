import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcrypt';

import { findUserByEmail, createUser, updateUser, supabase } from '@/lib/supabaseService';
import * as redisService from '@/lib/redisService';
import { sendOTPEmail } from '@/lib/mailer';
import { withRateLimit } from '@/lib/withRateLimit';
import { z } from 'zod';


const signupSchema = z.object({
  name: z.string().min(1, 'Name is required').max(100),
  email: z.string().email('Invalid email format').max(255),
  dob: z.string()
    .length(8, 'DOB must be in DDMMYYYY format')
    .regex(/^\d{8}$/, 'DOB must contain only numbers'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(1024),
  gender: z.enum(['male', 'female', 'other'], {
    message: 'Invalid gender'
  }),
  b2bInviteCode: z.string().optional(),
});

async function sendOtpHandler(req: Request): Promise<Response> {
  try {

    const body = await req.json();
    const parsed = signupSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { name, email, dob, password, gender, b2bInviteCode } = parsed.data;
    const countryHeader = req.headers.get('x-vercel-ip-country') || req.headers.get('cf-ipcountry') || '';
    let country = countryHeader === 'IN' ? 'India' : 'Other';

    if (process.env.NODE_ENV === 'development') {
      country = 'India';
    }

    let calculatedAge = 0;
    if (dob && dob.length === 8) {
      const dd = parseInt(dob.substring(0, 2), 10);
      const mm = parseInt(dob.substring(2, 4), 10);
      const yyyy = parseInt(dob.substring(4, 8), 10);

      const today = new Date();
      const birthDate = new Date(yyyy, mm - 1, dd);
      calculatedAge = today.getFullYear() - birthDate.getFullYear();
      const m = today.getMonth() - birthDate.getMonth();
      if (m < 0 || (m === 0 && today.getDate() < birthDate.getDate())) {
        calculatedAge--;
      }

      if (calculatedAge < 18) {
        return NextResponse.json({ error: 'InnerHug is not available for users under 18 years of age.' }, { status: 400 });
      }
    } else {
      return NextResponse.json({ error: 'Invalid Date of Birth format. Please use DDMMYYYY.' }, { status: 400 });
    }



    let user = await findUserByEmail(email);

    // If the user already exists AND is verified, they should just login.
    if (user && user.isVerified) {
      return NextResponse.json({ error: 'Email already exists. Please log in.' }, { status: 400 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();

    const otpSalt = await bcrypt.genSalt(10);
    const hashedOtp = await bcrypt.hash(otp, otpSalt);

    let hashedPassword = undefined;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    // Validate B2B invite code if present
    let isB2bUser = false;
    let orgId = undefined;
    
    if (b2bInviteCode) {
      const { data: invite, error: inviteError } = await supabase
        .from('b2b_invites')
        .select('*, organizations(subscription_tier)')
        .eq('email', email)
        .eq('secret_code', b2bInviteCode)
        .eq('is_used', false)
        .single();
        
      if (inviteError || !invite) {
        return NextResponse.json({ error: 'Invalid or expired invite code' }, { status: 400 });
      }
      
      isB2bUser = true;
      orgId = invite.org_id;
      // Get the plan attached to the organization (e.g. CORE or PRO)
      const orgPlan = invite.organizations?.subscription_tier;

      if (!user) {
        user = await createUser({
          name: name || email.split('@')[0],
          email,
          age: calculatedAge,
          gender: gender || undefined,
          country,
          password: hashedPassword,
          otp: hashedOtp,
          isVerified: false,
          isB2bUser: isB2bUser,
          orgId: orgId,
          plan: orgPlan
        });
      } else {
        const updates: any = {
          age: calculatedAge,
          isVerified: false,
          isB2bUser: isB2bUser,
          orgId: orgId,
          plan: orgPlan
        };
        if (name) updates.name = name;
        if (gender) updates.gender = gender;
        if (country) updates.country = country;
        if (hashedPassword) updates.password = hashedPassword;
        
        user = await updateUser(user._id, updates);
        await redisService.setOTP(email, hashedOtp);
      }
    } else {
      // Standard B2C flow
      if (!user) {
        user = await createUser({
          name: name || email.split('@')[0],
          email,
          age: calculatedAge,
          gender: gender || undefined,
          country,
          password: hashedPassword,
          otp: hashedOtp,
          isVerified: false,
        });
      } else {
        const updates: any = {
          age: calculatedAge,
          isVerified: false
        };
        if (name) updates.name = name;
        if (gender) updates.gender = gender;
        if (country) updates.country = country;
        if (hashedPassword) updates.password = hashedPassword;
        
        user = await updateUser(user._id, updates);
        await redisService.setOTP(email, hashedOtp);
      }
    }

    // Send email specifying signup type
    const mailResult = await sendOTPEmail(email, otp, 'signup');

    if (!mailResult.success) {
      return NextResponse.json({ error: 'Failed to send OTP email. Check configuration.' }, { status: 500 });
    }

    return NextResponse.json({ message: 'Signup OTP sent successfully' }, { status: 200 });
  } catch (error) {
    console.error('Send OTP Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// 3 OTP sends per minute per IP — prevent email spam
export const POST = withRateLimit(sendOtpHandler, { max: 3, windowSeconds: 60 });
