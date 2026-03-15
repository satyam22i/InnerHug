'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Heart, ArrowUp, MessageCircle, Trash2, Send, X,
  Image as ImageIcon, Video as VideoIcon, EyeOff,
  ArrowLeft, Home, Ghost, AlertCircle, Feather, ShieldAlert, Sparkles,
} from 'lucide-react';
import { getSocket } from '@/lib/socket';

// ─── Types ──────────────────────────────────────────────────────────────────

interface CommentData {
  _id:       string;
  content:   string;
  isOwner:   boolean;
  isAI?:     boolean;
  createdAt: string;
}

interface PostData {
  _id:          string;
  content:      string;
  mediaUrl?:    string;
  mediaType?:   'image' | 'video';
  likeCount:    number;
  upvoteCount:  number;
  commentCount: number;
  likedByMe:    boolean;
  upvotedByMe:  boolean;
  isOwner:      boolean;
  comments:     CommentData[];
  createdAt:    string;
}

const WORD_LIMITS: Record<string, number> = { FREE: 40, CORE: 150, PRO: Infinity };

function countWords(t: string) { return t.trim() ? t.trim().split(/\s+/).length : 0; }

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60)          return `${s}s`;
  if (s < 3600)        return `${Math.floor(s / 60)}m`;
  if (s < 86400)       return `${Math.floor(s / 3600)}h`;
  return `${Math.floor(s / 86400)}d`;
}

// ─── Compose Box ─────────────────────────────────────────────────────────────

