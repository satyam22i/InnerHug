'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, Heart } from 'lucide-react';
import Link from 'next/link';

export default function FreeTrialAdvisoryModal() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // Check if we already showed it today
    const lastShown = localStorage.getItem('free_trial_popup_last_shown');
    const today = new Date().toDateString();

    if (lastShown !== today) {
      // 2 second delay before showing
      const timer = setTimeout(async () => {
        try {
          const res = await fetch('/api/user/profile');
          if (!res.ok) return;
          const data = await res.json();
          // Show only for FREE users who never started a trial
          if (data && data.plan === 'FREE' && !data.freeTrialPlan) {
            setIsVisible(true);
            localStorage.setItem('free_trial_popup_last_shown', today);
          }
        } catch (e) {
          console.error('Failed to check user plan for modal', e);
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, []);

  return (
    <AnimatePresence>
      {isVisible && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="w-full max-w-md bg-[#110e1b] border border-purple-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden"
          >
            {/* Glow Effects */}
            <div className="absolute top-[-50px] right-[-50px] w-[200px] h-[200px] bg-purple-600/30 rounded-full blur-[80px] pointer-events-none"></div>

            <button
              onClick={() => setIsVisible(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors z-20"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative z-10 text-center flex flex-col items-center">
              <div className="w-40 h-14 mb-6 relative hover:scale-105 transition-transform duration-300">
                <img src="/logo.png" alt="InnerHug Logo" className="w-full h-full object-contain filter drop-shadow-[0_0_15px_rgba(168,85,247,0.5)]" />
              </div>

              <h2 className="text-2xl font-serif font-bold text-white mb-3 tracking-wide">
                Prioritize Your Peace
              </h2>

              <p className="text-purple-200/80 mb-8 leading-relaxed text-sm">
                Emotional wellness shouldn't wait. Experience profound guidance from <strong>Sage</strong> and unconditional support from <strong>Mother</strong>. Try our Premium experience completely free for 7 days.
              </p>

              <Link
                href="/pricing"
                onClick={() => setIsVisible(false)}
                className="w-full py-4 rounded-xl bg-white text-[#110e1b] font-bold text-lg flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors shadow-[0_0_20px_rgba(255,255,255,0.3)] mb-4"
              >
                <Sparkles className="w-5 h-5" />
                Start 7-Day Free Trial
              </Link>

              <button
                onClick={() => setIsVisible(false)}
                className="text-sm text-gray-400 hover:text-white transition-colors"
              >
                Maybe later
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
