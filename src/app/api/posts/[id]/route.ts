import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import dbConnect from '@/lib/mongodb';
import { Post } from '@/models/Post';
import mongoose from 'mongoose';

// ─── Auth helper ───────────────────────────────────────────────────────
async function getUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('authToken')?.value;
  if (!token) return null;
  try {
    const secret = new TextEncoder().encode(
      process.env.JWT_SECRET || 'supersecretjwtkey_replace_in_production'
    );
    const { payload } = await jwtVerify(token, secret);
    return payload.userId as string;
  } catch {
    return null;
  }
}

// ─────────────────────────────────────────────────────────────────────
// DELETE /api/posts/[id] — Delete own post
// ─────────────────────────────────────────────────────────────────────
export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    await dbConnect();
    const post = await Post.findById(id);

    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    if (post.authorId !== userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await post.deleteOne();

    // Real-time emit
    if ((global as any).io) {
      console.log(`[Socket] Emitting postDelete: ${id}`);
      (global as any).io.emit('postDelete', id.toString());
    }

    return NextResponse.json({ message: 'Post deleted' });
  } catch (err) {
    console.error('DELETE /api/posts/[id] error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

// ─────────────────────────────────────────────────────────────────────
// PATCH /api/posts/[id] — Toggle like or upvote
// Body: { action: 'like' | 'upvote' }
// ─────────────────────────────────────────────────────────────────────
export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const userId = await getUserId();
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    const { action } = await req.json() as { action: 'like' | 'upvote' };
    if (!['like', 'upvote'].includes(action)) {
      return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    await dbConnect();
    const post = await Post.findById(id);
    if (!post) {
      return NextResponse.json({ error: 'Post not found' }, { status: 404 });
    }

    const uidStr = userId.toString();
    const field = action === 'like' ? 'likes' : 'upvotes';
    const idx = post[field].indexOf(uidStr);

    if (idx === -1) {
      post[field].push(uidStr);   // add
    } else {
      post[field].splice(idx, 1); // remove (toggle off)
    }

    await post.save();

    const responseData = {
      _id: post._id,
      likeCount: post.likes.length,
      upvoteCount: post.upvotes.length,
      likedByMe: post.likes.includes(uidStr),
      upvotedByMe: post.upvotes.includes(uidStr),
    };

    // Real-time emit
    if ((global as any).io) {
      console.log(`[Socket] Emitting postUpdate (like/upvote): ${post._id}`);
      (global as any).io.emit('postUpdate', {
        _id: post._id.toString(),
        likeCount: post.likes.length,
        upvoteCount: post.upvotes.length,
      });
    }

    return NextResponse.json(responseData);
  } catch (err) {
    console.error('PATCH /api/posts/[id] error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
