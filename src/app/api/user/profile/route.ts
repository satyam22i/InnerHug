import { NextResponse } from 'next/server';

import { findUserById } from '@/lib/supabaseService';
import { uploadAvatar, deleteMedia } from '@/lib/cloudinary';
import sharp from 'sharp';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import { setupRateLimit } from '@/lib/rateLimit';

// 30 profile reads per minute per IP
const profileReadLimiter = setupRateLimit({ max: 30, windowSeconds: 60 });
// 10 profile updates per minute per IP
const profileWriteLimiter = setupRateLimit({ max: 10, windowSeconds: 60 });

// The exact fields a logged-in user is allowed to see about themselves.
// NEVER return: password, otp, otpExpiry, resetPasswordOtp, resetPasswordExpires,
//               ipHistory, googleAccessToken, googleRefreshToken, googleId,
//               razorpaySubscriptionId, avatarPublicId, mongoId, isVerified, etc.
const SAFE_PROFILE_FIELDS = [
  'name',
  'email',
  'age',
  'country',
  'avatar',
  'plan',
  'dailyTimeUsedMinutes',
  'dailyFamilyTimeUsedMinutes',
  'dailyMessagesCount',
  'freeTrialPlan',
  'freeTrialStartedAt',
  'freeTrialEndsAt',
  'freeTrialUsed',
  'isB2bUser',
  'orgId',
  'organization',
] as const;

type SafeProfile = Pick<Record<string, any>, (typeof SAFE_PROFILE_FIELDS)[number]>;

function buildSafeProfile(user: Record<string, any>): SafeProfile {
  const safe: Partial<SafeProfile> = {};
  for (const field of SAFE_PROFILE_FIELDS) {
    if (user[field] !== undefined) {
      (safe as any)[field] = user[field];
    }
  }
  return safe as SafeProfile;
}

export async function GET(req: Request) {
  try {
    if (!await profileReadLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const user = await findUserById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Return only whitelisted safe fields — never raw DB row
    const safeProfile = buildSafeProfile(user);
    
    // Check for org deleted alert
    const { hasOrgDeletedAlert } = await import('@/lib/redisService');
    const orgDeletedAlert = await hasOrgDeletedAlert(userId);
    if (orgDeletedAlert) {
      (safeProfile as any).orgDeletedAlert = true;
    }

    return NextResponse.json(safeProfile, { status: 200 });
  } catch (error) {
    console.error('Fetch Profile Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    if (!await profileWriteLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }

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
        if (!allowedTypes.includes(file.type)) {
          return NextResponse.json({ error: 'Only JPG, PNG, WEBP are allowed' }, { status: 400 });
        }
        if (file.size > MAX_MB_SIZE) {
          return NextResponse.json({ error: 'Image size must not be greater than 3 MB' }, { status: 400 });
        }

        const bytes = await file.arrayBuffer();
        const buffer = Buffer.from(bytes);

        // Re-process with sharp to strip EXIF and verify it's a real image
        let processedBuffer: Buffer;
        try {
          processedBuffer = await sharp(buffer)
            .resize(500, 500, { fit: 'cover' })
            .toFormat('webp')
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
        avatarUrlToSave = body.avatar;
        avatarPublicIdToSave = '';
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

    const user = await findUserById(userId);

    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    if (name) user.name = name;
    if (calculatedAge !== undefined) user.age = calculatedAge;
    if (gender) user.gender = gender as any;

    if (avatarUrlToSave !== undefined) {
      if (user.avatarPublicId && user.avatar !== avatarUrlToSave) {
        deleteMedia(user.avatarPublicId).catch((err) => console.error('Failed to clear old avatar by publicId:', err));
      } else if (user.avatar && user.avatar.includes('cloudinary.com') && user.avatar !== avatarUrlToSave) {
        deleteMedia(user.avatar).catch((err) => console.error('Failed to clear old avatar by URL:', err));
      }
      user.avatar = avatarUrlToSave;
      user.avatarPublicId = avatarPublicIdToSave || '';
    }

    await user.save();

    // Return only safe fields — never echo back the full DB row
    return NextResponse.json({
      message: 'Profile updated successfully',
      user: buildSafeProfile(user),
    }, { status: 200 });

  } catch (error) {
    console.error('Update Profile Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
