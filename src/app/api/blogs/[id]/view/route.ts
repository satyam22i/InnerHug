import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import { setupRateLimit } from '@/lib/rateLimit';

// 5 view increments per IP per minute per blog
const viewLimiter = setupRateLimit({ max: 5, windowSeconds: 60 });

export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    if (!await viewLimiter.check(req, `blog-view:${id}:${req.headers.get('x-forwarded-for') || 'unknown'}`)) {
      return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
    }
    await dbConnect();

    const updated = await Blog.findByIdAndUpdate(
      id,
      { $inc: { views: 1 } },
      { returnDocument: 'after' }
    );

    if (!updated) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, views: updated.views });
  } catch (err) {
    console.error('POST /api/blogs/[id]/view error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
