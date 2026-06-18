import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import dbConnect from '@/lib/mongodb';
import Blog from '@/models/Blog';
import Link from 'next/link';
import Image from 'next/image';
import { ViewTracker } from '@/components/ViewTracker';
import GoogleAdSense from '@/components/GoogleAdSense';

export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string }>;
}

// ─── Reading time estimator ────────────────────────────────────────────────────
function readingTime(htmlContent: string): string {
  const text = htmlContent.replace(/<[^>]+>/g, ' ');
  const words = text.trim().split(/\s+/).length;
  const mins = Math.max(1, Math.ceil(words / 230));
  return `${mins} min read`;
}

// ─── Metadata ─────────────────────────────────────────────────────────────────
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  try {
    await dbConnect();
    const post = await Blog.findOne({ slug, published: true }).select('title excerpt coverImage').lean() as any;
    if (!post) return { title: 'Post Not Found' };
    return {
      title: post.title,
      description: post.excerpt,
      alternates: { canonical: `/blog/${slug}` },
      openGraph: {
        title: `${post.title} — InnerHug Blog`,
        description: post.excerpt,
        url: `https://innerhug.in/blog/${slug}`,
        type: 'article',
        images: post.coverImage ? [{ url: post.coverImage, width: 1200, height: 630, alt: post.title }] : [],
      },
      twitter: {
        card: 'summary_large_image',
        title: `${post.title} — InnerHug Blog`,
        description: post.excerpt,
        images: post.coverImage ? [post.coverImage] : [],
      },
    };
  } catch {
    return { title: 'Blog Post' };
  }
}

