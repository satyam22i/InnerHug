'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Calendar, Activity, Zap, Sparkles, Heart, Ghost, Gift, Send } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import OnboardingModal from '@/components/OnboardingModal';
import ProfileHeader from '@/components/ProfileHeader';
import FreeTrialAdvisoryModal from '@/components/FreeTrialAdvisoryModal';
import OrgDeletedAlertModal from '@/components/OrgDeletedAlertModal';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [moods, setMoods] = useState<any[]>([]);
  const [userPlan, setUserPlan] = useState<string>('FREE');
  const [userName, setUserName] = useState<string>('Friend');
  const [dailyTimeUsed, setDailyTimeUsed] = useState<number>(0);
  const [dailyMessages, setDailyMessages] = useState<number>(0);
  const [freeTrialPlan, setFreeTrialPlan] = useState<string | null>(null);
  const [freeTrialEndsAt, setFreeTrialEndsAt] = useState<string | null>(null);
  const [userOrg, setUserOrg] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showOrgAlert, setShowOrgAlert] = useState(false);
  const [sanctuaryInput, setSanctuaryInput] = useState('');
  const router = useRouter();

  useEffect(() => {
    // Clear legacy MongoDB object from localStorage if present
    try {
      const staleUser = localStorage.getItem('user');
      if (staleUser) {
        const parsed = JSON.parse(staleUser);
        if (parsed && parsed._id && parsed._id.length === 24) {
          localStorage.removeItem('user');
        }
      }
    } catch (e) {}

    Promise.all([
      fetch('/api/user/profile', { credentials: 'include' }).then(async (r) => {
        if (!r.ok) {
          if (r.status === 401) {
            window.location.href = '/login';
            return null;
          }
          throw new Error('Failed to fetch profile');
        }
        return r.json();
      }),
      fetch('/api/mood', { credentials: 'include' }).then(r => r.ok ? r.json() : null)
    ])
      .then(([userData, moodData]) => {
        if (userData) {
          if (userData.name) {
            setUserName(userData.name);
          } else if (userData.email) {
            setUserName(String(userData.email).split('@')[0]);
          }
          if (userData.plan) setUserPlan(userData.plan);
          if (userData.dailyTimeUsedMinutes !== undefined) setDailyTimeUsed(userData.dailyTimeUsedMinutes);
          if (userData.dailyMessagesCount !== undefined) setDailyMessages(userData.dailyMessagesCount);
          if (userData.freeTrialPlan) setFreeTrialPlan(userData.freeTrialPlan);
          if (userData.freeTrialEndsAt) setFreeTrialEndsAt(userData.freeTrialEndsAt);
          if (userData.organization) setUserOrg(userData.organization);
          if (userData.orgDeletedAlert) setShowOrgAlert(true);
        }
        if (moodData && moodData.moodEntries) {
          setMoods(moodData.moodEntries);
          if (moodData.moodEntries.length === 0) {
            setShowOnboarding(true);
          } else {
            const last = new Date(moodData.moodEntries[0].createdAt);
            const today = new Date();
            if (last.toDateString() !== today.toDateString()) setShowOnboarding(true);
          }
        }
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0710] text-[#f3f4f6] font-sans selection:bg-purple-500/30 overflow-x-hidden">

      {/* Ambient Background */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <motion.div animate={{ scale: [1, 1.05, 1], opacity: [0.15, 0.25, 0.15] }} transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-purple-600/20 blur-[150px]" />
        <motion.div animate={{ scale: [1, 1.02, 1], opacity: [0.1, 0.2, 0.1] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
          className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-600/20 blur-[150px]" />
      </div>

      {/* Header */}
      <header className="relative z-50 border-b border-white/5 bg-white/[0.01] backdrop-blur-3xl shadow-sm">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            {userOrg ? (
              <div className="flex items-center gap-3">
                {userOrg.logoUrl ? (
                  <img src={userOrg.logoUrl} alt={userOrg.name} className="h-8 md:h-10 w-auto max-w-[120px] object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-500 bg-white p-1.5 rounded-lg" />
                ) : (
                  <span className="text-xl font-bold text-white tracking-tight">{userOrg.name}</span>
                )}
                <div className="flex flex-col justify-center border-l border-white/10 pl-3">
                  <span className="text-[8px] md:text-[9px] uppercase tracking-widest text-gray-400 font-bold leading-tight">Partnered with</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <img src="/icon.png" alt="InnerHug" className="h-3 md:h-4 w-auto object-contain opacity-90" />
                    <span className="text-xs font-bold text-white">InnerHug</span>
                  </div>
                </div>
              </div>
            ) : (
              <img src="/logo.png" alt="InnerHug Logo" className="h-8 md:h-10 w-auto object-contain drop-shadow-md group-hover:scale-105 transition-transform duration-500" />
            )}
            {!loading && userPlan === 'PRO' && (
              <span style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                fontStyle: 'italic',
                background: 'linear-gradient(135deg, #f5c842 0%, #e8a800 40%, #ffd966 70%, #c8861a 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textTransform: 'uppercase',
                filter: 'drop-shadow(0 0 6px rgba(245,200,66,0.55))',
                userSelect: 'none',
              }}>Premium</span>
            )}
            {!loading && userPlan === 'CORE' && (
              <span style={{
                fontSize: '10px',
                fontWeight: 700,
                letterSpacing: '0.08em',
                fontStyle: 'italic',
                background: 'linear-gradient(135deg, #d4d4d4 0%, #a0a0a0 40%, #e8e8e8 70%, #909090 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                textTransform: 'uppercase',
                filter: 'drop-shadow(0 0 5px rgba(200,200,200,0.45))',
                userSelect: 'none',
              }}>Premium</span>
            )}
          </Link>
          <nav className="flex items-center gap-8">
            {!loading && userPlan !== 'PRO' && (
              <Link href="/pricing" className="text-sm font-medium text-purple-200/80 hover:text-white transition-colors relative after:absolute after:bottom-[-4px] after:left-0 after:w-0 after:h-px after:bg-white after:transition-all hover:after:w-full">
                Upgrade
              </Link>
            )}
            <ProfileHeader />
          </nav>
        </div>
      </header>

      {/* Main */}
      <main className="relative z-10 max-w-7xl mx-auto px-6 lg:px-8 py-12 md:py-20">
        {loading ? (
          <div className="animate-pulse flex flex-col gap-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
              <div>
                <div className="h-12 w-64 bg-white/5 rounded-lg mb-4"></div>
                <div className="h-6 w-48 bg-white/5 rounded-lg"></div>
              </div>
              <div className="flex gap-4">
                <div className="h-14 w-48 bg-white/5 rounded-2xl"></div>
                <div className="h-14 w-48 bg-white/5 rounded-2xl"></div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">
              <div className="h-56 bg-white/5 rounded-[2rem]"></div>
              <div className="h-56 bg-white/5 rounded-[2rem] md:col-span-2"></div>
            </div>
            <div className="h-10 w-48 bg-white/5 rounded-lg mb-6"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-80 bg-white/5 rounded-[2rem]"></div>
              <div className="h-80 bg-white/5 rounded-[2rem]"></div>
              <div className="h-80 bg-white/5 rounded-[2rem]"></div>
            </div>
          </div>
        ) : (
          <>
            {/* Welcome */}
            <div className="mb-10">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3 text-white">Welcome {userName}.</h1>
                <p className="text-purple-200/80 text-lg md:text-xl font-light tracking-wide">Where would you like to go today?</p>
              </motion.div>
            </div>

            {/* Hub Destinations - CLEARLY SEPARATED */}
            <div className="flex flex-col lg:flex-row gap-5 sm:gap-6 mb-12 sm:mb-16">
              {/* AI Chat Card — Interactive */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="flex-1">
                <div className="block h-full p-6 sm:p-8 md:p-10 rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-purple-900/40 via-purple-600/10 to-[#0a0710] border border-purple-500/20 hover:border-purple-400/50 transition-all duration-500 group shadow-lg hover:shadow-[0_0_50px_rgba(147,51,234,0.2)] relative overflow-hidden">
                  
                  {/* Decorative Background */}
                  <div className="absolute top-0 right-0 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_top_right,rgba(147,51,234,0.15),transparent_50%)] pointer-events-none transition-opacity duration-700 opacity-50 group-hover:opacity-100" />
                  <div className="absolute -top-24 -right-24 w-64 h-64 bg-purple-500/10 blur-[60px] rounded-full group-hover:bg-purple-500/20 transition-colors duration-700 pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-5 sm:mb-6">
                      <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-purple-500/10 text-purple-300 text-[10px] sm:text-xs font-bold uppercase tracking-widest border border-purple-500/20 backdrop-blur-md">
                        <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-purple-400 animate-pulse shadow-[0_0_8px_rgba(192,132,252,0.8)]" /> PRIVATE AI CHAT
                      </div>
                      <div className="p-3 sm:p-4 rounded-2xl bg-purple-500/10 border border-purple-500/20 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500 shadow-inner">
                        <MessageSquare className="w-6 h-6 sm:w-8 sm:h-8 text-purple-400" />
                      </div>
                    </div>
                    
                    <h2 className="text-2xl sm:text-3xl font-serif font-bold text-white mb-2 drop-shadow-sm">
                      Hey {userName}! 👋
                    </h2>
                    <p className="text-purple-200/70 text-sm sm:text-base font-light leading-relaxed mb-5 max-w-md">
                      How are you feeling today? Want to share something?
                    </p>
                    
                    {/* Quick-send input */}
                    <div className="mt-auto flex items-center gap-2">
                      <input
                        type="text"
                        value={sanctuaryInput}
                        onChange={(e) => setSanctuaryInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            if (sanctuaryInput.trim()) {
                              router.push(`/chat?persona=BUDDY&msg=${encodeURIComponent(sanctuaryInput.trim())}`);
                            } else {
                              router.push('/chat?persona=BUDDY');
                            }
                          }
                        }}
                        placeholder="What's on your mind..."
                        className="flex-1 bg-white/[0.06] border border-purple-500/25 focus:border-purple-400/60 rounded-xl px-4 py-3 text-white placeholder-purple-300/30 focus:outline-none text-sm font-light transition-all backdrop-blur-sm"
                        onClick={(e) => e.stopPropagation()}
                      />
                      <button
                        onClick={() => {
                          if (sanctuaryInput.trim()) {
                            router.push(`/chat?persona=BUDDY&msg=${encodeURIComponent(sanctuaryInput.trim())}`);
                          } else {
                            router.push('/chat?persona=BUDDY');
                          }
                        }}
                        className="flex-shrink-0 p-3 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl shadow-[0_0_15px_rgba(168,85,247,0.3)] hover:shadow-[0_0_25px_rgba(168,85,247,0.5)] transition-all"
                        title="Enter Sanctuary"
                      >
                        <Send className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Community Card */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="flex-1">
                <Link href="/community" className="block h-full p-6 sm:p-8 md:p-10 rounded-[2rem] sm:rounded-[2.5rem] bg-gradient-to-br from-white/[0.05] via-white/[0.01] to-[#0a0710] border border-white/5 hover:border-white/20 hover:bg-white/[0.03] transition-all duration-500 group shadow-lg relative overflow-hidden active:scale-[0.98]">
                  
                  {/* Decorative Background */}
                  <div className="absolute bottom-0 right-0 w-[150%] h-[150%] bg-[radial-gradient(ellipse_at_bottom_right,rgba(255,255,255,0.05),transparent_50%)] pointer-events-none transition-opacity duration-700 opacity-50 group-hover:opacity-100" />
                  <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-white/5 blur-[60px] rounded-full group-hover:bg-white/10 transition-colors duration-700 pointer-events-none" />
                  
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="flex justify-between items-start mb-6 sm:mb-8">
                      <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/5 text-gray-400 text-[10px] sm:text-xs font-bold uppercase tracking-widest border border-white/10 backdrop-blur-md">
                        PUBLIC SOCIAL FEED
                      </div>
                      <div className="p-3 sm:p-4 rounded-2xl bg-white/5 border border-white/10 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500 shadow-inner">
                        <Ghost className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400 group-hover:text-white transition-colors" />
                      </div>
                    </div>
                    
                    <h2 className="text-3xl sm:text-4xl font-serif font-bold text-gray-300 mb-3 sm:mb-4 group-hover:text-white transition-colors">Community Whispers</h2>
                    <p className="text-gray-500 text-base sm:text-lg font-light leading-relaxed mb-6 sm:mb-8 max-w-md group-hover:text-gray-400 transition-colors">
                      Share thoughts anonymously with <span className="font-semibold text-gray-300 group-hover:text-white transition-colors">real people</span>. This is a public social space, not an AI chat.
                    </p>
                    
                    <div className="mt-auto pt-2">
                      <span className="flex items-center justify-center sm:inline-flex sm:justify-start gap-3 px-6 sm:px-8 py-3.5 sm:py-4 w-full sm:w-auto rounded-xl sm:rounded-2xl bg-white/5 text-gray-300 font-bold text-base sm:text-lg border border-white/10 group-hover:bg-white/10 group-hover:text-white group-hover:border-white/20 transition-all transform group-hover:-translate-y-1">
                        View Community <Ghost className="w-5 h-5" />
                      </span>
                    </div>
                  </div>
                </Link>
              </motion.div>
            </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">

          {/* Plan card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white/[0.03] border border-white/[0.05] rounded-[2rem] p-8 backdrop-blur-xl shadow-lg hover:bg-white/[0.04] transition-colors h-full flex flex-col relative overflow-hidden group">
            
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-purple-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-purple-500/10 transition-colors duration-700" />

            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <Activity className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-purple-200/60 uppercase tracking-widest">Plan</p>
                <h3 className="text-2xl font-serif font-bold text-white/90 tracking-wide mt-0.5 whitespace-nowrap overflow-hidden text-ellipsis">
                  {userPlan === 'PRO' ? 'Pro' : userPlan === 'CORE' ? 'Core' : 'Starter'}{' '}
                  <span className="text-sm font-sans font-normal text-purple-300">({userPlan === 'PRO' ? 'Premium' : userPlan === 'CORE' ? 'Standard' : 'Free'})</span>
                </h3>
              </div>
            </div>

            {/* Centered Content Area */}
            <div className="flex-1 flex flex-col items-center justify-center py-2 relative z-10 w-full mt-4">
              {userPlan !== 'FREE' ? (
                <>
                  {/* Active Trial Status */}
                  {freeTrialPlan && freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date() ? (
                    <div className="flex flex-col items-center justify-center w-full">
                      <div className="relative w-40 h-40 flex items-center justify-center group/ring mb-4">
                        <div className="absolute inset-0 bg-emerald-500/10 rounded-full blur-xl group-hover/ring:bg-emerald-500/20 transition-all duration-700"></div>
                        <svg className="w-full h-full transform -rotate-90 relative z-10 drop-shadow-[0_0_10px_rgba(16,185,129,0.3)]" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="44" className="stroke-white/10" strokeWidth="6" fill="none" />
                          <circle cx="50" cy="50" r="44" className="stroke-emerald-400" strokeWidth="6" fill="none" 
                            strokeDasharray="276.4" 
                            strokeDashoffset={276.4 - (276.4 * Math.max(0, Math.min(100, (1 - (new Date(freeTrialEndsAt).getTime() - Date.now()) / (7 * 24 * 60 * 60 * 1000)) * 100)) / 100)} 
                            strokeLinecap="round" />
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                          <Gift className="w-7 h-7 text-emerald-400 mb-1 animate-pulse" />
                          <span className="text-2xl font-bold text-white shadow-sm">
                            {Math.max(0, Math.ceil((new Date(freeTrialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))}d
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-emerald-200/60 font-medium tracking-widest uppercase text-center">
                        Free Trial Active<br />ends {new Date(freeTrialEndsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                      </p>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center w-full">
                       <div className="relative w-44 h-44 flex items-center justify-center group/ring mb-4">
                          <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-2xl group-hover/ring:bg-purple-500/20 transition-all duration-700"></div>
                          {/* Outer decorative ring */}
                          <div className="absolute inset-2 border border-purple-500/20 rounded-full border-dashed animate-[spin_60s_linear_infinite]" />
                          <svg className="w-full h-full transform -rotate-90 relative z-10" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="42" className="stroke-white/5" strokeWidth="8" fill="none" />
                            <circle cx="50" cy="50" r="42" className="stroke-[url(#purple-gradient)] drop-shadow-[0_0_12px_rgba(168,85,247,0.6)]" strokeWidth="8" fill="none" 
                              strokeDasharray="263.8" 
                              strokeDashoffset={userPlan === 'PRO' ? 0 : 263.8 - (263.8 * Math.min((dailyTimeUsed / 180) * 100, 100) / 100)} 
                              strokeLinecap="round" />
                            <defs>
                              <linearGradient id="purple-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#a855f7" />
                                <stop offset="100%" stopColor="#6366f1" />
                              </linearGradient>
                            </defs>
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center z-20">
                            {userPlan === 'PRO' ? (
                              <div className="flex flex-col items-center text-purple-200 drop-shadow-md">
                                <span className="text-6xl font-light mb-1 mt-2">∞</span>
                                <span className="text-[10px] uppercase font-bold tracking-widest text-purple-300">Unlimited</span>
                              </div>
                            ) : (
                              <div className="flex flex-col items-center">
                                <span className="text-3xl font-bold text-white drop-shadow-sm">{dailyTimeUsed}</span>
                                <div className="h-[1px] w-8 bg-white/20 my-1"></div>
                                <span className="text-[11px] font-medium text-purple-200/60 uppercase tracking-widest">180 mins</span>
                              </div>
                            )}
                          </div>
                       </div>
                       {userPlan === 'PRO' ? (
                         <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/20">
                            <Zap className="w-3.5 h-3.5 text-purple-400" />
                            <span className="text-[11px] font-bold text-purple-300 tracking-widest uppercase">Premium Active</span>
                         </div>
                       ) : (
                         <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
                            <Activity className="w-3.5 h-3.5 text-purple-300/60" />
                            <span className="text-[11px] font-bold text-purple-200/60 tracking-widest uppercase">Usage Limit</span>
                         </div>
                       )}
                    </div>
                  )}
                </>
              ) : freeTrialPlan && freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date() ? (
                /* Cancelled trial with days remaining */
                <div className="flex flex-col items-center justify-center w-full h-full text-center">
                  <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center mb-6 relative group">
                     <div className="absolute inset-0 border border-emerald-500/30 rounded-full group-hover:animate-ping opacity-30" />
                     <span className="text-3xl font-bold text-emerald-400">{Math.ceil((new Date(freeTrialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))}</span>
                  </div>
                  <p className="text-sm text-emerald-300 font-bold tracking-widest uppercase mb-1">Trial Paused</p>
                  <p className="text-xs text-emerald-200/60 font-medium tracking-wide mb-6">
                    Days remaining
                  </p>
                  <Link href="/pricing" className="px-6 py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-sm font-bold transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] hover:-translate-y-0.5">
                    Resume trial →
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center w-full h-full text-center mt-2">
                  <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mb-6 border border-white/10 shadow-inner group relative">
                     <div className="absolute inset-0 bg-purple-500/10 rounded-full blur-xl opacity-0 group-hover:opacity-100 transition-opacity" />
                     <Activity className="w-8 h-8 text-purple-300/60 relative z-10" />
                  </div>
                  <p className="text-sm text-purple-200 font-bold tracking-widest uppercase mb-2">Free Plan</p>
                  <p className="text-xs text-purple-200/50 max-w-[200px] leading-relaxed mb-6">
                    Chat length is limited. Upgrade to unlock unlimited access.
                  </p>
                  <Link href="/pricing" className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-sm font-bold transition-all border border-white/10 hover:border-white/30 shadow-lg hover:-translate-y-0.5">
                    Upgrade to Premium
                  </Link>
                </div>
              )}
            </div>
          </motion.div>

          {/* Mood History */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/[0.03] border border-white/[0.05] rounded-[2rem] p-8 backdrop-blur-xl shadow-lg md:col-span-2 hover:bg-white/[0.04] transition-colors relative overflow-hidden group">
            
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 blur-[80px] rounded-full pointer-events-none group-hover:bg-indigo-500/10 transition-colors duration-700" />

            <div className="flex items-center gap-4 mb-6 relative z-10">
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner group-hover:scale-110 transition-transform duration-500">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-purple-200/60 uppercase tracking-widest">Reflection History</p>
                <h3 className="text-2xl font-serif font-bold text-white/90 tracking-wide mt-0.5">Last 7 Days</h3>
              </div>
            </div>
            
            <div className="h-32 flex items-end justify-between gap-2 sm:gap-3 mt-16 px-2 relative z-10">
              {/* Subtle background lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-20 pb-6">
                <div className="border-b border-white/10 w-full h-0"></div>
                <div className="border-b border-white/10 w-full h-0"></div>
                <div className="border-b border-white/10 w-full h-0"></div>
              </div>

              {[...moods].reverse().map((mood, i) => {
                const heightPercentage = Math.max((mood.moodLevel / 10) * 100, 15);
                return (
                  <div key={i} className="flex-1 flex flex-col items-center gap-3 group/bar relative h-full justify-end z-10">
                    
                    {/* Vibe Indicator on hover */}
                    <div className="absolute -top-14 opacity-0 group-hover/bar:opacity-100 group-hover/bar:-translate-y-2 transition-all duration-500 pointer-events-none z-20 flex flex-col items-center">
                      <motion.div 
                        animate={{ y: [0, -4, 0] }} 
                        transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
                        className="px-3 py-1.5 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 flex items-center gap-2 shadow-[0_0_15px_rgba(255,255,255,0.1)]"
                      >
                        <span className="text-sm drop-shadow-md">
                          {mood.moodLevel >= 8 ? '✨' : mood.moodLevel >= 5 ? '☁️' : '🌧️'}
                        </span>
                        <span className={`text-[10px] uppercase font-extrabold tracking-widest ${mood.moodLevel >= 8 ? 'text-amber-200 drop-shadow-[0_0_5px_rgba(253,230,138,0.5)]' : mood.moodLevel >= 5 ? 'text-blue-200 drop-shadow-[0_0_5px_rgba(191,219,254,0.5)]' : 'text-indigo-200 drop-shadow-[0_0_5px_rgba(199,210,254,0.5)]'}`}>
                          {mood.moodLevel >= 8 ? 'Radiant' : mood.moodLevel >= 5 ? 'Balanced' : 'Reflective'}
                        </span>
                      </motion.div>
                    </div>

                    {/* Bar track background */}
                    <div className="w-full max-w-[48px] h-full bg-white/[0.02] rounded-t-xl absolute bottom-7 pointer-events-none"></div>

                    {/* Animated Bar */}
                    <motion.div 
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: `${heightPercentage}%`, opacity: 1 }}
                      transition={{ duration: 0.8, delay: 0.3 + (i * 0.1), type: 'spring', bounce: 0.4 }}
                      className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-indigo-900/50 via-purple-600/80 to-purple-400 border-t border-purple-300/50 transition-all duration-300 group-hover/bar:brightness-125 group-hover/bar:shadow-[0_0_20px_rgba(168,85,247,0.6)] cursor-pointer relative overflow-hidden"
                    >
                       {/* Flowing light animation inside bar */}
                       <motion.div
                         animate={{ y: ["150%", "-150%"], opacity: [0, 1, 0] }}
                         transition={{ repeat: Infinity, duration: 2.5 + (i * 0.2), ease: "linear" }}
                         className="absolute inset-0 bg-gradient-to-b from-transparent via-white/30 to-transparent blur-sm pointer-events-none"
                       />
                       {/* Inner glow on the top edge */}
                       <div className="absolute top-0 left-0 right-0 h-1 bg-white/40 rounded-t-xl blur-[1px]"></div>
                    </motion.div>
                    
                    <span className="text-[10px] sm:text-[11px] font-bold text-purple-300/50 uppercase tracking-widest group-hover/bar:text-purple-300 transition-colors mt-2">
                      {new Date(mood.createdAt).toLocaleDateString('en-US', { weekday: 'short' })}
                    </span>
                  </div>
                );
              })}
              
              {moods.length === 0 && (
                <div className="w-full h-full flex items-center justify-center absolute inset-0 z-20">
                  <motion.p 
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="text-sm text-purple-200/70 font-medium tracking-wide bg-white/5 px-6 py-3 rounded-2xl border border-white/10 backdrop-blur-md shadow-lg"
                  >
                    Your journey begins here. Check in today.
                  </motion.p>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        {/* Companions */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
          <h2 className="text-3xl font-serif font-bold mb-8 text-white/90">Your Companions</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            {/* Buddy */}
            <Link href="/chat?persona=BUDDY" className="block bg-gradient-to-br from-emerald-900/40 via-emerald-800/10 to-[#0a0710] border border-emerald-500/20 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group hover:border-emerald-400/50 hover:bg-emerald-900/30 transition-all duration-500 shadow-lg hover:shadow-[0_0_50px_rgba(16,185,129,0.25)] cursor-pointer min-h-[340px] flex flex-col justify-end transform hover:-translate-y-1">
              {/* Background ambient glow */}
              <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 blur-[80px] rounded-full group-hover:bg-emerald-500/20 transition-colors duration-700 pointer-events-none" />
              
              {/* Full Background Image */}
              <div className="absolute inset-0 z-0 opacity-30 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                <Image src="/Buddy.png" alt="Buddy" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
              </div>
              
              {/* Content overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/70 to-transparent z-0 pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/90 via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />
              
              <div className="relative z-10 w-[90%] md:w-[80%] mt-auto pt-16">
                <h3 className="text-4xl font-serif font-bold text-white mb-3 tracking-wide drop-shadow-md group-hover:text-emerald-50 transition-colors">Buddy</h3>
                <p className="text-emerald-100/70 text-base md:text-lg font-light leading-relaxed mb-8 group-hover:text-emerald-100/90 transition-colors">A chilled friend to talk to. Relatable, comforting, and always here to just listen.</p>
                <div>
                  <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold uppercase tracking-widest border border-emerald-500/30 backdrop-blur-md shadow-inner">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.8)]" /> Available
                  </span>
                </div>
              </div>
            </Link>

            {/* Sage */}
            {userPlan === 'FREE' ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group hover:border-orange-500/30 transition-all duration-500 shadow-lg hover:shadow-[0_0_40px_rgba(249,115,22,0.15)] min-h-[340px] flex flex-col justify-end">
                <div className="absolute inset-0 bg-[#0a0710]/80 backdrop-blur-[3px] z-30 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-[2.5rem]">
                  <Link href="/pricing" className="px-8 py-4 bg-gradient-to-r from-orange-500 to-amber-500 text-white text-sm font-bold rounded-2xl mb-3 hover:from-orange-400 hover:to-amber-400 transition-all shadow-[0_0_20px_rgba(249,115,22,0.4)] transform hover:-translate-y-1">Unlock Core Plan</Link>
                  <span className="text-xs text-orange-200/70 font-medium tracking-wide">Experience wisdom</span>
                </div>
                
                {/* Sage Image (locked) */}
                <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                  <Image src="/Sage.png" alt="Sage" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ filter: 'grayscale(1)', mixBlendMode: 'luminosity' }} />
                </div>
                
                {/* Content overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/70 to-transparent z-0 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/90 via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />

                <div className="relative z-10 w-[90%] md:w-[80%] mt-auto pt-16">
                  <h3 className="text-4xl font-serif font-bold text-gray-500 mb-3 tracking-wide drop-shadow-md">Sage</h3>
                  <p className="text-gray-600 text-base md:text-lg font-light leading-relaxed mb-8 line-clamp-3">Profound guidance drawing from the timeless wisdom of the Bhagavad Gita and ancient philosophies.</p>
                  <div>
                    <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 text-gray-500 text-xs font-bold uppercase tracking-widest border border-white/10 backdrop-blur-md shadow-inner">
                      Core Required
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/chat?persona=SAGE" className="block bg-gradient-to-br from-orange-900/40 via-orange-800/10 to-[#0a0710] border border-orange-500/20 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group hover:border-orange-400/50 hover:bg-orange-900/30 transition-all duration-500 shadow-lg hover:shadow-[0_0_50px_rgba(249,115,22,0.25)] cursor-pointer min-h-[340px] flex flex-col justify-end transform hover:-translate-y-1">
                {/* Background ambient glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 blur-[80px] rounded-full group-hover:bg-orange-500/20 transition-colors duration-700 pointer-events-none" />
                
                {/* Sage Image */}
                <div className="absolute inset-0 z-0 opacity-30 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                  <Image src="/Sage.png" alt="Sage" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
                </div>
                
                {/* Content overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/70 to-transparent z-0 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/90 via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />
                
                <div className="relative z-10 w-[90%] md:w-[80%] mt-auto pt-16">
                  <h3 className="text-4xl font-serif font-bold text-white mb-3 tracking-wide drop-shadow-md group-hover:text-orange-50 transition-colors">Sage</h3>
                  <p className="text-orange-100/70 text-base md:text-lg font-light leading-relaxed mb-8 line-clamp-3 group-hover:text-orange-100/90 transition-colors">Profound guidance drawing from the timeless wisdom of the Bhagavad Gita and ancient philosophies.</p>
                  <div>
                    <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-orange-500/20 text-orange-300 text-xs font-bold uppercase tracking-widest border border-orange-500/30 backdrop-blur-md shadow-inner">
                      <span className="w-2.5 h-2.5 rounded-full bg-orange-400 animate-pulse shadow-[0_0_10px_rgba(251,146,60,0.8)]" /> Available
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Mother */}
            {userPlan === 'FREE' ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group hover:border-rose-500/30 transition-all duration-500 shadow-lg hover:shadow-[0_0_40px_rgba(244,63,94,0.15)] min-h-[340px] flex flex-col justify-end">
                <div className="absolute inset-0 bg-[#0a0710]/80 backdrop-blur-[3px] z-30 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-[2.5rem]">
                  <Link href="/pricing" className="px-8 py-4 bg-gradient-to-r from-rose-500 to-pink-500 text-white text-sm font-bold rounded-2xl mb-3 hover:from-rose-400 hover:to-pink-400 transition-all shadow-[0_0_20px_rgba(244,63,94,0.4)] transform hover:-translate-y-1">Unlock Core Plan</Link>
                  <span className="text-xs text-rose-200/70 font-medium tracking-wide">Experience deep care</span>
                </div>

                {/* Mother Image (locked) */}
                <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-30 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                  <Image src="/Mother.png" alt="Mother" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ filter: 'grayscale(1)', mixBlendMode: 'luminosity' }} />
                </div>

                {/* Content overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/70 to-transparent z-0 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/90 via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />

                <div className="relative z-10 w-[90%] md:w-[80%] mt-auto pt-16">
                  <h3 className="text-4xl font-serif font-bold text-gray-500 mb-3 tracking-wide drop-shadow-md">Mother</h3>
                  <p className="text-gray-600 text-base md:text-lg font-light leading-relaxed mb-8 line-clamp-3">Unconditional support and non-judgmental comfort when you just need a warm hug for your mind.</p>
                  <div>
                    <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-white/5 text-gray-500 text-xs font-bold uppercase tracking-widest border border-white/10 backdrop-blur-md shadow-inner">
                      Core Required
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/chat?persona=MOTHER" className="block bg-gradient-to-br from-rose-900/40 via-rose-800/10 to-[#0a0710] border border-rose-500/20 rounded-[2.5rem] p-8 md:p-10 relative overflow-hidden group hover:border-rose-400/50 hover:bg-rose-900/30 transition-all duration-500 shadow-lg hover:shadow-[0_0_50px_rgba(244,63,94,0.25)] cursor-pointer min-h-[340px] flex flex-col justify-end transform hover:-translate-y-1">
                {/* Background ambient glow */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-rose-500/10 blur-[80px] rounded-full group-hover:bg-rose-500/20 transition-colors duration-700 pointer-events-none" />
                
                {/* Mother Image */}
                <div className="absolute inset-0 z-0 opacity-30 group-hover:opacity-60 group-hover:scale-105 transition-all duration-700 pointer-events-none">
                  <Image src="/Mother.png" alt="Mother" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
                </div>
                
                {/* Content overlay gradient */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/70 to-transparent z-0 pointer-events-none" />
                <div className="absolute inset-0 bg-gradient-to-r from-[#0a0710]/90 via-[#0a0710]/40 to-transparent z-0 pointer-events-none" />
                
                <div className="relative z-10 w-[90%] md:w-[80%] mt-auto pt-16">
                  <h3 className="text-4xl font-serif font-bold text-white mb-3 tracking-wide drop-shadow-md group-hover:text-rose-50 transition-colors">Mother</h3>
                  <p className="text-rose-100/70 text-base md:text-lg font-light leading-relaxed mb-8 line-clamp-3 group-hover:text-rose-100/90 transition-colors">Unconditional support and non-judgmental comfort when you just need a warm hug for your mind.</p>
                  <div>
                    <span className="inline-flex items-center gap-3 px-5 py-2.5 rounded-full bg-rose-500/20 text-rose-300 text-xs font-bold uppercase tracking-widest border border-rose-500/30 backdrop-blur-md shadow-inner">
                      <span className="w-2.5 h-2.5 rounded-full bg-rose-400 animate-pulse shadow-[0_0_10px_rgba(251,113,133,0.8)]" /> Available
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </motion.div>

          </>
        )}
      </main>

      <AnimatePresence>
        {showOnboarding && <OnboardingModal userName={userName} onClose={() => setShowOnboarding(false)} />}
      </AnimatePresence>

      {/* Show Free Trial Advisory for Free Plan users who never had a trial */}
      {!showOnboarding && !showOrgAlert && <FreeTrialAdvisoryModal />}
      
      {/* Show Org Deleted Alert Modal */}
      <OrgDeletedAlertModal isOpen={showOrgAlert} onClose={() => setShowOrgAlert(false)} />
    </div>
  );
}
