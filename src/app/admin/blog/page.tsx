'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { PenLine, Trash2, Eye, EyeOff, Plus, Loader2, BookOpen } from 'lucide-react';
import { useAdminAuth } from '@/hooks/useAdminAuth';

interface Post {
  _id: string;
  title: string;
  slug: string;
  category?: string;
  published: boolean;
  publishedAt?: string;
  createdAt: string;
  views?: number;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' });
}

export default function AdminBlogList() {
  useAdminAuth(); // redirect to /admin if session invalid
  const [posts, setPosts]       = useState<Post[]>([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState('');
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toggling, setToggling] = useState<string | null>(null);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/blogs?all=true');
      const data = await res.json();
      if (res.ok) setPosts(data.posts || []);
      else setError(data.error || 'Failed to load posts');
    } catch {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, []);

  const togglePublish = async (post: Post) => {
    setToggling(post._id);
    try {
      const res = await fetch(`/api/blogs/${post._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ published: !post.published }),
      });
      if (res.ok) {
        setPosts((prev) => prev.map((p) => p._id === post._id ? { ...p, published: !p.published } : p));
      }
    } catch { /* ignore */ } finally {
      setToggling(null);
    }
  };

  const deletePost = async (id: string) => {
    if (!confirm('Delete this post permanently?')) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/blogs/${id}`, { method: 'DELETE' });
      if (res.ok) setPosts((prev) => prev.filter((p) => p._id !== id));
    } catch { /* ignore */ } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0710] text-gray-100">
      {/* Header */}
      <div className="border-b border-white/[0.06] bg-[#0a0710]/90 backdrop-blur-xl sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BookOpen className="w-5 h-5 text-purple-400" />
            <span className="font-semibold text-white">Blog Admin</span>
            <span className="text-white/25 text-sm">{posts.length} posts</span>
          </div>
          <Link
            href="/admin/blog/new"
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-sm font-bold transition-colors shadow-[0_0_20px_rgba(139,92,246,0.35)]"
          >
            <Plus className="w-4 h-4" /> New Post
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-6 py-10">
        {loading && (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
          </div>
        )}

        {error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-6">{error}</div>
        )}

        {!loading && posts.length === 0 && (
          <div className="text-center py-24">
            <p className="text-white/25">No posts yet.</p>
            <Link href="/admin/blog/new" className="text-purple-400 hover:text-purple-300 text-sm mt-3 inline-block">
              Create your first post →
            </Link>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <div className="space-y-3">
            {posts.map((post) => (
              <div
                key={post._id}
                className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.06] transition-colors"
              >
                {/* Status badge */}
                <span className={`shrink-0 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full border ${
                  post.published
                    ? 'bg-green-500/10 border-green-500/20 text-green-400'
                    : 'bg-white/[0.05] border-white/[0.08] text-white/30'
                }`}>
                  {post.published ? 'Live' : 'Draft'}
                </span>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-white font-medium text-sm truncate">{post.title}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-white/25 text-[11px]">
                    <span className="flex items-center gap-1.5 font-medium text-purple-300">
                      <Eye className="w-3.5 h-3.5" /> {(post.views || 0).toLocaleString()}
                    </span>
                    <span className="w-1 h-1 rounded-full bg-white/10" />
                    <span>/blog/{post.slug}</span>
                    {post.category && (
                      <>
                        <span className="w-1 h-1 rounded-full bg-white/10" />
                        <span>{post.category}</span>
                      </>
                    )}
                    <span className="w-1 h-1 rounded-full bg-white/10" />
                    <span>{formatDate(post.createdAt)}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <Link
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    className="p-2 rounded-lg text-white/25 hover:text-white hover:bg-white/[0.08] transition-colors"
                    title="View"
                  >
                    <Eye className="w-4 h-4" />
                  </Link>
                  <Link
                    href={`/admin/blog/edit/${post._id}`}
                    className="p-2 rounded-lg text-white/25 hover:text-purple-300 hover:bg-purple-500/10 transition-colors"
                    title="Edit"
                  >
                    <PenLine className="w-4 h-4" />
                  </Link>
                  <button
                    onClick={() => togglePublish(post)}
                    disabled={toggling === post._id}
                    className="p-2 rounded-lg text-white/25 hover:text-white hover:bg-white/[0.08] transition-colors disabled:opacity-40"
                    title={post.published ? 'Unpublish' : 'Publish'}
                  >
                    {toggling === post._id
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : post.published ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4 text-green-400" />
                    }
                  </button>
                  <button
                    onClick={() => deletePost(post._id)}
                    disabled={deleting === post._id}
                    className="p-2 rounded-lg text-white/25 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-40"
                    title="Delete"
                  >
                    {deleting === post._id
                      ? <Loader2 className="w-4 h-4 animate-spin" />
                      : <Trash2 className="w-4 h-4" />
                    }
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
