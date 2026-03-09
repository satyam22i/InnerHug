'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { Feather } from 'lucide-react';

export default function GlobalHeader() {
  return (
    <nav className="relative z-50 w-full px-6 md:px-12 py-6 max-w-[1400px] mx-auto flex items-center justify-between">
      <Link href="/">
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-3 group cursor-pointer"
        >
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-400/20 to-indigo-500/20 border border-purple-500/20 flex items-center justify-center font-bold text-white shadow-lg shadow-purple-500/10 group-hover:scale-110 transition-transform duration-500 backdrop-blur-sm">
            <Feather className="w-6 h-6 text-purple-300 drop-shadow-md" />
          </div>
          <span className="text-2xl font-serif font-bold text-white tracking-wide transition-colors group-hover:text-purple-300 drop-shadow-md">InnerHug</span>
        </motion.div>
      </Link>
      
      <motion.div 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.1 }}
        className="flex items-center gap-6"
      >
        <Link href="/login" className="text-purple-100 hover:text-white font-medium transition-colors hidden sm:block tracking-wide">
          Sign In
        </Link>
        <Link href="/login" className="px-6 py-3 rounded-full bg-white/10 hover:bg-white text-white hover:text-[#0a0710] border border-white/20 hover:border-white font-bold transition-all duration-300 shadow-xl shadow-black/20 backdrop-blur-md">
          Get Started
        </Link>
      </motion.div>
    </nav>
  );
}
