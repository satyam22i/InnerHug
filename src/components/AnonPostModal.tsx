'use client';

import { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Image, Video, Send, EyeOff, AlertCircle } from 'lucide-react';

interface AnonPostModalProps {
  userPlan: string;
  onClose: () => void;
  onPostCreated: (post: PostData) => void;
}

export interface PostData {
  _id:         string;
  content:     string;
  mediaUrl?:   string;
  mediaType?:  'image' | 'video';
  likeCount:   number;
  upvoteCount: number;
  likedByMe:   boolean;
  upvotedByMe: boolean;
  isOwner:     boolean;
  createdAt:   string;
}

const WORD_LIMITS: Record<string, number> = {
  FREE: 40,
  CORE: 150,
  PRO:  Infinity,
};

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export default function AnonPostModal({ userPlan, onClose, onPostCreated }: AnonPostModalProps) {
  const [content, setContent]     = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<'image' | 'video' | null>(null);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState('');
  const fileRef   = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wordLimit   = WORD_LIMITS[userPlan] ?? 40;
  const wordCount   = countWords(content);
  const isOverLimit = wordLimit !== Infinity && wordCount > wordLimit;
  const canMedia    = userPlan !== 'FREE';

  // Percentage bar for finite limits
  const pct = wordLimit === Infinity ? 0 : Math.min((wordCount / wordLimit) * 100, 100);

  const handleFile = useCallback((file: File) => {
    const type = file.type.startsWith('video') ? 'video' : 'image';
    setMediaType(type);
    setMediaFile(file);
    const url = URL.createObjectURL(file);
    setMediaPreview(url);
  }, []);

  const handleFilePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const removeMedia = () => {
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && !isOverLimit && content.trim()) {
      handleSubmit();
    }
  };

  const handleSubmit = async () => {
    if (!content.trim() || isOverLimit || loading) return;
    setError('');
    setLoading(true);

    try {
      const fd = new FormData();
      fd.append('content', content.trim());
      if (mediaFile) fd.append('media', mediaFile);

      const res  = await fetch('/api/posts', { method: 'POST', body: fd });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Failed to post. Please try again.');
        return;
      }

      onPostCreated(data.post);
      onClose();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        key="overlay"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[100] flex items-center justify-center p-4"
        style={{ background: 'rgba(10,7,16,0.85)', backdropFilter: 'blur(12px)' }}
        onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      >
        <motion.div
          key="modal"
          initial={{ opacity: 0, scale: 0.93, y: 24 }}
          animate={{ opacity: 1, scale: 1,    y: 0  }}
          exit={{ opacity: 0, scale: 0.93, y: 24 }}
          transition={{ type: 'spring', stiffness: 280, damping: 25 }}
          className="relative w-full max-w-lg rounded-[2rem] border border-white/10 bg-white/[0.04] backdrop-blur-3xl shadow-2xl shadow-purple-900/40 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-purple-500/15 border border-purple-500/20">
                <EyeOff className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="text-white font-bold text-lg leading-tight">Share Anonymously</h2>
                <p className="text-purple-300/60 text-xs font-medium mt-0.5">No identity. Just feelings.</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-xl text-white/40 hover:text-white hover:bg-white/8 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="px-6 py-5 space-y-4">
            {/* Textarea */}
            <div className="relative">
              <textarea
                ref={textareaRef}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  userPlan === 'FREE'
                    ? "Share what's on your mind\u2026 (40 words max)"
                    : userPlan === 'CORE'
                    ? "Share what's on your mind\u2026 (150 words max)"
                    : "Share what's on your mind\u2026 no limits \u2728"
                }
                rows={6}
                className="w-full bg-white/[0.03] border border-white/8 rounded-2xl px-4 py-4 text-white/90 placeholder:text-white/25 text-[15px] leading-relaxed resize-none focus:outline-none focus:border-purple-500/50 focus:bg-white/[0.05] transition-all custom-scrollbar"
              />
            </div>

            {/* Word counter bar */}
            {wordLimit !== Infinity && (
              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <span className={`text-xs font-medium transition-colors ${isOverLimit ? 'text-red-400' : wordCount > wordLimit * 0.85 ? 'text-orange-400' : 'text-purple-300/50'}`}>
                    {wordCount} / {wordLimit} words
                  </span>
                  {isOverLimit && (
                    <span className="text-xs text-red-400 font-medium flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" /> Over limit
                    </span>
                  )}
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${isOverLimit ? 'bg-red-500' : pct > 85 ? 'bg-orange-500' : 'bg-purple-500'}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            )}

            {/* Media preview */}
            {mediaPreview && (
              <div className="relative rounded-2xl overflow-hidden border border-white/10 bg-black/30">
                {mediaType === 'video' ? (
                  <video src={mediaPreview} controls className="w-full max-h-52 object-contain" />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={mediaPreview} alt="preview" className="w-full max-h-52 object-cover" />
                )}
                <button
                  onClick={removeMedia}
                  className="absolute top-2 right-2 p-1.5 rounded-full bg-black/60 text-white/80 hover:text-white hover:bg-black/80 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <AlertCircle className="w-4 h-4 shrink-0" />
                {error}
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-between pt-1">
              {/* Media buttons */}
              <div className="flex items-center gap-2">
                {/* Image */}
                <div className="relative group">
                  <button
                    onClick={() => canMedia ? fileRef.current?.click() : undefined}
                    disabled={!canMedia}
                    className={`p-2.5 rounded-xl border transition-all ${
                      canMedia
                        ? 'text-purple-400 border-purple-500/20 hover:bg-purple-500/10 hover:border-purple-500/40 cursor-pointer'
                        : 'text-white/15 border-white/5 cursor-not-allowed'
                    }`}
                  >
                    <Image className="w-5 h-5" />
                  </button>
                  {!canMedia && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-black/90 text-white/80 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                      Core / Pro plan required
                    </div>
                  )}
                </div>
                {/* Video — same button opens same picker */}
                <div className="relative group">
                  <button
                    onClick={() => canMedia ? fileRef.current?.click() : undefined}
                    disabled={!canMedia}
                    className={`p-2.5 rounded-xl border transition-all ${
                      canMedia
                        ? 'text-indigo-400 border-indigo-500/20 hover:bg-indigo-500/10 hover:border-indigo-500/40 cursor-pointer'
                        : 'text-white/15 border-white/5 cursor-not-allowed'
                    }`}
                  >
                    <Video className="w-5 h-5" />
                  </button>
                  {!canMedia && (
                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1.5 rounded-lg bg-black/90 text-white/80 text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity">
                      Core / Pro plan required
                    </div>
                  )}
                </div>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={handleFilePick}
                />
                <span className="text-white/20 text-sm ml-1 font-mono">Ctrl+↵ to post</span>
              </div>

              {/* Submit */}
              <button
                onClick={handleSubmit}
                disabled={!content.trim() || isOverLimit || loading}
                className={`flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-bold text-sm tracking-wide transition-all ${
                  !content.trim() || isOverLimit || loading
                    ? 'bg-white/5 text-white/25 cursor-not-allowed'
                    : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)] hover:scale-105 active:scale-100'
                }`}
              >
                {loading ? (
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                  </svg>
                ) : (
                  <Send className="w-4 h-4" />
                )}
                {loading ? 'Posting…' : 'Post'}
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
