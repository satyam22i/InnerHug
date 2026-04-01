import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';

// ─── Admin auth helpers ────────────────────────────────────────────────────────
const COOKIE_NAME = 'ih_admin_session';

function getExpectedToken(): string {
  const pass   = process.env.ADMIN_PASSWORD || '';
  const secret = process.env.JWT_SECRET || 'supersecret';
  return createHmac('sha256', secret).update(pass).digest('hex');
}

async function isAdmin(): Promise<boolean> {
  if (!process.env.ADMIN_PASSWORD) return false;
  const cookieStore = await cookies();
  const session = cookieStore.get(COOKIE_NAME)?.value;
  return session === getExpectedToken();
}

// ─── GET /api/blogs/[id] — Single post ────────────────────────────────────────
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await dbConnect();
    const admin = await isAdmin();
    const post = await Blog.findById(id).lean();

    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    if (!(post as any).published && !admin) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ post });
  } catch (err) {
    console.error('GET /api/blogs/[id] error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ─── PATCH /api/blogs/[id] — Admin: update ────────────────────────────────────
export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await dbConnect();
    const body = await req.json();

    if (body.published === true) {
      const existing = await Blog.findById(id).select('published publishedAt').lean() as any;
      if (existing && !existing.published) body.publishedAt = new Date();
    }

    const updated = await Blog.findByIdAndUpdate(id, body, { returnDocument: 'after', runValidators: true });
    if (!updated) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    return NextResponse.json({ post: updated });
  } catch (err: any) {
    if (err.code === 11000) return NextResponse.json({ error: 'A blog post with this title/slug already exists.' }, { status: 409 });
    console.error('PATCH /api/blogs/[id] error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ─── DELETE /api/blogs/[id] — Admin: delete ───────────────────────────────────
export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { id } = await params;
    await dbConnect();
    const deleted = await Blog.findByIdAndDelete(id);
    if (!deleted) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    return NextResponse.json({ message: 'Post deleted' });
  } catch (err) {
    console.error('DELETE /api/blogs/[id] error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
