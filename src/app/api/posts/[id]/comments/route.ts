import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { jwtVerify } from 'jose';
import dbConnect from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { scanTextForCrisis, generateCrisisResponse } from '@/lib/aiModerator';
import mongoose from 'mongoose';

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

// POST /api/posts/[id]/comments  — Add an anonymous comment
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    const { content } = await req.json() as { content: string };
    const trimmed = content?.trim();
    if (!trimmed) return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 });
    if (trimmed.length > 1000) return NextResponse.json({ error: 'Comment too long (max 1000 chars).' }, { status: 400 });

    await dbConnect();
    
    const uid = new mongoose.Types.ObjectId(userId);
    const pid = new mongoose.Types.ObjectId(id);

    // Use atomic $push for better reliability
    const updatedPost = await Post.findByIdAndUpdate(
      pid,
      { 
        $push: { 
          comments: { 
            authorId: uid, 
            content: trimmed 
          } 
        } 
      },
      { returnDocument: 'after' }
    );

    if (!updatedPost) {
      console.warn(`[POST Comment] Post not found: ${id}`);
      return NextResponse.json({ error: 'This post no longer exists.' }, { status: 404 });
    }

    const postObj = updatedPost.toObject();
    const comments = postObj.comments || [];
    const newComment = comments[comments.length - 1];

    if (!newComment) {
      return NextResponse.json({ error: 'Failed to create comment.' }, { status: 500 });
    }
    
    // Real-time emit — new comment to all users
    if ((global as any).io) {
      console.log(`[Socket] Emitting postUpdate (new comment): ${postObj._id}`);
      (global as any).io.emit('postUpdate', {
        _id:          postObj._id.toString(),
        commentCount: comments.length,
        newComment: {
          _id:       newComment._id.toString(),
          content:   newComment.content,
          isOwner:   false,
          isAI:      false,
          createdAt: newComment.createdAt.toISOString(),
        }
      });
    }

    console.log(`[POST Comment] Success: Comment ${newComment._id} added to post ${id}`);

    const AI_AUTHOR_ID = new mongoose.Types.ObjectId('000000000000000000000000');
    let aiCommentData: any = null;

    // ─── AI Crisis Detection (SYNCHRONOUS — awaited before response) ───
    try {
      console.log(`[POST Comment API] Starting AI scan for comment: ${newComment._id}`);
      const crisisResult = await scanTextForCrisis(trimmed);
      console.log(`[POST Comment API] Crisis result:`, crisisResult);

      if (crisisResult.isCrisis) {
        console.log(`[POST Comment API] Crisis detected! Adding support comment...`);
        const aiMessage = generateCrisisResponse();

        const withAI = await Post.findByIdAndUpdate(
          pid,
          { $push: { comments: { authorId: AI_AUTHOR_ID, content: aiMessage } } },
          { returnDocument: 'after' }
        );

        if (withAI) {
          const updatedComments = withAI.toObject().comments || [];
          const aiRaw = updatedComments[updatedComments.length - 1];
          if (aiRaw) {
            aiCommentData = {
              _id:       aiRaw._id.toString(),
              content:   aiRaw.content,
              isAI:      true,
              isOwner:   false,
              createdAt: aiRaw.createdAt.toISOString(),
            };
            console.log(`[POST Comment API] ✅ AI comment integrated: ${aiRaw._id}`);
          }
        }
      }
    } catch (aiErr) {
      console.error('[POST Comment API] ❌ AI logic failed:', aiErr);
    }

    // Build the final response including the AI comment if it exists
    const responseData = {
      comment: {
        _id:      newComment._id,
        content:  newComment.content,
        isOwner:  true,
        createdAt: newComment.createdAt,
      },
      aiComment: aiCommentData // ← Included for the requester
    };

    // Emit aiComment separately for other users
    if (aiCommentData && (global as any).io) {
      console.log(`[POST Comment API] Emitting aiComment to sockets...`);
      (global as any).io.emit('aiComment', {
        postId: id.toString(),
        comment: aiCommentData,
        commentCount: (updatedPost.comments?.length || 0) + 1, // approximate or refetch
      });
    }

    return NextResponse.json(responseData, { status: 201 });
  } catch (err: any) {
    console.error('POST /api/posts/[id]/comments error:', err);
    return NextResponse.json({ error: err.message || 'Internal Server Error' }, { status: 500 });
  }
}


// DELETE /api/posts/[id]/comments?commentId=xxx  — Delete own comment
export async function DELETE(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const userId = await getUserId();
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const url = new URL(req.url);
    const commentId = url.searchParams.get('commentId');
    if (!commentId || !mongoose.Types.ObjectId.isValid(commentId)) {
      return NextResponse.json({ error: 'Invalid comment ID' }, { status: 400 });
    }

    await dbConnect();
    const post = await Post.findById(id);
    if (!post) return NextResponse.json({ error: 'Post not found' }, { status: 404 });

    const comments = post.comments || [];
    const idx = comments.findIndex((c: any) =>
      c._id.equals(new mongoose.Types.ObjectId(commentId)) &&
      c.authorId.equals(new mongoose.Types.ObjectId(userId))
    );
    if (idx === -1) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    post.comments.splice(idx, 1);
    await post.save();

    // Real-time emit
    if ((global as any).io) {
      console.log(`[Socket] Emitting postUpdate (delete comment): ${id}`);
      (global as any).io.emit('postUpdate', {
        _id:          id.toString(),
        commentCount: comments.length,
        deletedCommentId: commentId.toString()
      });
    }

    return NextResponse.json({ message: 'Comment deleted' });
  } catch (err) {
    console.error('DELETE /api/posts/[id]/comments error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
