import type { Metadata } from 'next';
import Link from 'next/link';
import GlobalHeader from '@/components/GlobalHeader';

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
  description: 'AI-powered emotional support companion built for India',
  founder: [
    { '@type': 'Person', name: 'Satyam Srivastav', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
    { '@type': 'Person', name: 'Shivam Rawat', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
    { '@type': 'Person', name: 'Anurag Kumar', jobTitle: 'Co-founder', worksFor: { '@type': 'Organization', name: 'InnerHug' } },
  ],
  foundingLocation: { '@type': 'Place', name: 'India' },
};

const founders = [
  {
    name: 'Satyam Srivastav',
    image: '/Satyam.png',
    linkedin: 'https://www.linkedin.com/in/satyam-srivastav-824a33288',
    quote: "Technology is at its best when it brings us closer to our own humanity. We built InnerHug to ensure no one ever has to face their darkest moments completely alone.",
  },
  {
    name: 'Shivam Rawat',
    image: '/Shivam.png',
    linkedin: 'https://www.linkedin.com/in/shivam-rawat-1b393928a',
    quote: "True innovation isn't just about faster algorithms; it's about deeper empathy. Our goal was to create a safe space where technology serves as a bridge to emotional well-being.",
  },
  {
    name: 'Anurag Kumar',
    image: '/Anurag.png',
    linkedin: 'https://www.linkedin.com/in/anurag-kumar-1-811an',
    quote: "In a hyper-connected world, true connection is often what we lack the most. InnerHug is our promise to make compassionate, judgment-free support accessible to everyone.",
  },
];

const values = [
  {
    icon: '🔒',
    title: 'Radical Privacy',
    desc: 'Your chats are encrypted at Rest. Community posts are AES-256 encrypted. We can never read them — and we never will.',
  },
  {
    icon: '🤖',
    title: 'AI with Empathy',
    desc: 'Our companions — Buddy, Sage, and Mother — are trained to listen first. No generic advice. Real, contextual emotional support.',
  },
  {
    icon: '🌍',
    title: 'Access for Everyone',
    desc: "Mental health support shouldn't be expensive. Our free tier gives everyone a starting point, with premium plans under ₹400/month in India and affordable regional pricing internationally.",
  },
  {
    icon: '🧠',
    title: 'Safety First',
    desc: 'AI-powered crisis detection runs in real time. If someone is in distress, we surface professional resources and care — not just words.',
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

      <div className="min-h-screen bg-[#0a0710] text-gray-100 relative">
        <div className="absolute top-0 left-0 right-0 z-50">
          <GlobalHeader />
        </div>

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
              Emotional support support{' '}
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
              { icon: '📰', title: 'Wellness Blog', desc: 'Articles on anxiety, self-care, resilience, and emotional wellness.' },
              { icon: '🚨', title: 'Crisis Detection', desc: 'AI monitors for distress signals and surfaces professional resources when needed.' },
              { icon: '📱', title: 'Fully Responsive', desc: 'Works beautifully on desktop, tablet, and mobile — always at your fingertips.' },
              { icon: '💰', title: 'Affordable Plans', desc: 'Free forever tier. Core at ₹199/mo (India pricing). Pro at ₹399/mo (India pricing). International pricing varies by country. No hidden charges.' },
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

        {/* ── Founders ─────────────────────────────────────────────────────── */}
        <div className="max-w-5xl mx-auto px-6 py-16">
          <div className="text-center mb-12">
            <span className="text-[11px] font-black uppercase tracking-widest text-purple-400/70 mb-3 block">
              The People Behind InnerHug
            </span>
            <h2 className="text-3xl font-serif font-bold text-white">Meet the Founders</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {founders.map(({ name, image, linkedin, quote }) => (
              <div key={name} className="relative p-8 rounded-3xl bg-white/[0.03] border border-white/[0.08] hover:bg-white/[0.06] hover:border-purple-500/30 transition-all duration-300 group flex flex-col justify-between overflow-hidden">
                {/* Background ambient glow effect */}
                <div className="absolute top-0 right-0 w-40 h-40 bg-purple-500/10 rounded-full blur-[60px] group-hover:bg-purple-500/20 transition-all duration-500 opacity-0 group-hover:opacity-100 translate-x-10 -translate-y-10" />

                {/* Quote section */}
                <div className="relative z-10 mb-8">
                  <div className="text-5xl text-purple-400/20 font-serif leading-none mb-2 group-hover:text-purple-400/40 transition-colors duration-300">"</div>
                  <p className="text-white/60 text-[15px] leading-relaxed italic font-medium">
                    {quote}
                  </p>
                </div>

                {/* Profile section bottom */}
                <div className="flex items-center gap-4 relative z-10 pt-6 border-t border-white/[0.06]">
                  <img
                    src={image}
                    alt={name}
                    className="w-14 h-14 rounded-full object-cover bg-white/5 border border-white/10 shrink-0"
                  />
                  <div>
                    <h3 className="text-white font-bold text-[15px] mb-0.5 group-hover:text-purple-100 transition-colors">{name}</h3>
                    <a href={linkedin} target="_blank" rel="noreferrer" className="text-purple-400/80 text-xs font-semibold hover:text-purple-300 transition-colors inline-block">
                      LinkedIn Profile ↗
                    </a>
                  </div>
                </div>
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