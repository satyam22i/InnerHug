'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Loader2, Heart, Frown, Meh, Smile, Target } from 'lucide-react';

export default function OnboardingModal({ onClose, userName }: { onClose: () => void, userName: string }) {
  const [step, setStep] = useState(1);
  const [moodLevel, setMoodLevel] = useState<number | null>(null);
  const [goals, setGoals] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!moodLevel) return;
    setLoading(true);

    try {
      const res = await fetch('/api/mood', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ moodLevel, notes: goals }),
      });

      if (res.ok) {
        onClose();
      } else {
        console.error('Failed to submit mood');
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 20 }}
        className="w-full max-w-lg bg-[#110e1b] border border-purple-500/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden"
      >
        {/* Glow Effects */}
        <div className="absolute top-[-50px] right-[-50px] w-[150px] h-[150px] bg-purple-600/20 rounded-full blur-[60px] pointer-events-none"></div>
        <div className="absolute bottom-[-50px] left-[-50px] w-[150px] h-[150px] bg-indigo-600/20 rounded-full blur-[60px] pointer-events-none"></div>

        <div className="relative z-10">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              <h2 className="text-2xl font-bold text-white mb-2">Welcome, {userName}! 👋</h2>
              <p className="text-purple-200 mb-8">Before we begin, how are you feeling today?</p>
              
              <div className="grid grid-cols-5 gap-3 mb-8">
                {[
                  { level: 2, icon: Frown, label: 'Awful', color: 'text-red-400' },
                  { level: 4, icon: Meh, label: 'Bad', color: 'text-orange-400' },
                  { level: 6, icon: Target, label: 'Okay', color: 'text-yellow-400' },
                  { level: 8, icon: Smile, label: 'Good', color: 'text-green-400' },
                  { level: 10, icon: Heart, label: 'Great', color: 'text-emerald-400' },
                ].map((mood) => (
                  <button
                    key={mood.level}
                    onClick={() => setMoodLevel(mood.level)}
                    className={`flex flex-col items-center p-3 rounded-xl border transition-all ${
                      moodLevel === mood.level 
                        ? 'bg-purple-600/30 border-purple-400 ' + mood.color
                        : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10 hover:border-purple-500/50'
                    }`}
                  >
                    <mood.icon className="w-8 h-8 mb-2" />
                    <span className="text-xs font-medium">{mood.label}</span>
                  </button>
                ))}
              </div>

              <button
                disabled={!moodLevel}
                onClick={() => setStep(2)}
                className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl transition-colors"
              >
                Continue
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <h2 className="text-2xl font-bold text-white mb-2">What's on your mind?</h2>
              <p className="text-purple-200 mb-6">Let us know if there's anything specific you'd like to talk about today.</p>
              
              <textarea
                value={goals}
                onChange={(e) => setGoals(e.target.value)}
                placeholder="I'm feeling a bit anxious about work..."
                className="w-full h-32 bg-white/5 border border-purple-500/30 rounded-xl p-4 text-white placeholder-purple-300/40 focus:outline-none focus:border-purple-400 resize-none mb-6"
              />

              <div className="flex gap-4">
                <button
                  onClick={() => setStep(1)}
                  className="w-1/3 bg-white/5 hover:bg-white/10 text-white font-medium py-3 rounded-xl transition-colors"
                >
                  Back
                </button>
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-2/3 bg-purple-600 hover:bg-purple-500 text-white font-semibold py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-5 h-5 animate-spin" />}
                  Start Chatting
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