export async function generateStaticParams() {
  try {
    await dbConnect();
    const posts = await Blog.find({ published: true }).select('slug').lean() as any[];
    return posts.map((p: any) => ({ slug: p.slug }));
  } catch {
    return [];
  }
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  let post: any = null;

  try {
    await dbConnect();
    post = await Blog.findOne({ slug, published: true }).lean();
  } catch {
    notFound();
  }
  if (!post) notFound();

  const publishedDate = post.publishedAt
    ? new Date(post.publishedAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' })
    : '';

  const readTime = readingTime(post.content || '');

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.excerpt,
    image: post.coverImage || 'https://innerhug.in/og-image.png',
    datePublished: post.publishedAt?.toISOString(),
    dateModified: post.updatedAt?.toISOString(),
    author: { '@type': 'Organization', name: 'InnerHug', url: 'https://innerhug.in' },
    publisher: {
      '@type': 'Organization',
      name: 'InnerHug',
      url: 'https://innerhug.in',
      logo: { '@type': 'ImageObject', url: 'https://innerhug.in/og-image.png' },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': `https://innerhug.in/blog/${slug}` },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ViewTracker postId={post._id.toString()} />

      <div className="min-h-screen bg-[#0a0710] text-gray-100">
        {/* ── Full-width hero with cover image ── */}
        <div className="relative w-full overflow-hidden">
          {/* Background image layer */}
          {post.coverImage ? (
            <div className="absolute inset-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.coverImage} alt={post.title}
                className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/80 to-[#0a0710]/40" />
            </div>
          ) : (
            <div className="absolute inset-0 bg-gradient-to-br from-purple-950 via-[#0a0710] to-indigo-950">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full bg-purple-700/20 blur-[120px]" />
            </div>
          )}

          {/* Hero content */}
          <div className="relative z-10 w-full max-w-[780px] mx-auto px-4 sm:px-6 pt-32 sm:pt-40 pb-14 sm:pb-20">
            {/* Back link */}
            <Link href="/blog"
              className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 sm:mb-10 transition-colors group">
              <span className="group-hover:-translate-x-0.5 transition-transform">←</span> Back to Blog
            </Link>

            {/* Category */}
            {post.category && (
              <div className="mb-4">
                <span className="inline-block text-[10px] font-black uppercase tracking-[0.18em] text-purple-300/80 bg-purple-500/10 border border-purple-400/20 px-3 py-1 rounded-full">
                  {post.category}
                </span>
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-serif font-bold text-white leading-[1.2] tracking-tight mb-5">
              {post.title}
            </h1>

            {/* Excerpt */}
            <p className="text-white/60 text-base sm:text-lg leading-relaxed mb-7 max-w-[640px]">
              {post.excerpt}
            </p>

            {/* Meta row */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full overflow-hidden flex items-center justify-center">
                  <Image src="/logo.png" alt="InnerHug Logo" width={28} height={28} className="w-full h-full object-contain" />
                </div>
                <span className="text-white/70 font-medium">InnerHug Team</span>
              </div>
              {publishedDate && (
                <>
                  <span className="text-white/20">·</span>
                  <time dateTime={post.publishedAt?.toISOString()} className="text-white/40">
                    {publishedDate}
                  </time>
                </>
              )}
              <span className="text-white/20">·</span>
              <span className="text-white/40">{readTime}</span>
            </div>

            {/* Tags */}
            {post.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-5">
                {post.tags.map((tag: string) => (
                  <span key={tag}
                    className="text-[11px] px-3 py-1 rounded-full bg-white/[0.06] border border-white/[0.1] text-white/50 font-medium hover:bg-white/10 transition-colors">
                    #{tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── Article body ── */}
        <div className="w-full max-w-[780px] mx-auto px-4 sm:px-6">
          {/* Divider */}
          <div className="w-full h-px bg-gradient-to-r from-transparent via-white/10 to-transparent mb-10 sm:mb-14" />

          {/* ── AdSense: Top-of-article banner ── */}
          <div className="mb-10">
            <GoogleAdSense
              adSlot="9566853076"
              adFormat="auto"
              fullWidthResponsive
              style={{ minHeight: 90 }}
            />
          </div>

          <article>
            <div
              className="
                blog-content
                text-[17px] leading-[1.85] text-white/75 font-[350]
                [&_h2]:text-white [&_h2]:text-2xl sm:[&_h2]:text-3xl [&_h2]:font-serif [&_h2]:font-bold [&_h2]:leading-tight [&_h2]:mt-12 [&_h2]:mb-5 [&_h2]:pb-3 [&_h2]:border-b [&_h2]:border-white/[0.08]
                [&_h3]:text-white [&_h3]:text-xl sm:[&_h3]:text-2xl [&_h3]:font-serif [&_h3]:font-semibold [&_h3]:mt-10 [&_h3]:mb-4
                [&_h4]:text-white/90 [&_h4]:text-lg [&_h4]:font-semibold [&_h4]:mt-8 [&_h4]:mb-3
                [&_p]:mb-6 [&_p]:text-white/72
                [&_a]:text-purple-400 [&_a]:underline [&_a]:underline-offset-3 [&_a:hover]:text-purple-300
                [&_strong]:text-white [&_strong]:font-semibold
                [&_em]:text-white/80 [&_em]:italic
                [&_ul]:list-none [&_ul]:pl-0 [&_ul]:mb-6 [&_ul]:space-y-2
                [&_ul>li]:flex [&_ul>li]:gap-3 [&_ul>li]:text-white/70 [&_ul>li]:before:content-['▸'] [&_ul>li]:before:text-purple-400 [&_ul>li]:before:shrink-0 [&_ul>li]:before:mt-[2px] [&_ul>li]:before:text-sm
                [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-6 [&_ol]:space-y-2
                [&_ol>li]:text-white/70 [&_ol>li]:pl-1
                [&_blockquote]:my-10 [&_blockquote]:pl-6 [&_blockquote]:border-l-[3px] [&_blockquote]:border-purple-500/60 [&_blockquote]:text-white/50 [&_blockquote]:italic [&_blockquote]:text-lg [&_blockquote]:leading-relaxed
                [&_blockquote_p]:mb-0
                [&_code]:text-purple-300 [&_code]:bg-purple-400/10 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-[14px] [&_code]:font-mono
                [&_pre]:bg-[#1a1525] [&_pre]:border [&_pre]:border-white/[0.08] [&_pre]:rounded-xl [&_pre]:p-5 [&_pre]:overflow-x-auto [&_pre]:mb-8 [&_pre]:mt-2
                [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-sm [&_pre_code]:text-green-300/90
                [&_img]:rounded-2xl [&_img]:w-full [&_img]:my-10 [&_img]:border [&_img]:border-white/[0.08] [&_img]:shadow-2xl
                [&_hr]:border-none [&_hr]:h-px [&_hr]:bg-gradient-to-r [&_hr]:from-transparent [&_hr]:via-white/15 [&_hr]:to-transparent [&_hr]:my-12
                [&_table]:w-full [&_table]:my-8 [&_table]:border-collapse [&_table]:text-sm
                [&_th]:bg-white/[0.06] [&_th]:border [&_th]:border-white/10 [&_th]:px-4 [&_th]:py-2.5 [&_th]:text-white [&_th]:font-semibold [&_th]:text-left
                [&_td]:border [&_td]:border-white/[0.08] [&_td]:px-4 [&_td]:py-2.5 [&_td]:text-white/65
              "
              dangerouslySetInnerHTML={{ __html: post.content }}
            />
          </article>

          {/* ── AdSense: After article body ── */}
          <div className="my-10">
            <GoogleAdSense
              adSlot="8062199718"
              adFormat="auto"
              fullWidthResponsive
              style={{ minHeight: 250 }}
            />
          </div>

          {/* ── Tags footer ── */}
          {post.tags?.length > 0 && (
            <div className="mt-12 pt-8 border-t border-white/[0.08]">
              <p className="text-xs text-white/30 uppercase tracking-wider font-semibold mb-3">Tagged</p>
              <div className="flex flex-wrap gap-2">
                {post.tags.map((tag: string) => (
                  <span key={tag}
                    className="text-[11px] px-3 py-1.5 rounded-full bg-white/[0.05] border border-white/[0.09] text-white/50 font-medium">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* ── AdSense: Above CTA block ── */}
          <div className="mb-8">
            <GoogleAdSense
              adSlot="3015058020"
              adFormat="auto"
              fullWidthResponsive
              style={{ minHeight: 90 }}
            />
          </div>

          {/* ── CTA ── */}
          <div className="my-16 relative overflow-hidden rounded-3xl">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-indigo-900/40 to-[#0a0710]" />
            <div className="absolute inset-0 border border-purple-500/20 rounded-3xl" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-500/20 blur-[60px] rounded-full" />
            <div className="relative z-10 px-6 sm:px-12 py-10 sm:py-14 text-center">
              <div className="flex justify-center mb-8">
                <Image 
                  src="/logo.png" 
                  alt="InnerHug Logo" 
                  width={120} 
                  height={40} 
                  className="h-12 w-auto object-contain drop-shadow-[0_0_15px_rgba(168,85,247,0.4)]" 
                />
              </div>
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-3">
                Ready to feel better?
              </h3>
              <p className="text-white/50 text-base leading-relaxed max-w-sm mx-auto mb-7">
                Chat with Buddy, Sage, or Mother — AI companions built for real emotional support.
              </p>
              <Link href="/login"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-sm hover:brightness-110 transition-all shadow-[0_0_40px_rgba(139,92,246,0.45)]">
                Start Free Today →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
