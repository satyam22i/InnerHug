'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Heart, Sparkles, Sprout, ShieldCheck, ArrowRight, Instagram, Facebook, Twitter, Linkedin, Mail, Feather } from 'lucide-react';
import GlobalHeader from '@/components/GlobalHeader';

export default function LandingPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#0a0710] selection:bg-purple-500/30 flex flex-col font-sans">
      
      {/* Peaceful High-Fidelity Background */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
        <motion.div 
          initial={{ scale: 1.05, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.6 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center" 
          style={{ backgroundImage: 'url(/hero-bg.png)' }}
        />
        {/* Soft Vignette Gradients - Reduced opacity for more image visibility */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/40 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#0a0710]/30 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/30 to-transparent" />
        
        {/* Animated Orbs */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.15, 0.4, 0.15] }}
          transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-20%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-purple-500/30 blur-[180px]"
        />
        <motion.div 
          animate={{ scale: [1, 1.2, 1], opacity: [0.15, 0.35, 0.15] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
          className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-indigo-500/30 blur-[180px]"
        />
      </div>

      {/* Unified Global Header */}
      <GlobalHeader />

      {/* Hero Section */}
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
            Find your peace <br/>
            through <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-300 via-pink-300 to-indigo-300 italic font-light drop-shadow-sm">unconditional</span><br/>
            connection.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.4 }}
            className="text-xl md:text-2xl text-white/90 max-w-2xl mb-12 font-light leading-relaxed tracking-wide drop-shadow-lg"
          >
            A warm hug for your mind. Meet beautiful AI companions designed to deeply listen, uniquely comfort, and gently guide you without judgment.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, delay: 0.6 }}
            className="flex flex-col sm:flex-row items-center gap-6"
          >
            <Link 
              href="/login"
              className="group px-8 py-5 rounded-full bg-gradient-to-r from-purple-500 to-indigo-600 text-white font-bold text-lg hover:from-purple-400 hover:to-indigo-500 transition-all duration-300 flex items-center justify-center gap-3 shadow-[0_0_40px_rgba(147,51,234,0.6)] hover:shadow-[0_0_60px_rgba(147,51,234,0.8)] border border-white/20"
            >
              Start Free Chat
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
            </Link>
            <p className="text-[15px] text-purple-100 font-medium tracking-wide max-w-[250px] leading-snug drop-shadow-md border-l-2 border-purple-400/50 pl-4 py-1">
              Start completely free. The basic Support tier is available for everyone.
            </p>
          </motion.div>
        </div>

        {/* Floating Abstract Element for Animation */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1, y: [0, -20, 0], rotate: [0, 5, -5, 0] }}
          transition={{ y: { duration: 6, repeat: Infinity, ease: 'easeInOut' }, rotate: { duration: 8, repeat: Infinity, ease: 'easeInOut' }, opacity: { duration: 1 } }}
          className="absolute right-10 md:right-32 top-1/4 w-48 h-48 md:w-64 md:h-64 rounded-[4rem] bg-gradient-to-br from-purple-400/20 to-pink-500/20 border border-white/10 backdrop-blur-md shadow-2xl z-10 hidden lg:flex items-center justify-center rotate-12"
        >
           <Feather className="w-24 h-24 text-white/50 drop-shadow-xl" />
        </motion.div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-32 w-full max-w-6xl z-20">
          {[
            {
              title: "Buddy",
              desc: "A chilled friend who listens. Relatable and perfect for everyday venting.",
              icon: Heart,
              color: "text-emerald-300 border-emerald-400/40 bg-emerald-500/20 shadow-emerald-900/40"
            },
            {
              title: "Sage",
              desc: "Deep wisdom citing the Gita and Upanishads to find profound peace in chaos.",
              icon: Sprout,
              color: "text-orange-300 border-orange-400/40 bg-orange-500/20 shadow-orange-900/40"
            },
            {
              title: "Mother",
              desc: "Non-judgmental, unconditional care when you just need to feel safe.",
              icon: ShieldCheck,
              color: "text-rose-300 border-rose-400/40 bg-rose-500/20 shadow-rose-900/40"
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              transition={{ duration: 0.8, delay: i * 0.2 }}
              className={`group p-8 md:p-10 rounded-[2.5rem] bg-white/[0.05] border backdrop-blur-xl hover:bg-white/[0.08] transition-all duration-500 shadow-2xl hover:-translate-y-2 ${feature.color}`}
            >
              <div className="w-16 h-16 rounded-[1.5rem] flex items-center justify-center mb-6 border border-white/10 bg-white/10 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <feature.icon className="w-8 h-8 drop-shadow-md text-white" />
              </div>
              <h3 className="text-3xl font-serif font-bold text-white mb-4 drop-shadow-md tracking-wide">{feature.title}</h3>
              <p className="text-white/80 text-lg font-light leading-relaxed group-hover:text-white transition-colors">{feature.desc}</p>
            </motion.div>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-20 w-full border-t border-white/10 bg-[#06040a]/80 backdrop-blur-2xl">
        <div className="max-w-[1400px] mx-auto px-6 py-16 flex flex-col md:flex-row items-center justify-between gap-10">
          <div className="flex flex-col items-center md:items-start space-y-3 text-center md:text-left">
            <div className="flex items-center gap-2 mb-2">
              <Feather className="w-6 h-6 text-purple-400" />
              <span className="text-3xl font-serif font-bold text-white tracking-widest">InnerHug</span>
            </div>
            <p className="text-[15px] text-purple-200/60 font-light tracking-wide max-w-sm">Your safe space, anytime. A warm hug for your mind when you need it most.</p>
          </div>
          
          <div className="flex flex-col items-center justify-center space-y-6">
            <a 
              href="mailto:support@innerhug.in" 
              className="flex items-center gap-3 text-purple-100 hover:text-white transition-all duration-300 border border-purple-400/40 px-6 py-3 rounded-full bg-purple-500/20 hover:bg-purple-500/30 shadow-lg"
            >
              <Mail className="w-4 h-4" />
              <span className="text-[15px] font-bold tracking-wide">support@innerhug.in</span>
            </a>
            
            <div className="flex items-center gap-4">
              <motion.a whileHover={{ scale: 1.1, translateY: -2 }} href="#" className="p-3 bg-white/10 rounded-full hover:bg-purple-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-purple-400/60 shadow-md">
                <Instagram className="w-5 h-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.1, translateY: -2 }} href="#" className="p-3 bg-white/10 rounded-full hover:bg-blue-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-blue-400/60 shadow-md">
                <Facebook className="w-5 h-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.1, translateY: -2 }} href="#" className="p-3 bg-white/10 rounded-full hover:bg-sky-500/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-sky-400/60 shadow-md">
                <Twitter className="w-5 h-5" />
              </motion.a>
              <motion.a whileHover={{ scale: 1.1, translateY: -2 }} href="#" className="p-3 bg-white/10 rounded-full hover:bg-blue-600/40 text-purple-100 hover:text-white transition-all border border-white/10 hover:border-blue-500/60 shadow-md">
                <Linkedin className="w-5 h-5" />
              </motion.a>
            </div>
          </div>
          
          <div className="text-[15px] text-purple-200/50 text-center md:text-right font-light tracking-wide">
            © {new Date().getFullYear()} InnerHug. <br className="hidden md:block"/> All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
}

