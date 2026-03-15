'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, ArrowUp, Trash2, Clock, Ghost } from 'lucide-react';
import type { PostData } from './AnonPostModal';

interface PostFeedProps {
  posts: PostData[];
  onPostsChange: (posts: PostData[]) => void;
}

function relativeTime(dateStr: string): string {
  const diff = Date.now() - new Date(dateStr).getTime();
  const seconds = Math.floor(diff / 1000);
  if (seconds < 60)  return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60)  return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24)    return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function PostCard({
  post,
  onDelete,
  onToggle,
}: {
  post: PostData;
  onDelete: (id: string) => void;
  onToggle: (id: string, action: 'like' | 'upvote') => void;
}) {
  const [likeAnim, setLikeAnim]     = useState(false);
  const [upvoteAnim, setUpvoteAnim] = useState(false);
  const [deleting, setDeleting]     = useState(false);

  const handleLike = () => {
    setLikeAnim(true);
    onToggle(post._id, 'like');
    setTimeout(() => setLikeAnim(false), 350);
  };

  const handleUpvote = () => {
    setUpvoteAnim(true);
    onToggle(post._id, 'upvote');
    setTimeout(() => setUpvoteAnim(false), 350);
  };

  const handleDelete = async () => {
    if (!confirm('Delete this post?')) return;
    setDeleting(true);
    try {
      await fetch(`/api/posts/${post._id}`, { method: 'DELETE' });
      onDelete(post._id);
    } catch {
      setDeleting(false);
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.96, y: -10 }}
      transition={{ duration: 0.3 }}
      className="bg-white/[0.03] border border-white/[0.06] rounded-[1.5rem] p-5 hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300 group"
    >
      {/* Top row: ghost badge + time + delete */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/15">
          <Ghost className="w-3 h-3 text-purple-400" />
          <span className="text-[11px] font-bold text-purple-400 uppercase tracking-widest">Anonymous</span>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-[11px] text-white/30 font-medium">
            <Clock className="w-3 h-3" /> {relativeTime(post.createdAt)}
          </span>
          {post.isOwner && (
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all"
              title="Delete post"
            >
              {deleting ? (
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                </svg>
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Content */}
      <p className="text-white/80 text-[15px] leading-relaxed font-light whitespace-pre-wrap break-words mb-4">
        {post.content}
      </p>

      {/* Media */}
      {post.mediaUrl && (
        <div className="mb-4 rounded-2xl overflow-hidden border border-white/8 bg-black/30">
          {post.mediaType === 'video' ? (
            <video
              src={post.mediaUrl}
              controls
              className="w-full max-h-72 object-contain"
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.mediaUrl}
              alt="post media"
              className="w-full max-h-72 object-cover"
            />
          )}
        </div>
      )}

      {/* Action bar */}
      <div className="flex items-center gap-4 pt-1">
        {/* Like */}
        <button
          onClick={handleLike}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-medium transition-all ${
            post.likedByMe
              ? 'bg-rose-500/15 border-rose-500/30 text-rose-400'
              : 'bg-white/[0.03] border-white/8 text-white/40 hover:text-rose-400 hover:border-rose-500/20 hover:bg-rose-500/10'
          }`}
        >
          <motion.span
            animate={likeAnim ? { scale: [1, 1.4, 1] } : {}}
            transition={{ duration: 0.3 }}
            className="flex items-center"
          >
            <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-400' : ''}`} />
          </motion.span>
          <span>{post.likeCount}</span>
        </button>

        {/* Upvote */}
        <button
          onClick={handleUpvote}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-sm font-medium transition-all ${
            post.upvotedByMe
              ? 'bg-indigo-500/15 border-indigo-500/30 text-indigo-400'
              : 'bg-white/[0.03] border-white/8 text-white/40 hover:text-indigo-400 hover:border-indigo-500/20 hover:bg-indigo-500/10'
          }`}
        >
          <motion.span
            animate={upvoteAnim ? { scale: [1, 1.4, 1] } : {}}
            transition={{ duration: 0.3 }}
            className="flex items-center"
          >
            <ArrowUp className={`w-4 h-4 ${post.upvotedByMe ? 'stroke-indigo-400' : ''}`} />
          </motion.span>
          <span>{post.upvoteCount}</span>
        </button>

        <span className="ml-auto text-[11px] text-white/15 italic">No comments · share freely</span>
      </div>
    </motion.div>
  );
}

export default function PostFeed({ posts, onPostsChange }: PostFeedProps) {
  const handleDelete = useCallback((id: string) => {
    onPostsChange(posts.filter((p) => p._id !== id));
  }, [posts, onPostsChange]);

  const handleToggle = useCallback(async (id: string, action: 'like' | 'upvote') => {
    // Optimistic update
    onPostsChange(
      posts.map((p) => {
        if (p._id !== id) return p;
        if (action === 'like') {
          return { ...p, likedByMe: !p.likedByMe, likeCount: p.likedByMe ? p.likeCount - 1 : p.likeCount + 1 };
        }
        return { ...p, upvotedByMe: !p.upvotedByMe, upvoteCount: p.upvotedByMe ? p.upvoteCount - 1 : p.upvoteCount + 1 };
      })
    );

    try {
      await fetch(`/api/posts/${id}`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ action }),
      });
    } catch {
      // Revert on error by reloading — simplest recovery
    }
  }, [posts, onPostsChange]);

  if (posts.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-20 gap-4"
      >
        <div className="p-5 rounded-3xl bg-purple-500/8 border border-purple-500/15">
          <Ghost className="w-10 h-10 text-purple-400/50" />
        </div>
        <p className="text-white/30 text-center text-sm font-medium max-w-xs leading-relaxed">
          No whispers yet. Be the first to share something anonymously — no one will ever know it's you.
        </p>
      </motion.div>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      <AnimatePresence mode="popLayout">
        {posts.map((post) => (
          <PostCard
            key={post._id}
            post={post}
            onDelete={handleDelete}
            onToggle={handleToggle}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