function ComposeBox({ userPlan, onPostCreated }: { userPlan: string; onPostCreated: (p: PostData) => void }) {
  const [content, setContent]     = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setPreview] = useState<string | null>(null);
  const [mediaType, setMType]     = useState<'image' | 'video' | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const wordLimit   = WORD_LIMITS[userPlan] ?? 40;
  const wordCount   = countWords(content);
  const isOver      = wordLimit !== Infinity && wordCount > wordLimit;
  const canMedia    = userPlan !== 'FREE';
  const pct         = wordLimit === Infinity ? 0 : Math.min((wordCount / wordLimit) * 100, 100);

  const handleFile = (file: File) => {
    const type = file.type.startsWith('video') ? 'video' : 'image';
    setMType(type); setMediaFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const removeMedia = () => { setMediaFile(null); setPreview(null); setMType(null); if (fileRef.current) fileRef.current.value = ''; };

  const submit = async () => {
    if (!content.trim() || isOver || loading) return;
    setError(''); setLoading(true);
    try {
      const fd = new FormData();
      fd.append('content', content.trim());
      if (mediaFile) fd.append('media', mediaFile);
      const res  = await fetch('/api/posts', { method: 'POST', body: fd });
      const data = await res.json();
      if (!res.ok) { setError(data.error || 'Failed to post.'); return; }
      onPostCreated(data.post);
      setContent(''); removeMedia();
    } catch { setError('Network error.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="border-b border-white/[0.07] px-4 py-4">
      <div className="flex gap-3">
        {/* Avatar ghost */}
        <div className="shrink-0 w-10 h-10 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
          <Ghost className="w-5 h-5 text-purple-400/70" />
        </div>
        <div className="flex-1 min-w-0">
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isOver && content.trim()) submit(); }}
            placeholder={
              userPlan === 'PRO'
                ? "What's whispering inside you… no limits"
                : userPlan === 'CORE'
                ? "What's whispering inside you… (150 words)"
                : "What's whispering inside you… (40 words)"
            }
            rows={3}
            className="w-full bg-transparent text-white/90 placeholder:text-white/25 text-[17px] leading-relaxed resize-none focus:outline-none custom-scrollbar border-b border-white/5 pb-3"
          />

          {/* Media preview */}
          {mediaPreview && (
            <div className="relative mt-2 rounded-2xl overflow-hidden border border-white/10 bg-black/30">
              {mediaType === 'video'
                ? <video src={mediaPreview} controls className="w-full max-h-60 object-contain" />
                : <img src={mediaPreview} alt="preview" className="w-full max-h-60 object-cover" />}
              <button onClick={removeMedia} className="absolute top-2 right-2 p-1 rounded-full bg-black/70 text-white hover:bg-black transition-colors"><X className="w-3.5 h-3.5" /></button>
            </div>
          )}

          {/* Word bar */}
          {wordLimit !== Infinity && content.trim() && (
            <div className="flex items-center gap-3 mt-2">
              <div className="flex-1 h-0.5 bg-white/5 rounded-full overflow-hidden">
                <div className={`h-full rounded-full transition-all ${isOver ? 'bg-red-500' : pct > 85 ? 'bg-orange-400' : 'bg-purple-500'}`} style={{ width: `${pct}%` }} />
              </div>
              <span className={`text-xs font-medium tabular-nums ${isOver ? 'text-red-400' : 'text-white/30'}`}>{wordLimit - wordCount}</span>
            </div>
          )}

          {error && <p className="text-red-400 text-xs mt-1.5 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{error}</p>}

          {/* Actions row */}
          <div className="flex items-center justify-between mt-3">
            <div className="flex items-center gap-1">
              {/* Image */}
              <button
                onClick={() => canMedia ? fileRef.current?.click() : undefined}
                title={canMedia ? 'Attach image' : 'Core/Pro only'}
                className={`p-2 rounded-full transition-colors ${canMedia ? 'text-purple-400 hover:bg-purple-500/15 cursor-pointer' : 'text-white/15 cursor-not-allowed'}`}
              ><ImageIcon className="w-5 h-5" /></button>
              {/* Video */}
              <button
                onClick={() => canMedia ? fileRef.current?.click() : undefined}
                title={canMedia ? 'Attach video' : 'Core/Pro only'}
                className={`p-2 rounded-full transition-colors ${canMedia ? 'text-indigo-400 hover:bg-indigo-500/15 cursor-pointer' : 'text-white/15 cursor-not-allowed'}`}
              ><VideoIcon className="w-5 h-5" /></button>
              <input ref={fileRef} type="file" accept="image/*,video/*" className="hidden" onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }} />
              {!canMedia && <span className="text-[11px] text-white/20 ml-1">Core/Pro for media</span>}
            </div>

            <button
              onClick={submit}
              disabled={!content.trim() || isOver || loading}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-sm font-bold transition-all ${
                !content.trim() || isOver || loading
                  ? 'bg-purple-500/30 text-white/40 cursor-not-allowed'
                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:shadow-[0_0_20px_rgba(147,51,234,0.4)] hover:scale-105 active:scale-100'
              }`}
            >
              {loading
                ? <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                : <Feather className="w-4 h-4" />}
              {loading ? 'Posting…' : 'Whisper'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Single Post Card ─────────────────────────────────────────────────────────

function PostCard({ post, onUpdate, onDelete, forceOpenComments }: {
  post:              PostData;
  onUpdate:          (p: PostData) => void;
  onDelete:          (id: string) => void;
  forceOpenComments?: boolean;
}) {
  const [showComments, setShowComments] = useState(false);
  const [commentText, setCommentText]   = useState('');
  const [submitingCmt, setSubmitingCmt] = useState(false);
  const [deleting, setDeleting]         = useState(false);
  const [likeAnim, setLikeAnim]         = useState(false);
  const [upvoteAnim, setUpvoteAnim]     = useState(false);

  // Auto-open comments when an AI support comment arrives
  useEffect(() => {
    if (forceOpenComments) setShowComments(true);
  }, [forceOpenComments]);

  // Also auto-open if existing comments contain an AI message (for the poster)
  useEffect(() => {
    const hasAI = post.comments?.some(c => c.isAI);
    if (hasAI) setShowComments(true);
  }, [post.comments]);

  const handleToggle = async (action: 'like' | 'upvote') => {
    if (action === 'like') setLikeAnim(true);
    else setUpvoteAnim(true);
    // optimistic
    const updated = action === 'like'
      ? { ...post, likedByMe: !post.likedByMe, likeCount: post.likedByMe ? post.likeCount - 1 : post.likeCount + 1 }
      : { ...post, upvotedByMe: !post.upvotedByMe, upvoteCount: post.upvotedByMe ? post.upvoteCount - 1 : post.upvoteCount + 1 };
    onUpdate(updated);
    setTimeout(() => { setLikeAnim(false); setUpvoteAnim(false); }, 350);
    await fetch(`/api/posts/${post._id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ action }) });
  };

  const handleDelete = async () => {
    if (!confirm('Delete this whisper?')) return;
    setDeleting(true);
    await fetch(`/api/posts/${post._id}`, { method: 'DELETE' });
    onDelete(post._id);
  };

  const handleComment = async () => {
    if (!commentText.trim() || submitingCmt) return;
    setSubmitingCmt(true);
    try {
      const res  = await fetch(`/api/posts/${post._id}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ content: commentText.trim() }) });
      const data = await res.json();
      if (res.ok) {
        const newComments = [...(post.comments || []), data.comment];
        if (data.aiComment) newComments.push(data.aiComment);

        onUpdate({ 
          ...post, 
          comments: newComments, 
          commentCount: data.aiComment ? post.commentCount + 2 : post.commentCount + 1 
        });
        setCommentText('');
      } else {
        alert(data.error || 'Failed to post comment.');
      }
    } catch (err) {
      alert('Network error while posting comment.');
    } finally { setSubmitingCmt(false); }
  };

  const handleDeleteComment = async (commentId: string) => {
    await fetch(`/api/posts/${post._id}/comments?commentId=${commentId}`, { method: 'DELETE' });
    onUpdate({ ...post, comments: (post.comments || []).filter(c => c._id !== commentId), commentCount: post.commentCount - 1 });
  };

  // Render AI message with basic bold markdown
  const renderAIContent = (text: string) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <span key={i}>
          {parts.map((part, j) =>
            j % 2 === 1 ? <strong key={j} className="text-teal-300 font-bold">{part}</strong> : part
          )}
          {i < text.split('\n').length - 1 && <br />}
        </span>
      );
    });
  };

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.25 }}
      className="border-b border-white/[0.06] px-4 py-4 hover:bg-white/[0.02] transition-colors group"
    >
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="shrink-0 w-10 h-10 rounded-full bg-purple-900/40 border border-purple-500/20 flex items-center justify-center">
          <Ghost className="w-5 h-5 text-purple-500/60" />
        </div>

        <div className="flex-1 min-w-0">
          {/* Name row */}
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-white/80 font-bold text-[15px]">Anonymous</span>
              <span className="px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/15 uppercase tracking-widest">Ghost</span>
              <span className="text-white/25 text-sm">·</span>
              <span className="text-white/35 text-sm">{timeAgo(post.createdAt)}</span>
            </div>
            {post.isOwner && (
              <button onClick={handleDelete} disabled={deleting}
                className="opacity-0 group-hover:opacity-100 p-1.5 rounded-full text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-all">
                {deleting
                  ? <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                  : <Trash2 className="w-4 h-4" />}
              </button>
            )}
          </div>

          {/* Content */}
          <p className="text-white/85 text-[15px] leading-relaxed whitespace-pre-wrap break-words mb-3">{post.content}</p>

          {/* Media */}
          {post.mediaUrl && (
            <div className="mb-3 rounded-2xl overflow-hidden border border-white/10 bg-black/30">
              {post.mediaType === 'video'
                ? <video src={post.mediaUrl} controls className="w-full max-h-80 object-contain" />
                : <img src={post.mediaUrl} alt="post media" className="w-full max-h-80 object-cover" />}
            </div>
          )}

          {/* Action bar */}
          <div className="flex items-center gap-1 -ml-2">
            {/* Comment toggle */}
            <button onClick={() => setShowComments(v => !v)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-sm transition-all ${showComments ? 'text-blue-400 bg-blue-500/10' : 'text-white/35 hover:text-blue-400 hover:bg-blue-500/10'}`}>
              <MessageCircle className="w-4 h-4" />
              <span className="text-xs tabular-nums">{post.commentCount}</span>
            </button>

            {/* Upvote */}
            <button onClick={() => handleToggle('upvote')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-sm transition-all ${post.upvotedByMe ? 'text-green-400 bg-green-500/10' : 'text-white/35 hover:text-green-400 hover:bg-green-500/10'}`}>
              <motion.span animate={upvoteAnim ? { scale: [1, 1.5, 1] } : {}} transition={{ duration: 0.3 }} className="flex">
                <ArrowUp className={`w-4 h-4 ${post.upvotedByMe ? 'stroke-green-400' : ''}`} />
              </motion.span>
              <span className="text-xs tabular-nums">{post.upvoteCount}</span>
            </button>

            {/* Like */}
            <button onClick={() => handleToggle('like')}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-sm transition-all ${post.likedByMe ? 'text-rose-400 bg-rose-500/10' : 'text-white/35 hover:text-rose-400 hover:bg-rose-500/10'}`}>
              <motion.span animate={likeAnim ? { scale: [1, 1.5, 1] } : {}} transition={{ duration: 0.3 }} className="flex">
                <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-rose-400' : ''}`} />
              </motion.span>
              <span className="text-xs tabular-nums">{post.likeCount}</span>
            </button>
          </div>

          {/* Comments Section */}
          <AnimatePresence>
            {showComments && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="mt-3 pl-1 border-l-2 border-white/[0.07] space-y-3">
                  {(post.comments || []).map(cmt => (
                    <div key={cmt._id} className={`flex gap-2.5 group/cmt ${cmt.isAI ? 'relative' : ''}`}>
                      {/* Avatar — AI gets teal, users get indigo */}
                      <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center mt-0.5 ${
                        cmt.isAI
                          ? 'bg-teal-900/50 border border-teal-400/30'
                          : 'bg-indigo-900/40 border border-indigo-500/20'
                      }`}>
                        {cmt.isAI
                          ? <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                          : <Ghost className="w-3.5 h-3.5 text-indigo-400/50" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                          {cmt.isAI ? (
                            <>
                              <span className="text-teal-400 text-xs font-bold">🤗 InnerHug AI</span>
                              <span className="px-1.5 py-0.5 text-[9px] font-bold rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/20 uppercase tracking-widest">Support</span>
                            </>
                          ) : (
                            <span className="text-white/50 text-xs font-bold">Anonymous</span>
                          )}
                          <span className="text-white/20 text-xs">·</span>
                          <span className="text-white/25 text-xs">{timeAgo(cmt.createdAt)}</span>
                          {!cmt.isAI && cmt.isOwner && (
                            <button onClick={() => handleDeleteComment(cmt._id)}
                              className="opacity-0 group-hover/cmt:opacity-100 ml-auto p-0.5 text-white/20 hover:text-red-400 transition-all">
                              <X className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                        {cmt.isAI ? (
                          <div className="text-teal-100/80 text-[13px] leading-relaxed break-words bg-teal-950/40 border border-teal-500/15 rounded-xl p-3 mt-1">
                            {renderAIContent(cmt.content)}
                          </div>
                        ) : (
                          <p className="text-white/70 text-[14px] leading-relaxed break-words">{cmt.content}</p>
                        )}
                      </div>
                    </div>
                  ))}

                  {/* Comment input */}
                  <div className="flex gap-2.5 pt-1">
                    <div className="shrink-0 w-7 h-7 rounded-full bg-purple-900/30 border border-purple-500/15 flex items-center justify-center mt-0.5">
                      <Ghost className="w-3.5 h-3.5 text-purple-400/40" />
                    </div>
                    <div className="flex-1 flex items-center gap-2 bg-white/[0.03] border border-white/8 rounded-full px-3 py-1.5">
                      <input
                        type="text"
                        value={commentText}
                        onChange={e => setCommentText(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter' && commentText.trim()) handleComment(); }}
                        placeholder="Add a suggestion…"
                        maxLength={1000}
                        className="flex-1 bg-transparent text-white/80 placeholder:text-white/25 text-sm focus:outline-none"
                      />
                      <button onClick={handleComment} disabled={!commentText.trim() || submitingCmt}
                        className={`transition-all ${commentText.trim() ? 'text-purple-400 hover:text-purple-300' : 'text-white/15 cursor-not-allowed'}`}>
                        {submitingCmt
                          ? <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/></svg>
                          : <Send className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.article>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CommunityPage() {
  const [posts,           setPosts]         = useState<PostData[]>([]);
  const [userPlan,        setUserPlan]      = useState('FREE');
  const [loading,         setLoading]       = useState(true);
  const [filter,          setFilter]        = useState<'all' | 'mine'>('all');
  const [mediaWarning,    setMediaWarning]  = useState<string | null>(null);
  const [aiCommentPostIds,setAiCommentPostIds] = useState<Set<string>>(new Set());
  const router = useRouter();

  const fetchPosts = useCallback(async (currentFilter: 'all' | 'mine') => {
    setLoading(true);
    try {
      const url = currentFilter === 'mine' ? '/api/posts?filter=mine' : '/api/posts';
      const r = await fetch(url);
      const d = await r.json();
      if (d.posts) setPosts(d.posts);
    } catch (err) {
      console.error('Fetch posts error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetch('/api/user/profile').then(r => r.json()).then(d => { if (d.plan) setUserPlan(d.plan); }).catch(() => {});
    
    // Initial fetch
    fetchPosts(filter);

    // Initialize Socket.io
    const socket = getSocket();

    socket.on('newPost', (post: PostData) => {
      // Only add to feed if it's not already there (avoid dupes from optimistic UI)
      setPosts(prev => {
        if (prev.find(p => p._id.toString() === post._id.toString())) return prev;
        return [post, ...prev];
      });
    });

    socket.on('postUpdate', (update: any) => {
      setPosts(prev => prev.map(post => {
        if (post._id.toString() === update._id.toString()) {
          const updatedPost = { ...post };
          if (update.likeCount !== undefined)    updatedPost.likeCount = update.likeCount;
          if (update.upvoteCount !== undefined)  updatedPost.upvoteCount = update.upvoteCount;
          if (update.commentCount !== undefined) updatedPost.commentCount = update.commentCount;
          
          if (update.newComment) {
            const exists = post.comments?.find(c => c._id.toString() === update.newComment._id.toString());
            if (!exists) {
              updatedPost.comments = [...(post.comments || []), { ...update.newComment, isOwner: false }];
            }
          }
          if (update.deletedCommentId) {
            updatedPost.comments = (post.comments || []).filter(c => c._id.toString() !== update.deletedCommentId.toString());
          }
          return updatedPost;
        }
        return post;
      }));
    });

    // 🤗 AI crisis support comment — appears automatically in real-time
    socket.on('aiComment', (payload: { postId: string; comment: CommentData; commentCount: number }) => {
      setPosts(prev => prev.map(p => {
        if (p._id.toString() !== payload.postId.toString()) return p;
        
        // Prevent duplicate AI comments if they already exist from the direct API response
        const exists = p.comments?.some(c => c._id.toString() === payload.comment._id.toString());
        if (exists) return { ...p, commentCount: payload.commentCount };

        return {
          ...p,
          comments: [...(p.comments || []), payload.comment],
          commentCount: payload.commentCount,
        };
      }));
      // Auto-open comments panel so user immediately sees the support message
      setAiCommentPostIds(prev => new Set([...prev, payload.postId]));
    });

    // ⚠️ NSFW media warning — shown as dismissible banner
    socket.on('mediaWarning', (payload: { userId: string; message: string }) => {
      setMediaWarning(payload.message);
      // Auto-dismiss after 10 seconds
      setTimeout(() => setMediaWarning(null), 10000);
    });
    socket.on('postDelete', (postId: string) => {
      setPosts(prev => prev.filter(p => p._id.toString() !== postId.toString()));
    });

    return () => {
      socket.off('newPost');
      socket.off('postUpdate');
      socket.off('aiComment');
      socket.off('mediaWarning');
      socket.off('postDelete');
    };
  }, [filter, fetchPosts]);

  const handlePostCreated  = useCallback((p: PostData) => {
    setPosts(prev => {
      if (prev.find(x => x._id.toString() === p._id.toString())) return prev;
      return [p, ...prev];
    });
  }, []);

  const handleUpdate       = useCallback((p: PostData) => setPosts(prev => prev.map(x => x._id.toString() === p._id.toString() ? p : x)), []);
  const handleDelete       = useCallback((id: string) => setPosts(prev => prev.filter(p => p._id.toString() !== id.toString())), []);

  const wordLimit = WORD_LIMITS[userPlan] ?? 40;

  return (
    <div className="min-h-screen bg-[#0a0710] text-[#f3f4f6] font-sans overflow-x-hidden">

      {/* Ambient glow */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-[20%] w-[40%] h-[40%] rounded-full bg-purple-700/10 blur-[140px]" />
        <div className="absolute bottom-0 right-[10%] w-[35%] h-[35%] rounded-full bg-indigo-700/10 blur-[140px]" />
      </div>

      {/* ─── 3-Column Layout ─────────────────────────────────── */}
      <div className="relative z-10 max-w-[1280px] mx-auto flex min-h-screen">

        {/* ── LEFT SIDEBAR ──────────────────────────────────── */}
        <aside className="hidden md:flex flex-col w-[72px] xl:w-[260px] shrink-0 sticky top-0 h-screen pt-2 pr-2 xl:pr-4 justify-between">
          <nav className="flex flex-col gap-1 pt-2">
            {/* Logo */}
            <Link href="/" className="flex items-center gap-3 px-3 py-3 rounded-2xl hover:bg-white/5 transition-colors group mb-2">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-br from-purple-500/80 to-indigo-600/80 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <span className="font-cursive text-lg font-bold text-white">IH</span>
              </div>
              <span className="hidden xl:block text-xl font-serif font-bold text-white/90 tracking-wide">InnerHug</span>
            </Link>

            {/* Feed (Global) */}
            <button
              onClick={() => setFilter('all')}
              className={`flex items-center gap-4 px-3 py-3 rounded-2xl transition-all ${filter === 'all' ? 'bg-white/[0.04] border border-white/[0.06] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
            >
              <Home className={`w-6 h-6 shrink-0 ${filter === 'all' ? 'text-purple-400' : ''}`} />
              <span className="hidden xl:block text-[16px] font-bold">Global Feed</span>
            </button>

            {/* Your Whispers (Personal History) */}
            <button
              onClick={() => setFilter('mine')}
              className={`flex items-center gap-4 px-3 py-3 rounded-2xl transition-all ${filter === 'mine' ? 'bg-white/[0.04] border border-white/[0.06] text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}
            >
              <Ghost className={`w-6 h-6 shrink-0 ${filter === 'mine' ? 'text-indigo-400' : ''}`} />
              <span className="hidden xl:block text-[16px] font-bold">Your Whispers</span>
            </button>

            {/* Back to Dashboard */}
            <Link href="/dashboard" className="flex items-center gap-4 px-3 py-3 rounded-2xl text-white/60 hover:bg-white/5 hover:text-white transition-all group">
              <ArrowLeft className="w-6 h-6 shrink-0 group-hover:-translate-x-0.5 transition-transform" />
              <span className="hidden xl:block text-[16px] font-medium">Dashboard</span>
            </Link>

            {/* Anonymous Identity badge */}
            <div className="flex items-center gap-4 px-3 py-3 mt-2">
              <div className="w-6 h-6 shrink-0 flex items-center justify-center">
                <EyeOff className="w-5 h-5 text-purple-400/50" />
              </div>
              <span className="hidden xl:block text-xs text-white/25 leading-snug">100% anonymous.<br/>No one knows it&apos;s you.</span>
            </div>
          </nav>

          {/* Plan badge */}
          <div className="hidden xl:flex items-center gap-3 px-3 py-4 mb-4 rounded-2xl bg-white/[0.02] border border-white/[0.05]">
            <div className="w-9 h-9 rounded-full bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
              <Ghost className="w-4 h-4 text-purple-400" />
            </div>
            <div className="min-w-0">
              <p className="text-white/70 text-sm font-bold truncate">Anonymous</p>
              <p className="text-purple-400/60 text-xs font-medium">{userPlan === 'PRO' ? 'Pro · Unlimited' : userPlan === 'CORE' ? `Core · 150 words` : `Free · 40 words`}</p>
            </div>
          </div>
        </aside>

        {/* ── MAIN FEED ─────────────────────────────────────── */}
        <main className="flex-1 min-w-0 border-x border-white/[0.06]">

          {/* Sticky header */}
          <div className="sticky top-0 z-20 backdrop-blur-2xl bg-[#0a0710]/80 border-b border-white/[0.06] px-4 py-3.5 flex items-center gap-4">
            {/* Mobile back */}
            <Link href="/dashboard" className="md:hidden p-2 -ml-1 rounded-full hover:bg-white/5 text-white/60 hover:text-white transition-all">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <h1 className="text-[18px] font-bold text-white leading-tight">
                {filter === 'mine' ? 'Your Whispers' : 'Community Whispers'}
              </h1>
              <p className="text-white/35 text-xs font-medium">
                {filter === 'mine' ? 'History of your anonymous posts' : `${posts.length} whisper${posts.length !== 1 ? 's' : ''} · all anonymous`}
              </p>
            </div>
            {filter === 'mine' && (
               <button
                 onClick={() => setFilter('all')}
                 className="ml-auto flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-white/60 hover:text-white hover:bg-white/10 transition-all font-bold"
               >
                 <ArrowLeft className="w-3.5 h-3.5" /> Back to Global
               </button>
            )}
          </div>

          {/* Compose - only show in global or if we want users to always be able to post */}
          <ComposeBox userPlan={userPlan} onPostCreated={handlePostCreated} />

          {/* ⚠️ Media/NSFW Warning Banner */}
          <AnimatePresence>
            {mediaWarning && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="mx-4 mt-3 flex items-start gap-3 p-3.5 rounded-2xl bg-red-950/50 border border-red-500/30"
              >
                <ShieldAlert className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                <p className="text-red-200/90 text-sm leading-relaxed flex-1">{mediaWarning}</p>
                <button onClick={() => setMediaWarning(null)} className="text-red-400/60 hover:text-red-300 transition-colors shrink-0">
                  <X className="w-4 h-4" />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Posts */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-3">
              <svg className="w-7 h-7 animate-spin text-purple-500" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
              </svg>
              <p className="text-white/30 text-sm">Loading whispers…</p>
            </div>
          ) : posts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 gap-4">
              <div className="p-5 rounded-3xl bg-purple-500/8 border border-purple-500/15">
                <Ghost className="w-10 h-10 text-purple-400/40" />
              </div>
              <p className="text-white/30 text-sm text-center max-w-xs leading-relaxed">
                {filter === 'mine'
                  ? "You haven't whispered anything yet. Your secret posts will appear here."
                  : "The void is silent. Be the first to whisper — anonymously and freely."}
              </p>
              {filter === 'mine' && (
                <button
                  onClick={() => setFilter('all')}
                  className="px-6 py-2 rounded-full border border-purple-500/30 text-purple-400 hover:bg-purple-500/10 transition-all font-bold text-sm"
                >
                  Explore Global Feed
                </button>
              )}
            </div>
          ) : (
            <AnimatePresence mode="popLayout">
              {posts.map(post => (
                <PostCard key={post._id} post={post} onUpdate={handleUpdate} onDelete={handleDelete} forceOpenComments={aiCommentPostIds.has(post._id)} />
              ))}
            </AnimatePresence>
          )}
        </main>

        {/* ── RIGHT SIDEBAR ─────────────────────────────────── */}
        <aside className="hidden lg:flex flex-col w-[340px] shrink-0 sticky top-0 h-screen pl-6 pt-2 gap-4 overflow-y-auto custom-scrollbar">

          {/* Plan card */}
          <div className="mt-4 rounded-[1.5rem] bg-white/[0.03] border border-white/[0.06] p-5">
            <h3 className="text-white font-bold text-[15px] mb-3">Your Plan</h3>
            <div className={`flex items-center gap-3 p-3 rounded-xl border ${userPlan === 'PRO' ? 'bg-indigo-500/10 border-indigo-500/20' : userPlan === 'CORE' ? 'bg-orange-500/10 border-orange-500/20' : 'bg-white/[0.03] border-white/8'}`}>
              <div className={`p-2 rounded-lg ${userPlan === 'PRO' ? 'bg-indigo-500/20' : userPlan === 'CORE' ? 'bg-orange-500/20' : 'bg-purple-500/10'}`}>
                <Ghost className={`w-4 h-4 ${userPlan === 'PRO' ? 'text-indigo-400' : userPlan === 'CORE' ? 'text-orange-400' : 'text-purple-400'}`} />
              </div>
              <div>
                <p className="text-white font-bold text-sm">{userPlan === 'PRO' ? 'Pro Plan' : userPlan === 'CORE' ? 'Core Plan' : 'Free Plan'}</p>
                <p className="text-white/40 text-xs">
                  {wordLimit === Infinity ? 'Unlimited words · Image + Video' : `${wordLimit} words ${userPlan === 'CORE' ? '· Image + Video' : '· Text only'}`}
                </p>
              </div>
            </div>
            {userPlan !== 'PRO' && (
              <Link href="/pricing" className="mt-3 flex items-center justify-center w-full py-2.5 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold hover:shadow-[0_0_20px_rgba(147,51,234,0.3)] transition-all">
                Upgrade for more
              </Link>
            )}
          </div>

          {/* Rules card */}
          <div className="rounded-[1.5rem] bg-white/[0.03] border border-white/[0.06] p-5">
            <h3 className="text-white font-bold text-[15px] mb-3">Whisper Rules</h3>
            <ul className="space-y-2.5">
              {[
                ['👻', 'You are completely anonymous'],
                ['🤫', 'No real names or identifying info'],
                ['💜', 'Kindness over cruelty'],
                ['🙋', 'Comments are for suggestions'],
                ['🗑️', 'You can delete your own posts'],
              ].map(([icon, text]) => (
                <li key={text as string} className="flex items-start gap-2.5 text-white/50 text-sm leading-snug">
                  <span className="text-base shrink-0">{icon}</span>
                  <span>{text as string}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Navigation shortcuts */}
          <div className="rounded-[1.5rem] bg-white/[0.03] border border-white/[0.06] p-5">
            <h3 className="text-white font-bold text-[15px] mb-3">Quick Links</h3>
            <div className="flex flex-col gap-1">
              <Link href="/dashboard" className="flex items-center gap-3 px-3 py-2 text-white/50 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm">
                <ArrowLeft className="w-4 h-4" /> Back to Dashboard
              </Link>
              <Link href="/chat" className="flex items-center gap-3 px-3 py-2 text-white/50 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm">
                <MessageCircle className="w-4 h-4" /> Talk to a Companion
              </Link>
              <Link href="/pricing" className="flex items-center gap-3 px-3 py-2 text-white/50 hover:text-white hover:bg-white/5 rounded-xl transition-all text-sm">
                <EyeOff className="w-4 h-4" /> Upgrade Plan
              </Link>
            </div>
          </div>

          <p className="text-white/15 text-xs text-center pb-6">InnerHug · All whispers are anonymous</p>
        </aside>
      </div>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0a0710]/95 backdrop-blur-2xl border-t border-white/[0.07] flex items-center justify-around px-4 py-3">
        <Link href="/dashboard" className="flex flex-col items-center gap-1 text-white/40 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
          <span className="text-[10px] font-medium">Dash</span>
        </Link>
        <button
          onClick={() => setFilter('all')}
          className={`flex flex-col items-center gap-1 transition-colors ${filter === 'all' ? 'text-purple-400' : 'text-white/40'}`}
        >
          <Home className="w-5 h-5" />
          <span className="text-[10px] font-bold">Feed</span>
        </button>
        <button
          onClick={() => setFilter('mine')}
          className={`flex flex-col items-center gap-1 transition-colors ${filter === 'mine' ? 'text-indigo-400' : 'text-white/40'}`}
        >
          <Ghost className="w-5 h-5" />
          <span className="text-[10px] font-bold">Mine</span>
        </button>
        <Link href="/pricing" className="flex flex-col items-center gap-1 text-white/40 hover:text-white transition-colors">
          <EyeOff className="w-5 h-5" />
          <span className="text-[10px] font-medium">Upgrade</span>
        </Link>
      </nav>
    </div>
  );
}

