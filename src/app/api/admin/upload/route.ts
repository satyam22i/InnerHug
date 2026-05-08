import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import { uploadLogo } from '@/lib/cloudinary';

const COOKIE_NAME = 'ih_admin_session';

function getExpectedToken(): string {
  const pass = process.env.ADMIN_PASSWORD || '';
  const secret = process.env.JWT_SECRET || 'supersecret';
  return createHmac('sha256', secret).update(pass).digest('hex');
}

async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;
  return session === getExpectedToken();
}

// Allow up to 5MB file uploads
export const config = {
  api: { bodyParser: { sizeLimit: '5mb' } },
};

export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    
    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }
    
    // Read the file buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    
    // Upload with compression to Cloudinary
    const result = await uploadLogo(buffer, file.name || 'logo');
    
    return NextResponse.json({ url: result.url });
  } catch (err: any) {
    console.error('POST /api/admin/upload error details:', err?.message || err);
    return NextResponse.json({ error: err?.message || 'Failed to upload image' }, { status: 500 });
  }
}
