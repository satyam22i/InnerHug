import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createHmac } from 'crypto';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';

// ─── Admin auth helpers ────────────────────────────────────────────────────────
const COOKIE_NAME   = 'ih_admin_session';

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

function slugify(text: string): string {
  return text
    .toLowerCase().trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ─── GET /api/blogs — Public: return published posts (admin: all) ──────────────
export async function GET(req: Request) {
  try {
    await dbConnect();
    const { searchParams } = new URL(req.url);
    const includeAll = searchParams.get('all') === 'true';
    const admin = await isAdmin();
    const filter = includeAll && admin ? {} : { published: true };

    const posts = await Blog.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .select('-content')
      .lean();

    return NextResponse.json({ posts });
  } catch (err) {
    console.error('GET /api/blogs error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ─── POST /api/blogs — Admin only: create ────────────────────────────────────
export async function POST(req: Request) {
  if (!(await isAdmin())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    await dbConnect();
    const body = await req.json();
    const { title, excerpt, content, coverImage, category, tags, published } = body;

    if (!title || !excerpt || !content) {
      return NextResponse.json({ error: 'title, excerpt, and content are required' }, { status: 400 });
    }

    let slug = slugify(title);
    if (!slug) {
      return NextResponse.json({ error: 'Title is invalid or empty' }, { status: 400 });
    }
    const existing = await Blog.findOne({ slug }).lean();
    if (existing) {
      return NextResponse.json({ error: 'A blog post with this title/slug already exists. Please modify the title.' }, { status: 409 });
    }

    const post = await Blog.create({
      title: title.trim(), slug,
      excerpt: excerpt.trim(), content,
      coverImage: coverImage?.trim() || undefined,
      category: category?.trim() || undefined,
      tags: Array.isArray(tags) ? tags.map((t: string) => t.trim()).filter(Boolean) : [],
      published: !!published,
      publishedAt: published ? new Date() : undefined,
    });

    return NextResponse.json({ post }, { status: 201 });
  } catch (err: any) {
    console.error('POST /api/blogs error:', err);
    if (err.code === 11000) return NextResponse.json({ error: 'Slug already exists' }, { status: 409 });
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
