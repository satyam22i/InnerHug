import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import { User } from '@/models/User';
import { jwtVerify } from 'jose';
import { uploadAvatar, deleteMedia } from '@/lib/cloudinary';
import sharp from 'sharp';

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

    const contentType = req.headers.get('content-type') || '';
    let name: string | undefined;
    let dob: string | undefined;
    let age: number | string | undefined;
    let gender: string | undefined;

    // Allowed image types for dp
    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
    const MAX_MB_SIZE = 3 * 1024 * 1024;

    let avatarUrlToSave: string | undefined;
    let avatarPublicIdToSave: string | undefined;

    if (contentType.includes('multipart/form-data')) {
      const formData = await req.formData();
      name = formData.get('name') as string || undefined;
      dob = formData.get('dob') as string || undefined;
      age = formData.get('age') as string || undefined;
      gender = formData.get('gender') as string || undefined;

      const file = formData.get('avatar') as File | null;
      if (file) {
        // MIME type check karo — extension pe mat jao
        // Kyun? Hacker file ka naam badal sakta hai
        if (!allowedTypes.includes(file.type)) {
          return NextResponse.json({ error: 'Sirf JPG, PNG, WEBP allowed hai' }, { status: 400 });
        }
        if (file.size > MAX_MB_SIZE) {
          return NextResponse.json({ error: 'Image size must not be greater than 3 MB' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Security Check: Re-process with sharp to strip EXIF and verify it's a real image
        let processedBuffer: Buffer;
        try {
          processedBuffer = await sharp(buffer)
            .resize(500, 500, { fit: 'cover' }) // Also fixes size early
            .toFormat('webp') // Convert to webp for better optimization
            .toBuffer();
        } catch (sharpErr) {
          console.error('Sharp Image Validation Failed:', sharpErr);
          return NextResponse.json(
            { error: 'Invalid image file. The file may be corrupt or disguised.' },
            { status: 400 }
          );
        }

        const result = await uploadAvatar(processedBuffer, file.name || 'avatar');
        avatarUrlToSave = result.url;
        avatarPublicIdToSave = result.public_id;
      }
    } else {
      const body = await req.json();
      name = body.name;
      dob = body.dob;
      age = body.age;
      gender = body.gender;

      if (body.avatar !== undefined) {
        avatarUrlToSave = body.avatar; // usually empty string to delete
        avatarPublicIdToSave = ''; // clear public id too
      }
    }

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
    if (gender) user.gender = gender;

    if (avatarUrlToSave !== undefined) {
      // If user had an old Cloudinary avatar (and it's changing), proactively delete it to save space
      if (user.avatarPublicId && user.avatar !== avatarUrlToSave) {
        deleteMedia(user.avatarPublicId).catch((err) => console.error('Failed to clear old avatar by publicId:', err));
      } else if (user.avatar && user.avatar.includes('cloudinary.com') && user.avatar !== avatarUrlToSave) {
        deleteMedia(user.avatar).catch((err) => console.error('Failed to clear old avatar by URL:', err));
      }
      user.avatar = avatarUrlToSave;
      user.avatarPublicId = avatarPublicIdToSave || '';
    }

    await user.save();

    return NextResponse.json({ message: 'Profile updated successfully', user }, { status: 200 });

  } catch (error) {
    console.error('Update Profile Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
