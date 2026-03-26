import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { jwtVerify } from 'jose';

// Helper to extract user ID from auth cookie
async function getUserIdFromRequest(req: Request) {
  let userId = req.headers.get('x-user-id');
  if (!userId) {
    const cookieStore = await cookies();
    const token = cookieStore.get('authToken')?.value;
    if (token) {
      try {
        const JWT_SECRET = new TextEncoder().encode(process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production');
        const { payload } = await jwtVerify(token, JWT_SECRET);
        userId = payload.userId as string;
      } catch (e) {
        // invalid token
      }
    }
  }
  return userId;
}

export async function GET(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findById(userId).select('name email age country avatar plan dailyTimeUsedMinutes dailyMessagesCount maxChats');

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json(user, { status: 200 });
  } catch (error) {
    console.error('Fetch Profile Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { name, dob, age, avatar, gender } = await req.json();

    let calculatedAge = age ? Number(age) : undefined;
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
    }

    await dbConnect();
    const user = await User.findById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (name) user.name = name;
    if (calculatedAge !== undefined) user.age = calculatedAge;
    if (avatar !== undefined) user.avatar = avatar; // Allow clearing avatar
    if (gender) user.gender = gender;

    await user.save();

    return NextResponse.json({ message: 'Profile updated successfully', user }, { status: 200 });

  } catch (error) {
    console.error('Update Profile Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
