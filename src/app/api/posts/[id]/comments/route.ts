import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { scanTextForCrisis, generateCrisisResponse } from '@/lib/aiModerator';
import mongoose from 'mongoose';
import { getUserIdFromRequest } from '@/lib/authMiddleware';

// POST /api/posts/[id]/comments  — Add an anonymous comment
export async function POST(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  try {
    const userId = await getUserIdFromRequest(req);
    if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: 'Invalid post ID' }, { status: 400 });
    }

    const { content } = await req.json() as { content: string };
    const trimmed = content?.trim();
    if (!trimmed) return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 });
    if (trimmed.length > 1000) return NextResponse.json({ error: 'Comment too long (max 1000 chars).' }, { status: 400 });

    await dbConnect();

    const pid = new mongoose.Types.ObjectId(id);

    // Use atomic push — store authorId as userId string (UUID compat)
    const updatedPost = await Post.findByIdAndUpdate(
      pid,
      { $push: { comments: { authorId: userId, content: trimmed } } },
      { returnDocument: 'after' }
    );

    if (!updatedPost) {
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

    const AI_AUTHOR_ID = new mongoose.Types.ObjectId('000000000000000000000000');
    let aiCommentData: any = null;

    try {
      const crisisResult = await scanTextForCrisis(trimmed);
      if (crisisResult.isCrisis) {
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
          }
        }
      }
    } catch (aiErr) {
      console.error('[POST Comment API] AI logic failed:', aiErr);
    }

    const responseData = {
      comment: {
        _id:      newComment._id,
        content:  newComment.content,
        isOwner:  true,
        createdAt: newComment.createdAt,
      },
      aiComment: aiCommentData
    };

    if (aiCommentData && (global as any).io) {
      (global as any).io.emit('aiComment', {
        postId: id.toString(),
        comment: aiCommentData,
        commentCount: (updatedPost.comments?.length || 0) + 1,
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
    const userId = await getUserIdFromRequest(req);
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
    // Use string comparison for both ObjectId and UUID authorIds
    const idx = comments.findIndex((c: any) =>
      c._id.equals(new mongoose.Types.ObjectId(commentId)) &&
      c.authorId?.toString() === userId
    );
    if (idx === -1) return NextResponse.json({ error: 'Forbidden' }, { status: 403 });

    post.comments.splice(idx, 1);
    await post.save();

    if ((global as any).io) {
      (global as any).io.emit('postUpdate', {
        _id:          id.toString(),
        commentCount: post.comments.length,
        deletedCommentId: commentId.toString()
      });
    }

    return NextResponse.json({ message: 'Comment deleted' });
  } catch (err) {
    console.error('DELETE /api/posts/[id]/comments error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
