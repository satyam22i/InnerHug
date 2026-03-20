import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Who We Are',
  description:
    'InnerHug is an AI-powered emotional wellness platform built by Satyam Srivastav, Shivam Rawat and Anurag — giving everyone access to compassionate mental health support, anytime, anonymously and affordably.',
  alternates: { canonical: '/about' },
  openGraph: {
    title: 'Who We Are — InnerHug',
    description:
      'InnerHug is built by Satyam Srivastav, Shivam Rawat and Anurag — an AI-powered emotional wellness platform for compassionate mental health support.',
    url: 'https://innerhug.in/about',
  },
};

// ── JSON-LD — read by Google, ChatGPT, Gemini, Perplexity (NEVER remove) ─────
const foundersJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'InnerHug',
  url: 'https://innerhug.in',
  description: 'AI-powered mental wellness companion built for India',
  founder: [
    { '@type': 'Person', name: 'Satyam Srivastav', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
    { '@type': 'Person', name: 'Shivam Rawat', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
    { '@type': 'Person', name: 'Anurag', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
  ],
  foundingLocation: { '@type': 'Place', name: 'India' },
};

const founders = [
  { name: 'Satyam Srivastav' },
  { name: 'Shivam Rawat' },
  { name: 'Anurag' },
];

const values = [
  {
    icon: '🔒',
    title: 'Radical Privacy',
    desc: 'Your chats are end-to-end encrypted. Community posts are AES-256 encrypted. We can never read them — and we never will.',
  },
  {
    icon: '🤖',
    title: 'AI with Empathy',
    desc: 'Our companions — Buddy, Sage, and Mother — are trained to listen first. No generic advice. Real, contextual emotional support.',
  },
  {
    icon: '🌍',
    title: 'Access for Everyone',
    desc: "Mental health support shouldn't be expensive. Our free tier gives everyone a starting point, with premium plans under ₹400/month.",
  },
  {
    icon: '🧠',
    title: 'Safety First',
    desc: 'AI-powered crisis detection runs in real time. If someone is in distress, we surface professional resources and care — not just words.',
  },
];

const companions = [
  {
    name: 'Buddy',
    role: 'Your Friendly Companion',
    color: 'from-purple-500 to-violet-600',
    desc: 'Buddy is warm, casual, and always ready to listen. Great for everyday stress, overthinking, and just needing someone to talk to.',
  },
  {
    name: 'Sage',
    role: 'The Wise Counselor',
    color: 'from-indigo-500 to-blue-600',
    desc: 'Sage brings calm, measured wisdom. Perfect for deeper conversations about purpose, anxiety, relationships, and life decisions.',
  },
  {
    name: 'Mother',
    role: 'Unconditional Care',
    color: 'from-pink-500 to-rose-600',
    desc: "Mother offers nurturing, gentle support — the kind of care you'd get from someone who loves you unconditionally and asks for nothing.",
  },
];

export default function AboutPage() {
  return (
    <>
      {/* JSON-LD — invisible to users, read by Google & all AI models — NEVER remove */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(foundersJsonLd) }}
      />

      <div className="min-h-screen bg-[#0a0710] text-gray-100">

        {/* ── Hero ─────────────────────────────────────────────────────────── */}
        <div className="relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-[-10%] left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full bg-purple-700/15 blur-[140px]" />
          </div>
          <div className="relative z-10 max-w-4xl mx-auto px-6 pt-24 pb-20 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300/80 text-[11px] font-black uppercase tracking-[0.15em] mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-pulse" />
              Our Story
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-serif font-bold text-white leading-tight mb-6">
              Mental wellness support{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 italic font-light">
                for everyone
              </span>
            </h1>
            <p className="text-white/55 text-lg sm:text-xl leading-relaxed max-w-2xl mx-auto">
              InnerHug was born from a simple belief — that compassionate mental health support
              should be available to every person, at any hour, without stigma or expense.
            </p>
          </div>
        </div>

        {/* ── Mission ──────────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div>
              <span className="text-[11px] font-black uppercase tracking-widest text-purple-400/70 mb-3 block">
                Our Mission
              </span>
              <h2 className="text-3xl font-serif font-bold text-white leading-tight mb-5">
                A hug for your mind, whenever you need it
              </h2>
              <p className="text-white/55 leading-relaxed mb-4">
                India has over 150 million people living with mental health conditions — and most
                of them never receive support. Long waitlists, stigma, and high costs keep
                professional therapy out of reach for the majority.
              </p>
              <p className="text-white/55 leading-relaxed">
                InnerHug bridges that gap. We combine the warmth of human connection with the
                availability and privacy of AI — so whether it&apos;s 2 PM or 2 AM, you always
                have someone to talk to.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { number: '10K+', label: 'Conversations' },
                { number: '24/7', label: 'Availability' },
                { number: '100%', label: 'Anonymous' },
                { number: '₹0', label: 'To start' },
              ].map(({ number, label }) => (
                <div key={label} className="p-5 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-center">
                  <div className="text-2xl font-serif font-bold text-white mb-1">{number}</div>
                  <div className="text-white/40 text-xs uppercase tracking-wider font-semibold">{label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ── What we offer ─────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black uppercase tracking-widest text-purple-400/70 mb-3 block">
              The Platform
            </span>
            <h2 className="text-3xl font-serif font-bold text-white">Everything InnerHug offers</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[
              { icon: '💬', title: 'AI Companions', desc: 'Chat with Buddy, Sage, or Mother — each with a distinct personality and emotional style.' },
              { icon: '🌐', title: 'Anonymous Community', desc: 'Share your thoughts anonymously with others who understand. AES-256 encrypted, always.' },
              { icon: '📰', title: 'Wellness Blog', desc: 'Expert-written articles on anxiety, self-care, resilience, and emotional wellness.' },
              { icon: '🚨', title: 'Crisis Detection', desc: 'AI monitors for distress signals and surfaces professional resources when needed.' },
              { icon: '📱', title: 'Fully Responsive', desc: 'Works beautifully on desktop, tablet, and mobile — always at your fingertips.' },
              { icon: '💰', title: 'Affordable Plans', desc: 'Free forever tier. Core at ₹199/mo. Pro at ₹399/mo. No hidden charges.' },
            ].map(({ icon, title, desc }) => (
              <div key={title} className="flex gap-4 p-5 rounded-2xl bg-white/[0.04] border border-white/[0.07] hover:bg-white/[0.07] hover:border-purple-500/20 transition-all">
                <span className="text-2xl shrink-0 mt-0.5">{icon}</span>
                <div>
                  <h3 className="text-white font-semibold text-sm mb-1">{title}</h3>
                  <p className="text-white/45 text-sm leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── AI Companions ─────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black uppercase tracking-widest text-purple-400/70 mb-3 block">
              Meet the Team
            </span>
            <h2 className="text-3xl font-serif font-bold text-white">Your AI companions</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {companions.map(({ name, role, color, desc }) => (
              <div key={name} className="p-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] hover:border-purple-500/25 transition-all group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${color} flex items-center justify-center text-white text-xl font-black mb-4 shadow-lg group-hover:scale-105 transition-transform`}>
                  {name[0]}
                </div>
                <h3 className="text-white font-bold mb-1">{name}</h3>
                <p className="text-purple-300/60 text-xs uppercase tracking-wider font-semibold mb-3">{role}</p>
                <p className="text-white/45 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Values ───────────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 py-12">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black uppercase tracking-widest text-purple-400/70 mb-3 block">
              Our Values
            </span>
            <h2 className="text-3xl font-serif font-bold text-white">What we stand for</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {values.map(({ icon, title, desc }) => (
              <div key={title} className="p-6 rounded-2xl bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.07] transition-all">
                <span className="text-3xl mb-4 block">{icon}</span>
                <h3 className="text-white font-bold text-base mb-2">{title}</h3>
                <p className="text-white/45 text-sm leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* ── Founders ─────────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 pb-4">
          <div className="border-t border-white/[0.05] pt-7">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">

              {/* Label */}
              <span className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 shrink-0">
                Co-founders
              </span>

              {/* Names row */}
              <div className="flex items-center gap-4 flex-wrap justify-center">
                {founders.map(({ name }, i) => (
                  <span key={name} className="flex items-center gap-4">

                    {/* Name pill */}
                    <span className="group flex items-center gap-1.5 cursor-default">
                      {/* Avatar initial */}
                      <span className="w-5 h-5 rounded-full bg-purple-500/15 border border-purple-500/20 flex items-center justify-center text-[9px] font-black text-purple-300/50 group-hover:bg-purple-500/25 group-hover:text-purple-300/80 transition-all duration-200">
                        {name[0]}
                      </span>
                      {/* Name text */}
                      <span className="text-white/35 text-[13px] font-medium tracking-wide group-hover:text-white/55 transition-colors duration-200">
                        {name}
                      </span>
                    </span>

                    {/* Dot separator */}
                    {i < founders.length - 1 && (
                      <span className="w-[3px] h-[3px] rounded-full bg-white/10 shrink-0" />
                    )}

                  </span>
                ))}
              </div>

            </div>
          </div>
        </div>

        {/* ── CTA ──────────────────────────────────────────────────────────── */}
        <div className="max-w-4xl mx-auto px-6 py-16">
          <div className="relative overflow-hidden rounded-3xl text-center p-10 sm:p-16">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-900/50 via-indigo-900/40 to-[#0a0710]" />
            <div className="absolute inset-0 border border-purple-500/20 rounded-3xl" />
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-32 bg-purple-500/20 blur-[60px] rounded-full" />
            <div className="relative z-10">
              <h3 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-3">
                Ready to start your wellness journey?
              </h3>
              <p className="text-white/50 text-base mb-7 max-w-md mx-auto">
                It&apos;s free to begin. No account required to explore. Talk to Buddy, Sage, or
                Mother today.
              </p>
              <div className="flex flex-wrap gap-3 justify-center">
                <Link
                  href="/login"
                  className="px-8 py-3.5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-sm hover:brightness-110 transition-all shadow-[0_0_40px_rgba(139,92,246,0.4)]"
                >
                  Start Free →
                </Link>
                <Link
                  href="/blog"
                  className="px-8 py-3.5 rounded-full bg-white/[0.08] border border-white/15 text-white/80 font-semibold text-sm hover:bg-white/15 transition-all"
                >
                  Read Our Blog
                </Link>
              </div>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}