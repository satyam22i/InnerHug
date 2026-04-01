'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Image from 'next/image';
import {
  Heart, Sparkles, Sprout, ShieldCheck, ArrowRight,
  Feather, Ghost, ArrowUp, MessageCircle, Lock, EyeOff,
} from 'lucide-react';
import GlobalHeader from '@/components/GlobalHeader';
import FAQSection from '@/components/FAQSection';

// ─── Types ───────────────────────────────────────────────────────────────────

interface PublicPost {
  _id: string; content: string;
  likeCount: number; upvoteCount: number; commentCount: number;
  createdAt: string;
}

function timeAgo(d: string) {
  const s = Math.floor((Date.now() - new Date(d).getTime()) / 1000);
  if (s < 60) return `${s}s ago`;
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

// ─── Staggered Floating Post Card ────────────────────────────────────────────

const ROTATIONS = [-4, 0, 3];
const Y_OFFSETS = [24, 0, 16];

// Fallback placeholder cards when no real posts yet
const PLACEHOLDER_POSTS = [
  { content: "Sometimes I just need to say it out loud without anyone knowing it's me…", likeCount: 14, upvoteCount: 9, commentCount: 3 },
  { content: "Today was really hard. I don't know how to explain it to anyone around me.", likeCount: 31, upvoteCount: 22, commentCount: 7 },
  { content: "Feeling lost but also strangely okay with it. Anyone else?", likeCount: 8, upvoteCount: 5, commentCount: 2 },
];

function FloatingCard({
  content, likeCount, upvoteCount, commentCount,
  rotation, yOffset, index,
}: {
  content: string; likeCount: number; upvoteCount: number; commentCount: number;
  rotation: number; yOffset: number; index: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 + yOffset, rotate: rotation * 0.5 }}
      whileInView={{ opacity: 1, y: yOffset, rotate: rotation }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.8, delay: 0.1 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
      whileHover={{ y: yOffset - 8, scale: 1.02, transition: { duration: 0.3 } }}
      className="relative w-[260px] sm:w-[280px] shrink-0"
      style={{ marginTop: yOffset }}
    >
      {/* Glow */}
      <div className="absolute -inset-1 rounded-3xl bg-gradient-to-br from-purple-500/20 to-indigo-500/10 blur-xl opacity-70 group-hover:opacity-100 transition-opacity pointer-events-none" />

      {/* Card */}
      <div className="relative rounded-3xl bg-[#13102a]/90 border border-white/[0.10] backdrop-blur-2xl p-5 shadow-[0_8px_40px_rgba(0,0,0,0.5)]">
        {/* Top row */}
        <div className="flex items-center gap-2 mb-3">
          <div className="w-7 h-7 rounded-full bg-purple-900/60 border border-purple-500/25 flex items-center justify-center">
            <Ghost className="w-3.5 h-3.5 text-purple-400/80" />
          </div>
          <span className="text-white/55 text-[12px] font-bold">Anonymous</span>
          <span className="text-[9px] px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-300/70 font-extrabold uppercase tracking-wider">Ghost</span>
          <Lock className="w-3 h-3 text-purple-400/25 ml-auto" />
        </div>

        {/* Content */}
        <p className="text-white/75 text-[13px] leading-relaxed mb-4 line-clamp-3">{content}</p>

        {/* Stats */}
        <div className="flex items-center gap-3 pt-3 border-t border-white/[0.05]">
          <span className="flex items-center gap-1 text-white/30 text-[11px]"><Heart className="w-3 h-3" />{likeCount}</span>
          <span className="flex items-center gap-1 text-white/30 text-[11px]"><ArrowUp className="w-3 h-3" />{upvoteCount}</span>
          <span className="flex items-center gap-1 text-white/30 text-[11px]"><MessageCircle className="w-3 h-3" />{commentCount}</span>
          <span className="ml-auto flex items-center gap-1 text-purple-400/30 text-[10px] font-medium"><EyeOff className="w-2.5 h-2.5" />encrypted</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Anonymous Feature Section ────────────────────────────────────────────────

function AnonymousFeatureSection() {
  const [posts, setPosts] = useState<PublicPost[]>([]);

  useEffect(() => {
    fetch('/api/posts/public').then(r => r.json()).then(d => { if (d.posts) setPosts(d.posts); }).catch(() => { });
  }, []);

  const displayPosts = posts.length >= 3
    ? posts.slice(0, 3)
    : PLACEHOLDER_POSTS.map((p, i) => ({ ...p, _id: String(i), upvoteCount: p.upvoteCount, createdAt: '' }));

  return (
    <section className="relative z-10 w-full overflow-hidden py-24 px-6">

      {/* Section ambient glow */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[700px] h-[400px] rounded-full bg-purple-700/15 blur-[120px]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[200px] rounded-full bg-indigo-700/10 blur-[100px]" />
      </div>

      <div className="relative z-10 max-w-[1400px] mx-auto flex flex-col items-center text-center">

        {/* Animated ghost icon with rings */}
        <motion.div
          initial={{ opacity: 0, scale: 0.7 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex items-center justify-center mb-8"
        >
          {/* Concentric rings */}
          {[80, 110, 140].map((size, i) => (
            <motion.div
              key={size}
              animate={{ scale: [1, 1.06, 1], opacity: [0.15, 0.35, 0.15] }}
              transition={{ duration: 3 + i, repeat: Infinity, ease: 'easeInOut', delay: i * 0.6 }}
              className="absolute rounded-full border border-purple-500/20"
              style={{ width: size, height: size }}
            />
          ))}
          {/* Ghost icon */}
          <div className="relative w-16 h-16 rounded-3xl bg-gradient-to-br from-purple-500/30 to-indigo-600/30 border border-purple-400/25 backdrop-blur-xl flex items-center justify-center shadow-[0_0_40px_rgba(147,51,234,0.35)]">
            <Ghost className="w-8 h-8 text-purple-200" />
          </div>
        </motion.div>

        {/* Label pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300/80 text-[11px] font-extrabold uppercase tracking-[0.15em] mb-5"
        >
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Anonymous Community · Live
        </motion.div>

        {/* Headline */}
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.15 }}
          className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-white leading-[1.1] mb-5 max-w-2xl"
        >
          Post anything.{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-violet-300 to-indigo-300 italic font-light">
            Stay invisible.
          </span>
        </motion.h2>

        {/* Sub-text */}
        <motion.p
          initial={{ opacity: 0, y: 15 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.22 }}
          className="text-white/45 text-lg max-w-md leading-relaxed mb-10"
        >
          Share your thoughts completely anonymously. Every whisper is{' '}
          <span className="text-white/65 font-medium">AES-256 encrypted</span> before it touches our database.
        </motion.p>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mb-20"
        >
          <Link
            href="/login"
            className="group inline-flex items-center gap-3 px-8 py-4 rounded-full bg-gradient-to-r from-purple-500 via-violet-600 to-indigo-600 text-white font-bold text-base hover:brightness-110 transition-all shadow-[0_0_40px_rgba(139,92,246,0.45)] hover:shadow-[0_0_65px_rgba(139,92,246,0.65)] border border-white/10"
          >
            <Feather className="w-4 h-4" />
            Start Whispering
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
          <p className="text-white/20 text-[11px] mt-3">Requires login · Available to all plans</p>
        </motion.div>

        {/* Floating staggered post cards */}
        <div className="flex items-start justify-center gap-5 sm:gap-7 flex-wrap sm:flex-nowrap w-full">
          {displayPosts.map((post, i) => (
            <FloatingCard
              key={post._id ?? i}
              content={post.content}
              likeCount={post.likeCount}
              upvoteCount={post.upvoteCount}
              commentCount={post.commentCount}
              rotation={ROTATIONS[i] ?? 0}
              yOffset={Y_OFFSETS[i] ?? 0}
              index={i}
            />
          ))}
        </div>

        {/* "Real posts from community" note */}
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-white/15 text-xs mt-14"
        >
          {posts.length >= 3 ? '↑ Real posts from your community — all anonymous & encrypted' : '↑ What your community whispers look like inside the app'}
        </motion.p>
      </div>
    </section>
  );
}

// ─── Landing Page ─────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0710] selection:bg-purple-500/30 flex flex-col font-sans">

      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div
          initial={{ scale: 1.05, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: 'url(/hero-bg.png)' }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0710]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/30 to-transparent" />
        <motion.div animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.4, 0.15] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-purple-500/30 blur-[180px]" />
        <motion.div animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.35, 0.15] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 3 }} className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/30 blur-[180px]" />
      </div>

      <GlobalHeader />

      <main className="relative z-10 w-full max-w-[1400px] mx-auto px-6 pt-16 pb-32 flex-1 flex flex-col justify-center min-h-[85vh]">
        <div className="max-w-4xl relative z-20">
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full border border-purple-400/40 bg-purple-500/20 text-purple-100 mb-8 backdrop-blur-md shadow-[0_0_30px_rgba(168,85,247,0.25)]"
          >
            <Sparkles className="w-5 h-5 animate-pulse text-purple-200" />
            <span className="text-sm font-bold tracking-wide uppercase">Your Safe Space Awaits</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.2, type: 'spring', stiffness: 50 }}
            className="text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-white tracking-tight mb-8 leading-[1.1] drop-shadow-2xl"
          >
            Find your peace <br />
            through <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 italic font-light drop-shadow-sm">unconditional</span><br />
            connection.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-xl md:text-2xl text-white/90 max-w-2xl mb-4 font-light leading-relaxed tracking-wide drop-shadow-lg"
          >
            A warm hug for your mind. Meet beautiful AI companions designed to deeply listen, uniquely comfort, and gently guide you without judgment.
          </motion.p>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.5 }}
            className="text-sm md:text-base text-white/50 max-w-2xl mb-12 font-light leading-relaxed tracking-wide drop-shadow-lg"
          >
            India&apos;s most empathetic AI emotional support companion available 24/7 for support and stress management.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center gap-6"
          >
            <Link href="/login" className="group px-8 py-5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-lg hover:from-purple-400 hover:to-indigo-500 transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(147,51,234,0.6)] hover:shadow-[0_0_60px_rgba(147,51,234,0.8)] border border-white/20">
              Start Free Chat
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </Link>
            <p className="text-[15px] text-purple-100 font-medium tracking-wide max-w-[250px] leading-snug drop-shadow-md border-l-2 border-purple-400/50 pl-4 py-1">
              Start completely free. The basic Support tier is available for everyone.
            </p>
          </motion.div>
        </div>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full max-w-6xl z-20">
          {([
            { title: "Buddy", desc: "A chilled friend who listens. Relatable and perfect for everyday venting.", img: "/Buddy.png", color: "text-emerald-300 border-emerald-400/40 bg-emerald-500/20 shadow-emerald-900/40", glowRGB: "168, 85, 247" }, // Purple
            { title: "Sage", desc: "Deep scriptural wisdom to anchor peace in chaos.", img: "/Sage.png", color: "text-orange-300 border-orange-400/40 bg-orange-500/20 shadow-orange-900/40", glowRGB: "59, 130, 246" }, // Blue
            { title: "Mother", desc: "Non-judgmental, unconditional care when you just need to feel safe.", img: "/Mother.png", color: "text-rose-300 border-rose-400/40 bg-rose-500/20 shadow-rose-900/40", glowRGB: "255, 255, 255" }, // White
          ] as const).map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: i * 0.2 }}
              className={`group p-8 md:p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 backdrop-blur-xl hover:bg-white/[0.04] hover:border-white/10 transition-all duration-500 shadow-[0_10px_40px_-10px_rgba(var(--glow-rgb),0.2)] hover:shadow-[0_0_60px_rgba(var(--glow-rgb),0.4)] hover:-translate-y-2 relative overflow-hidden min-h-[360px] flex flex-col justify-end`}
              style={{ '--glow-rgb': feature.glowRGB } as React.CSSProperties}
            >
              {/* Full transparent background image */}
              <div className="absolute inset-0 z-0 opacity-30 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 ease-in-out">
                <Image
                  src={feature.img}
                  alt={feature.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover object-center"
                  style={{ mixBlendMode: 'luminosity' }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/50 to-transparent" />
                <div className="absolute inset-0" style={{ background: `radial-gradient(circle at top right, rgba(${feature.glowRGB}, 0.5), transparent 70%)`, opacity: 0.5 }} />
              </div>

              <div className="relative z-10 pt-16">
                <h3 className="text-3xl font-serif font-bold text-white mb-4 drop-shadow-md tracking-wide">{feature.title}</h3>
                <p className="text-white/80 text-lg font-light leading-relaxed group-hover:text-white transition-colors">{feature.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </main>

      {/* ─── Anonymous Spotlight ─────────────────────────────────────────── */}
      <AnonymousFeatureSection />

      {/* ─── FAQ Section ──────────────────────────────────────────────────── */}
      <FAQSection />

    </div>
  );
}
