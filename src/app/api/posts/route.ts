import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import dbConnect from '@/lib/mongodb';
import { Post } from '@/models/Post';
import { findUserById } from '@/lib/supabaseService';
import { uploadMedia } from '@/lib/cloudinary';
import { scanTextForCrisis, scanMediaForNSFW, generateCrisisResponse } from '@/lib/aiModerator';
import { encrypt, decrypt } from '@/lib/encryption';
import { getClientIp, pushIp } from '@/lib/ipHelper';
import { getUserIdFromRequest } from '@/lib/authMiddleware';
import mongoose from 'mongoose';
import sharp from 'sharp';
import { setupRateLimit } from '@/lib/rateLimit';

const postsReadLimiter = setupRateLimit({ max: 60, windowSeconds: 60 });
const postsWriteLimiter = setupRateLimit({ max: 10, windowSeconds: 60 });

// ─── Word limit per plan ───────────────────────────────────────────────
const WORD_LIMITS: Record<string, number> = {
  FREE: 40,
  CORE: 150,
  PRO: Infinity,
};

// ─────────────────────────────────────────────────────────────────────
// GET /api/posts — Return all posts (newest first), anonymised
// ─────────────────────────────────────────────────────────────────────
export async function GET(req: Request) {
  try {
    if (!await postsReadLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const { searchParams } = new URL(req.url);
    const filter = searchParams.get('filter'); // 'mine' or null

    await dbConnect();

    const query: any = {};
    if (filter === 'mine' && userId) {
      // userId is a Supabase UUID (string) — compare as string, not ObjectId
      query.authorId = userId;
    }

    const posts = await Post.find(query)
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const currentId = userId || null;

    // Defensive mapping to handle older posts that lack arrays
    const AI_AUTHOR_ID = '000000000000000000000000';
    const safePosts = posts.map((p) => {
      const likes = p.likes || [];
      const upvotes = p.upvotes || [];
      const comments = p.comments || [];

      // Decrypt content: always from encryptedContent; fall back to legacy plaintext for old posts
      let displayContent = p.content ?? '';
      if (p.encryptedContent) {
        try {
          displayContent = decrypt(p.encryptedContent);
        } catch {
          displayContent = p.content ?? ''; // fallback on decrypt error (legacy posts)
        }
      }

      return {
        _id: p._id.toString(),
        content: displayContent,
        mediaUrl: p.mediaUrl,
        mediaType: p.mediaType,
        likeCount: likes.length,
        upvoteCount: upvotes.length,
        commentCount: comments.length,
        likedByMe: currentId ? likes.some((id: any) => id.toString() === currentId) : false,
        upvotedByMe: currentId ? upvotes.some((id: any) => id.toString() === currentId) : false,
        isOwner: currentId ? p.authorId?.toString() === currentId : false,
        comments: comments.map((c: any) => ({
          _id: c._id.toString(),
          content: c.content,
          isAI: c.authorId?.toString() === AI_AUTHOR_ID,
          isOwner: c.authorId?.toString() === AI_AUTHOR_ID ? false : (currentId ? c.authorId?.toString() === currentId : false),
          createdAt: c.createdAt,
        })),
        createdAt: p.createdAt,
      };
    });

    return NextResponse.json({ posts: safePosts });
  } catch (err) {
    console.error('GET /api/posts error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}


// ─────────────────────────────────────────────────────────────────────
// POST /api/posts — Create a new anonymous post
// ─────────────────────────────────────────────────────────────────────
export async function POST(req: Request) {
  try {
    if (!await postsWriteLimiter.check(req)) {
      return NextResponse.json({ error: 'Too many requests. Please slow down.' }, { status: 429 });
    }
    const userId = await getUserIdFromRequest(req);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await findUserById(userId);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const plan: string = user.plan;
    const wordLimit = WORD_LIMITS[plan] ?? 40;

    const formData = await req.formData();
    const content = (formData.get('content') as string | null)?.trim() ?? '';

    if (!content) {
      return NextResponse.json({ error: 'Post content cannot be empty.' }, { status: 400 });
    }

    const wordCount = content.trim().split(/\s+/).length;
    if (wordLimit !== Infinity && wordCount > wordLimit) {
      return NextResponse.json(
        { error: `Word limit exceeded. Your plan allows ${wordLimit} words.` },
        { status: 400 }
      );
    }

    // ─── Media upload with NSFW pre-scan ──────────────────────────────
    let mediaUrl: string | undefined;
    let mediaType: 'image' | 'video' | undefined;

    const file = formData.get('media') as File | null;
    if (file && file.size > 0) {
      if (plan === 'FREE') {
        return NextResponse.json(
          { error: 'Media uploads require a Core or Pro plan.' },
          { status: 403 }
        );
      }
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const mime = file.type || '';
      const resourceType: 'image' | 'video' | 'auto' = mime.startsWith('video') ? 'video' : 'image';

      let finalBuffer = buffer;

      if (resourceType === 'image') {
        try {
          finalBuffer = await sharp(buffer)
            .toFormat('webp')
            .toBuffer();
        } catch (sharpErr) {
          console.error('[POST API] Sharp Image Validation Failed:', sharpErr);
          return NextResponse.json(
            { error: 'Invalid image file. The file may be corrupt or disguised.' },
            { status: 400 }
          );
        }

        const nsfwResult = await scanMediaForNSFW(finalBuffer, mime);
        if (nsfwResult.isNSFW) {
          console.warn(`[AI Moderator] NSFW image blocked for user ${userId}`);
          if ((global as any).io) {
            (global as any).io.emit('mediaWarning', {
              userId: userId.toString(),
              message: '⚠️ Your image was blocked: explicit/sexual content is not permitted on InnerHug.',
            });
          }
          return NextResponse.json(
            { error: 'Your image was blocked by our AI safety system. Explicit content is not allowed on InnerHug.' },
            { status: 400 }
          );
        }
      }

      const uploaded = await uploadMedia(finalBuffer, file.name, resourceType);
      mediaUrl = uploaded.url;
      mediaType = uploaded.type;
    }

    // ─── Encrypt content (only encrypted version goes to DB) ─────────
    const encryptedContent = encrypt(content);
    // NOTE: `content` (plaintext) is intentionally NOT saved to the DB.
    // AI crisis detection already ran above on in-memory `content` — no DB read needed.

    // ─── Create post ───────────────────────────────────────────────────
    const post = await Post.create({
      authorId: userId,
      encryptedContent,                 // ← only encrypted form stored at rest
      mediaUrl,
      mediaType,
      likes: [],
      upvotes: [],
    });

    // ─── Record post IP ────────────────────────────────────────────────
    // Fire-and-forget: don't block the response if this fails
    findUserById(userId).then((u) => {
      if (u) {
        pushIp(u as any, getClientIp(req), 'post');
        u.save().catch(() => { });
      }
    }).catch(() => { });

    // ─── AI Crisis Detection ───────────────────────────────────────────
    // Run SYNCHRONOUSLY here and include result in response.
    // This eliminates any dependency on socket.io for the poster.
    const AI_AUTHOR_ID = new mongoose.Types.ObjectId('000000000000000000000000');
    let aiCommentData: null | { _id: string; content: string; isAI: true; isOwner: false; createdAt: string } = null;

    try {
      console.log(`[POST API] Starting AI scan for post: ${post._id}`);
      const crisisResult = await scanTextForCrisis(content);
      console.log(`[POST API] Crisis result:`, crisisResult);

      if (crisisResult.isCrisis) {
        console.log(`[POST API] Crisis detected! Generating support response...`);
        const aiMessage = generateCrisisResponse();

        console.log(`[POST API] Saving AI comment to DB for post: ${post._id}`);
        const updatedPost = await Post.findByIdAndUpdate(
          post._id,
          { $push: { comments: { authorId: AI_AUTHOR_ID, content: aiMessage } } },
          { returnDocument: 'after' }
        );

        if (updatedPost) {
          const comments = updatedPost.toObject().comments || [];
          const raw = comments[comments.length - 1];
          if (raw) {
            aiCommentData = {
              _id: raw._id.toString(),
              content: raw.content,
              isAI: true,
              isOwner: false,
              createdAt: raw.createdAt.toISOString(),
            };
            console.log(`[POST API] ✅ AI comment integrated into response: ${raw._id}`);
          } else {
            console.error(`[POST API] ❌ Updated post missing the new comment!`);
          }
        } else {
          console.error(`[POST API] ❌ findByIdAndUpdate returned null for post: ${post._id}`);
        }
      }
    } catch (aiErr) {
      console.error('[POST API] ❌ AI logic failed:', aiErr);
    }

    // ─── Build safe post for response ─────────────────────────────────
    const finalComments = aiCommentData ? [aiCommentData] : [];
    const safePost = {
      _id: post._id.toString(), // Force to string to match socket/client expectations
      content: content,               // use in-memory plaintext — post.content is undefined (not saved to DB)
      mediaUrl: post.mediaUrl,
      mediaType: post.mediaType,
      likeCount: 0,
      upvoteCount: 0,
      commentCount: finalComments.length,
      likedByMe: false,
      upvotedByMe: false,
      isOwner: true,
      comments: finalComments,          // ← AI comment included here for the poster
      createdAt: post.createdAt,
    };

    console.log(`[POST API] Returning response for post: ${post._id}, AI Content: ${aiCommentData ? 'YES' : 'NO'}`);

    // ─── Emit to all other users via socket ───────────────────────────
    if ((global as any).io) {
      console.log(`[POST API] Emitting to sockets...`);
      const emitPost = {
        ...safePost,
        _id: safePost._id.toString(),
        createdAt: safePost.createdAt.toISOString(),
        isOwner: false,
        comments: [],     // others get comments via aiComment event below
        commentCount: 0,
      };
      (global as any).io.emit('newPost', emitPost);

      if (aiCommentData) {
        (global as any).io.emit('aiComment', {
          postId: post._id.toString(),
          comment: aiCommentData,
          commentCount: finalComments.length,
        });
      }
    } else {
      console.warn(`[POST API] ⚠️ global.io is undefined, skipping emits.`);
    }

    return NextResponse.json({ post: safePost }, { status: 201 });
  } catch (err) {
    console.error('POST /api/posts error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
