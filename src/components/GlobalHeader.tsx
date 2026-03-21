'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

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
          <img src="/logo.png" alt="InnerHug Logo" className="h-9 md:h-10 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-500" />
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
