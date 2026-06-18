import type { Metadata } from 'next';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import Link from 'next/link';
import GoogleAdSense from '@/components/GoogleAdSense';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Emotional Support Blog',
  description:
    'Articles, tips, and guides on emotional wellness, anxiety relief, self-care, and mental health from the InnerHug team.',
  alternates: { canonical: '/blog' },
  openGraph: {
    title: 'Emotional Support Blog — InnerHug',
    description: 'Articles on emotional wellness, anxiety relief, self-care, and mental health.',
    url: 'https://innerhug.in/blog',
    type: 'website',
  },
};

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  coverImage?: string;
  category?: string;
  tags: string[];
  publishedAt?: string;
}

async function getPosts(): Promise<BlogPost[]> {
  try {
    await dbConnect();
    const posts = await Blog.find({ published: true })
      .sort({ publishedAt: -1, createdAt: -1 })
      .select('-content')
      .lean();
    return posts.map((p: any) => ({
      _id: p._id.toString(),
      title: p.title,
      slug: p.slug,
      excerpt: p.excerpt,
      coverImage: p.coverImage,
      category: p.category,
      tags: p.tags || [],
      publishedAt: p.publishedAt ? new Date(p.publishedAt).toISOString() : undefined,
    }));
  } catch {
    return [];
  }
}

function formatDate(iso?: string) {
  if (!iso) return '';
  return new Date(iso).toLocaleDateString('en-IN', {
    year: 'numeric', month: 'long', day: 'numeric',
  });
}

export default async function BlogListPage() {
  const posts = await getPosts();

  return (
    <div className="min-h-screen bg-[#0a0710] text-gray-100">
      {/* Header */}
      <div className="relative overflow-hidden border-b border-white/[0.06]">
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-[-30%] left-1/2 -translate-x-1/2 w-[600px] h-[400px] rounded-full bg-purple-700/20 blur-[120px]" />
        </div>
        <div className="relative z-10 max-w-5xl mx-auto px-6 pt-32 pb-20 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300/80 text-[11px] font-extrabold uppercase tracking-[0.15em] mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-400" />
            InnerHug Blog
          </div>
          <h1 className="text-4xl sm:text-5xl font-serif font-bold text-white mb-4 leading-tight">
            Emotional Support{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 to-indigo-300 italic font-light">
              Insights
            </span>
          </h1>
          <p className="text-white/50 text-lg max-w-xl mx-auto leading-relaxed">
            Articles on emotional wellness, anxiety relief, self-care, and building resilience.
          </p>
        </div>
      </div>

      {/* ── AdSense: Banner below hero — blog listing ── */}
      <div className="max-w-5xl mx-auto px-6 pt-8 pb-2">
        <GoogleAdSense
          adSlot="9566853076"
          adFormat="auto"
          fullWidthResponsive
          style={{ minHeight: 90 }}
        />
      </div>

      {/* Post Grid */}
      <div className="max-w-5xl mx-auto px-6 py-16">
        {posts.length === 0 ? (
          <div className="text-center py-24">
            <p className="text-white/25 text-lg">No posts published yet.</p>
            <p className="text-white/15 text-sm mt-2">Check back soon — great content is on its way.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post) => (
              <Link
                key={post._id}
                href={`/blog/${post.slug}`}
                className="group flex flex-col rounded-2xl bg-white/[0.04] border border-white/[0.08] overflow-hidden hover:bg-white/[0.07] hover:border-purple-500/30 transition-all duration-300 hover:-translate-y-1"
              >
                {/* Cover Image */}
                {post.coverImage && (
                  <div className="h-44 overflow-hidden bg-purple-900/20">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={post.coverImage}
                      alt={post.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                )}
                {!post.coverImage && (
                  <div className="h-44 bg-gradient-to-br from-purple-900/30 to-indigo-900/20 flex items-center justify-center">
                    <span className="text-4xl opacity-30">🧠</span>
                  </div>
                )}

                {/* Content */}
                <div className="flex flex-col flex-1 p-5">
                  {post.category && (
                    <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400/70 mb-2">
                      {post.category}
                    </span>
                  )}
                  <h2 className="text-white font-semibold text-base leading-snug mb-2 group-hover:text-purple-200 transition-colors line-clamp-2">
                    {post.title}
                  </h2>
                  <p className="text-white/45 text-sm leading-relaxed line-clamp-3 flex-1">
                    {post.excerpt}
                  </p>

                  {/* Footer */}
                  <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/[0.06]">
                    <span className="text-white/25 text-[11px]">{formatDate(post.publishedAt)}</span>
                    <span className="text-purple-400/60 text-[11px] font-medium group-hover:text-purple-300 transition-colors">
                      Read →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* ── AdSense: Horizontal ad below post grid ── */}
        <div className="mt-10 mb-4">
          <GoogleAdSense
            adSlot="3015058020"
            adFormat="auto"
            fullWidthResponsive
            style={{ minHeight: 90 }}
          />
        </div>
      </div>
    </div>
  );
}
