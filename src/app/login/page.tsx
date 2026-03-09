'use client';

import { useState, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AuthForm from '@/components/AuthForm';
import { Feather, Loader2 } from 'lucide-react';
import GlobalHeader from '@/components/GlobalHeader';

export default function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);

  return (
    <div className="min-h-screen bg-[#0a0710] flex flex-col relative overflow-hidden">
      {/* Background Hero Image - brighter as requested */}
      <div 
        className="absolute inset-0 z-0 opacity-40 bg-cover bg-center pointer-events-none" 
        style={{ backgroundImage: 'url(/hero-bg.png)' }}
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />
      
      {/* Header showing everywhere */}
      <GlobalHeader />

      <div className="flex-1 flex items-center justify-center p-4 z-10">
        <div className="w-full max-w-5xl h-auto md:h-[650px] bg-black/40 backdrop-blur-2xl rounded-[2.5rem] border border-white/20 shadow-[0_0_80px_rgba(168,85,247,0.15)] overflow-hidden flex flex-col md:flex-row relative">
          
          {/* Mobile View Toggle Buttons */}
          <div className="md:hidden flex w-full border-b border-white/10 bg-black/40">
            <button 
              className={`flex-1 py-4 font-serif text-lg font-bold transition-colors ${!isLogin ? 'bg-purple-600/30 text-white border-b-2 border-purple-400' : 'text-gray-400 hover:bg-white/5'}`}
              onClick={() => setIsLogin(false)}
            >
              Sign Up
            </button>
            <button 
              className={`flex-1 py-4 font-serif text-lg font-bold transition-colors ${isLogin ? 'bg-purple-600/30 text-white border-b-2 border-purple-400' : 'text-gray-400 hover:bg-white/5'}`}
              onClick={() => setIsLogin(true)}
            >
              Sign In
            </button>
          </div>

          {/* Form Areas - stacked on mobile, cross-faded side-by-side on desktop */}
          <div className="relative w-full h-[500px] md:h-full flex overflow-hidden">
            
            {/* Sign In Form (Static position left inside relative container on desktop) */}
            <div className={`absolute md:static top-0 left-0 w-full md:w-1/2 h-full flex items-center justify-center p-8 md:p-12 transition-all duration-500 ease-in-out ${isLogin ? 'opacity-100 z-10 translate-x-0' : 'opacity-0 -translate-x-full md:translate-x-0 md:opacity-100 z-0 pointer-events-none md:pointer-events-auto'}`}>
              <div className="w-full max-w-sm">
                <div className="text-center mb-10">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-600/20 border border-purple-500/30 flex items-center justify-center text-white mb-4 shadow-[0_0_20px_rgba(168,85,247,0.2)]">
                    <Feather className="w-7 h-7 text-purple-200" />
                  </div>
                  <h2 className="text-3xl font-serif font-bold text-white mb-2">Welcome Back</h2>
                  <p className="text-purple-200/80 font-light">Sign in to your safe space</p>
                </div>
                <Suspense fallback={<div className="h-64 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-purple-400" /></div>}>
                  <AuthForm />
                </Suspense>
              </div>
            </div>

            {/* Sign Up Form (Static position right inside relative container on desktop) */}
            <div className={`absolute md:static top-0 left-0 w-full md:w-1/2 h-full flex items-center justify-center p-8 md:p-12 transition-all duration-500 ease-in-out ${!isLogin ? 'opacity-100 z-10 translate-x-0' : 'opacity-0 translate-x-full md:translate-x-0 md:opacity-100 z-0 pointer-events-none md:pointer-events-auto'}`}>
              <div className="w-full max-w-sm">
                <div className="text-center mb-10">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-br from-pink-500/20 to-rose-600/20 border border-pink-500/30 flex items-center justify-center text-white mb-4 shadow-[0_0_20px_rgba(244,114,182,0.2)]">
                    <Feather className="w-7 h-7 text-pink-200" />
                  </div>
                  <h2 className="text-3xl font-serif font-bold text-white mb-2">Create Account</h2>
                  <p className="text-pink-200/80 font-light">Begin your peaceful journey</p>
                </div>
                <Suspense fallback={<div className="h-64 flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-purple-400" /></div>}>
                  <AuthForm />
                </Suspense>
              </div>
            </div>

            {/* Desktop Sliding Overlay - Only visible on md+ */}
            <motion.div 
              initial={false}
              animate={{ x: isLogin ? '100%' : '0%' }}
              transition={{ type: 'spring', stiffness: 400, damping: 40, mass: 1 }}
              className="absolute top-0 left-0 w-1/2 h-full bg-gradient-to-br from-purple-600 to-indigo-600 z-30 flex-col items-center justify-center p-12 text-center text-white hidden md:flex shadow-[0_0_80px_rgba(0,0,0,0.8)] border border-white/20 origin-center"
            >
              {/* Overlay graphic/texture */}
              <div className="absolute inset-0 opacity-30 mix-blend-overlay bg-cover bg-center pointer-events-none" style={{ backgroundImage: 'url(/hero-bg.png)' }} />
              
              <AnimatePresence mode="wait">
                <motion.div 
                  key={isLogin ? 'signin' : 'signup'}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.3 }}
                  className="relative z-10 flex flex-col items-center"
                >
                  <Feather className="w-20 h-20 mb-6 text-white/90 drop-shadow-xl" />
                  <h2 className="text-5xl font-serif font-bold mb-6 drop-shadow-md">
                    {isLogin ? "New Here?" : "Hello Again!"}
                  </h2>
                  <p className="text-purple-100 mb-10 text-lg leading-relaxed max-w-[280px] font-light drop-shadow-sm">
                    {isLogin 
                      ? "Create an account to discover a peaceful space and talk to empathetic companions." 
                      : "To keep connected with your companions, please log in with your details."}
                  </p>
                  <button 
                    onClick={() => setIsLogin(!isLogin)}
                    className="border-2 border-white/80 bg-white/10 backdrop-blur-md rounded-full px-12 py-3.5 font-bold hover:bg-white hover:text-indigo-600 transition-all shadow-xl hover:shadow-white/30 text-lg"
                  >
                    {isLogin ? "Sign Up" : "Sign In"}
                  </button>
                </motion.div>
              </AnimatePresence>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  );
}
