import { NextResponse } from 'next/server';
import dbConnect from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { decrypt } from '@/lib/encryption';

/**
 * GET /api/posts/public
 * No authentication required — returns the latest posts for the public home page feed.
 * Strips all user-identifying fields (authorId, isOwner, likedByMe, upvotedByMe).
 */
export async function GET() {
  try {
    await dbConnect();

    const posts = await Post.find({})
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    const safePosts = posts.map((p) => {
      const likes    = p.likes    || [];
      const upvotes  = p.upvotes  || [];
      const comments = p.comments || [];

      // Decrypt content: always from encryptedContent; fall back to legacy plaintext for old posts
      let content = p.content ?? '';
      if (p.encryptedContent) {
        try {
          content = decrypt(p.encryptedContent);
        } catch {
          content = p.content ?? '';
        }
      }

      return {
        _id:          p._id.toString(),
        content,
        mediaUrl:     p.mediaUrl,
        mediaType:    p.mediaType,
        likeCount:    likes.length,
        upvoteCount:  upvotes.length,
        commentCount: comments.length,
        createdAt:    p.createdAt,
      };
    });

    return NextResponse.json({ posts: safePosts });
  } catch (err) {
    console.error('GET /api/posts/public error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
