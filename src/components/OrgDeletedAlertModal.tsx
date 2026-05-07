'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { Building, ArrowRight } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function OrgDeletedAlertModal({ isOpen, onClose }: { isOpen: boolean, onClose: () => void }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const handleDismiss = async (redirectUrl?: string) => {
    setSubmitting(true);
    try {
      await fetch('/api/user/dismiss-org-alert', { method: 'POST' });
    } catch (e) {
      console.error('Failed to dismiss alert', e);
    }
    
    onClose();
    if (redirectUrl) {
      router.push(redirectUrl);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/60 backdrop-blur-md"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-[#130f1e] border border-white/10 rounded-3xl p-8 overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-red-500 to-orange-500" />
            
            <div className="mx-auto w-16 h-16 bg-red-500/10 text-red-400 rounded-2xl flex items-center justify-center mb-6 border border-red-500/20">
              <Building className="w-8 h-8" />
            </div>
            
            <h2 className="text-2xl font-serif font-bold text-white mb-3 text-center">
              Organization Partnership Ended
            </h2>
            <p className="text-purple-200/80 text-center mb-8 font-light leading-relaxed">
              Your organization is no longer partnered with InnerHug. Your account has been transitioned to the Free Plan, but you can still use us for free or choose a premium plan.
            </p>
            
            <div className="flex flex-col gap-3">
              <button
                disabled={submitting}
                onClick={() => handleDismiss('/pricing')}
                className="w-full py-3.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(147,51,234,0.3)] hover:shadow-[0_0_30px_rgba(147,51,234,0.5)]"
              >
                View Plans <ArrowRight className="w-4 h-4" />
              </button>
              
              <button
                disabled={submitting}
                onClick={() => handleDismiss()}
                className="w-full py-3 px-4 bg-white/5 hover:bg-white/10 text-white font-semibold rounded-xl transition-colors border border-white/10"
              >
                Continue for Free
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
