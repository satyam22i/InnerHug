import { NextResponse } from 'next/server';
import crypto from 'crypto';
import bcrypt from 'bcrypt';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { sendOTPEmail } from '@/lib/mailer';

export async function POST(req: Request) {
  try {
    const { name, email, dob, password, gender } = await req.json();
    const countryHeader = req.headers.get('x-vercel-ip-country') || req.headers.get('cf-ipcountry') || '';
    let country = countryHeader === 'IN' ? 'India' : 'Other';

    if (process.env.NODE_ENV === 'development') {
      country = 'India';
    }

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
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

    await dbConnect();

    let user = await User.findOne({ email });

    // If the user already exists AND is verified, they should just login.
    if (user && user.isVerified) {
      return NextResponse.json({ error: 'Email already exists. Please log in.' }, { status: 400 });
    }

    // Generate 6 digit OTP
    const otp = crypto.randomInt(100000, 999999).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    let hashedPassword = undefined;
    if (password) {
      const salt = await bcrypt.genSalt(10);
      hashedPassword = await bcrypt.hash(password, salt);
    }

    if (!user) {
      user = new User({
        name: name || email.split('@')[0],
        email,
        age: calculatedAge,
        gender: gender || undefined,
        country,
        password: hashedPassword,
        otp,
        otpExpiry,
        isVerified: false
      });
    } else {
      if (name) user.name = name;
      user.age = calculatedAge;
      if (gender) user.gender = gender;
      if (country) user.country = country;
      if (hashedPassword) user.password = hashedPassword;
      user.otp = otp;
      user.otpExpiry = otpExpiry;
      user.isVerified = false; // reset verification if they are signing up again
    }

    await user.save();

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
