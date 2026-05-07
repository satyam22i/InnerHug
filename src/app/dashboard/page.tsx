'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MessageSquare, Calendar, Activity, Zap, Sparkles, Heart, Ghost, Gift } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import OnboardingModal from '@/components/OnboardingModal';
import ProfileHeader from '@/components/ProfileHeader';
import FreeTrialAdvisoryModal from '@/components/FreeTrialAdvisoryModal';
import OrgDeletedAlertModal from '@/components/OrgDeletedAlertModal';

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
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8 mb-16">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
                <h1 className="text-4xl md:text-5xl font-serif font-bold mb-3 text-white">Welcome {userName}.</h1>
                <p className="text-purple-200/80 text-lg md:text-xl font-light tracking-wide">Your peaceful space is ready for you.</p>
              </motion.div>
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.2 }}
                className="flex flex-wrap items-center gap-3">
                {/* Community Whispers link */}
                <Link href="/community"
                  className="px-6 py-4 rounded-2xl bg-white/[0.05] border border-purple-500/30 text-white font-bold tracking-wide hover:bg-white/[0.08] hover:border-purple-500/50 hover:shadow-[0_0_25px_rgba(147,51,234,0.2)] transition-all flex items-center gap-2.5 group">
                  <Ghost className="w-5 h-5 text-purple-400 group-hover:scale-110 transition-transform" />
                  Community Whispers
                </Link>
                {/* Enter Sanctuary */}
                <Link href="/chat"
                  className="px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white font-bold tracking-wide shadow-[0_0_30px_rgba(147,51,234,0.3)] hover:shadow-[0_0_40px_rgba(147,51,234,0.5)] transition-all flex items-center gap-3 group">
                  <MessageSquare className="w-5 h-5 group-hover:-translate-y-0.5 group-hover:scale-105 transition-transform" />
                  Enter Sanctuary
                </Link>
              </motion.div>
            </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-16">

          {/* Plan card */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white/[0.03] border border-white/[0.05] rounded-[2rem] p-8 backdrop-blur-xl shadow-lg hover:bg-white/[0.04] transition-colors">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20 shadow-inner">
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
            {userPlan !== 'FREE' ? (
              <>
                {/* Active Trial Status */}
                {freeTrialPlan && freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date() ? (
                  <>
                    <div className="flex items-center gap-2 mt-2 mb-1">
                      <Gift className="w-4 h-4 text-emerald-400" />
                      <span className="text-xs font-bold text-emerald-300 uppercase tracking-wider">Free Trial</span>
                    </div>
                    <div className="w-full bg-black/40 rounded-full h-2 overflow-hidden shadow-inner flex mb-1">
                      <div className="bg-gradient-to-r from-emerald-500 to-teal-500 h-2 rounded-full shadow-[0_0_10px_rgba(16,185,129,0.5)] transition-all duration-500"
                        style={{ width: `${Math.max(0, Math.min(100, (1 - (new Date(freeTrialEndsAt).getTime() - Date.now()) / (7 * 24 * 60 * 60 * 1000)) * 100))}%` }} />
                    </div>
                    <p className="text-xs text-emerald-200/60 mt-2 font-medium tracking-wide">
                      {Math.max(0, Math.ceil((new Date(freeTrialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000)))} days remaining · ends {new Date(freeTrialEndsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </p>
                  </>
                ) : (
                  <>
                    <div className="w-full bg-black/40 rounded-full h-2 mt-2 overflow-hidden shadow-inner flex mb-1">
                      <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-all duration-500"
                        style={{ width: `${userPlan === 'PRO' ? 100 : Math.min((dailyTimeUsed / 180) * 100, 100)}%` }} />
                    </div>
                    <p className="text-xs text-purple-200/60 mt-3 font-medium tracking-wide">
                      {userPlan === 'PRO' ? <span>Unlimited Usage</span> : <span>{dailyTimeUsed} of 180 mins used</span>}
                    </p>
                  </>
                )}
              </>
            ) : freeTrialPlan && freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date() ? (
              /* Cancelled trial with days remaining */
              <div className="mt-4 bg-emerald-500/5 rounded-xl p-3 border border-emerald-500/10">
                <p className="text-xs text-emerald-300/80 font-medium tracking-wide">
                  Trial paused · {Math.ceil((new Date(freeTrialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))}d left
                </p>
                <Link href="/pricing" className="text-[11px] text-emerald-400 hover:text-emerald-300 mt-1 inline-block">
                  Resume trial →
                </Link>
              </div>
            ) : (
              <div className="mt-4 bg-white/[0.02] rounded-xl p-3 border border-white/5">
                <p className="text-xs text-purple-300/80 font-medium tracking-wide">Free Plan Limits Apply</p>
                <p className="text-[10px] text-gray-500 mt-1">Chat length is limited each day.</p>
              </div>
            )}
          </motion.div>

          {/* Mood History */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white/[0.03] border border-white/[0.05] rounded-[2rem] p-8 backdrop-blur-xl shadow-lg md:col-span-2 hover:bg-white/[0.04] transition-colors">
            <div className="flex items-center gap-4 mb-6">
              <div className="p-3.5 rounded-2xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 shadow-inner">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm font-medium text-purple-200/60 uppercase tracking-widest">Reflection History</p>
                <h3 className="text-2xl font-serif font-bold text-white/90 tracking-wide mt-0.5">Last 7 Days</h3>
              </div>
            </div>
            <div className="h-28 flex items-end justify-between gap-3 mt-4 px-2">
              {[...moods].reverse().map((mood, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-3 group relative h-full justify-end">
                  <div className="w-full max-w-[48px] rounded-t-xl bg-gradient-to-t from-purple-900/40 to-purple-500/50 border-t border-purple-400/30 transition-all duration-300 group-hover:to-purple-400/80 group-hover:shadow-[0_0_15px_rgba(168,85,247,0.4)]"
                    style={{ height: `${Math.max((mood.moodLevel / 10) * 100, 15)}%` }} />
                  <span className="text-[11px] font-bold text-purple-300/60 uppercase tracking-widest group-hover:text-purple-300 transition-colors">
                    {new Date(mood.createdAt).toLocaleDateString('en-US', { weekday: 'short' })}
                  </span>
                </div>
              ))}
              {moods.length === 0 && (
                <div className="w-full h-full flex items-center justify-center">
                  <p className="text-sm text-purple-200/40 font-medium tracking-wide">Your journey begins here. Check in today.</p>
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
            <Link href="/chat?persona=BUDDY" className="block bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden group hover:border-emerald-500/30 transition-all duration-500 shadow-[0_0_30px_rgba(168,85,247,0.15)] hover:shadow-[0_0_60px_rgba(168,85,247,0.4)] cursor-pointer min-h-[320px] flex flex-col justify-end">
              {/* Buddy full background */}
              <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700">
                <Image src="/Buddy.png" alt="Buddy" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/60 to-transparent" />
                <div className="absolute inset-0 bg-emerald-500/5" />
              </div>
              
              <div className="relative z-10 pt-16">
                <h3 className="text-2xl font-serif font-bold text-white/90 mb-3 tracking-wide drop-shadow-md">Buddy</h3>
                <p className="text-purple-200/80 text-[15px] font-light leading-relaxed mb-6 group-hover:text-white transition-colors">A chilled friend to talk to. Relatable, comforting, and always here to just listen.</p>
                <div className="mt-auto">
                  <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 text-emerald-300 text-xs font-bold uppercase tracking-widest border border-emerald-500/20 backdrop-blur-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Available
                  </span>
                </div>
              </div>
            </Link>

            {/* Sage */}
            {userPlan === 'FREE' ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden group hover:border-orange-500/30 transition-all duration-500 shadow-[0_0_30px_rgba(59,130,246,0.15)] hover:shadow-[0_0_50px_rgba(59,130,246,0.3)] min-h-[320px] flex flex-col justify-end">
                <div className="absolute inset-0 bg-[#0a0710]/80 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-[2rem]">
                  <Link href="/pricing" className="px-6 py-3 bg-white text-black text-sm font-bold rounded-xl mb-3 hover:bg-gray-200 transition-colors shadow-xl">Unlock Core</Link>
                  <span className="text-xs text-orange-200/70 font-medium tracking-wide">Experience wisdom</span>
                </div>
                
                {/* Sage full background (locked) */}
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-5 transition-all duration-700">
                  <Image src="/Sage.png" alt="Sage" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ filter: 'grayscale(1)', mixBlendMode: 'luminosity' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/80 to-transparent" />
                </div>

                <div className="relative z-10 pt-16">
                  <h3 className="text-2xl font-serif font-bold text-gray-500 mb-3 tracking-wide drop-shadow-md">Sage</h3>
                  <p className="text-gray-600 text-[15px] font-light leading-relaxed mb-6 line-clamp-3">Profound guidance drawing from the timeless wisdom of the Bhagavad Gita and ancient philosophies.</p>
                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 text-gray-500 text-xs font-bold uppercase tracking-widest border border-white/10 backdrop-blur-sm">Core Plan Required</span>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/chat?persona=SAGE" className="block bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden group hover:border-orange-500/30 transition-all duration-500 shadow-[0_0_30px_rgba(59,130,246,0.15)] hover:shadow-[0_0_60px_rgba(59,130,246,0.4)] cursor-pointer min-h-[320px] flex flex-col justify-end">
                {/* Sage full background */}
                <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700">
                  <Image src="/Sage.png" alt="Sage" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/60 to-transparent" />
                  <div className="absolute inset-0 bg-orange-500/5" />
                </div>
                
                <div className="relative z-10 pt-16">
                  <h3 className="text-2xl font-serif font-bold text-white/90 mb-3 tracking-wide drop-shadow-md">Sage</h3>
                  <p className="text-purple-200/80 text-[15px] font-light leading-relaxed mb-6 line-clamp-3 group-hover:text-white transition-colors">Profound guidance drawing from the timeless wisdom of the Bhagavad Gita and ancient philosophies.</p>
                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-500/10 text-orange-300 text-xs font-bold uppercase tracking-widest border border-orange-500/20 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-orange-400 animate-pulse" /> Available
                    </span>
                  </div>
                </div>
              </Link>
            )}

            {/* Mother */}
            {userPlan === 'FREE' ? (
              <div className="bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden group hover:border-rose-500/30 transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_50px_rgba(255,255,255,0.3)] min-h-[320px] flex flex-col justify-end">
                <div className="absolute inset-0 bg-[#0a0710]/80 backdrop-blur-[2px] z-20 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-500 rounded-[2rem]">
                  <Link href="/pricing" className="px-6 py-3 bg-white text-black text-sm font-bold rounded-xl mb-3 hover:bg-gray-200 transition-colors shadow-xl">Unlock Core</Link>
                  <span className="text-xs text-rose-200/70 font-medium tracking-wide">Experience deep care</span>
                </div>

                {/* Mother full background (locked) */}
                <div className="absolute inset-0 z-0 opacity-10 group-hover:opacity-5 transition-all duration-700">
                  <Image src="/Mother.png" alt="Mother" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ filter: 'grayscale(1)', mixBlendMode: 'luminosity' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/80 to-transparent" />
                </div>

                <div className="relative z-10 pt-16">
                  <h3 className="text-2xl font-serif font-bold text-gray-500 mb-3 tracking-wide drop-shadow-md">Mother</h3>
                  <p className="text-gray-600 text-[15px] font-light leading-relaxed mb-6 line-clamp-3">Unconditional support and non-judgmental comfort when you just need a warm hug for your mind.</p>
                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 text-gray-500 text-xs font-bold uppercase tracking-widest border border-white/10 backdrop-blur-sm">Core Plan Required</span>
                  </div>
                </div>
              </div>
            ) : (
              <Link href="/chat?persona=MOTHER" className="block bg-white/[0.02] border border-white/5 rounded-[2rem] p-8 relative overflow-hidden group hover:border-rose-500/30 transition-all duration-500 shadow-[0_0_30px_rgba(255,255,255,0.1)] hover:shadow-[0_0_60px_rgba(255,255,255,0.35)] cursor-pointer min-h-[320px] flex flex-col justify-end">
                {/* Mother full background */}
                <div className="absolute inset-0 z-0 opacity-20 group-hover:opacity-40 group-hover:scale-105 transition-all duration-700">
                  <Image src="/Mother.png" alt="Mother" fill sizes="(max-width: 768px) 100vw, 50vw" priority className="object-cover object-center" style={{ mixBlendMode: 'luminosity' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0a0710] via-[#0a0710]/60 to-transparent" />
                  <div className="absolute inset-0 bg-rose-500/5" />
                </div>
                
                <div className="relative z-10 pt-16">
                  <h3 className="text-2xl font-serif font-bold text-white/90 mb-3 tracking-wide drop-shadow-md">Mother</h3>
                  <p className="text-purple-200/80 text-[15px] font-light leading-relaxed mb-6 line-clamp-3 group-hover:text-white transition-colors">Unconditional support and non-judgmental comfort when you just need a warm hug for your mind.</p>
                  <div className="mt-auto">
                    <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/10 text-rose-300 text-xs font-bold uppercase tracking-widest border border-rose-500/20 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" /> Available
                    </span>
                  </div>
                </div>
              </Link>
            )}
          </div>
        </motion.div>

        {/* Community Whispers teaser */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.45 }}
          className="mt-16">
          <Link href="/community"
            className="flex flex-col sm:flex-row items-center gap-6 p-8 rounded-[2rem] bg-gradient-to-r from-purple-600/10 to-indigo-600/10 border border-purple-500/20 hover:border-purple-500/40 hover:bg-purple-600/15 transition-all group shadow-xl">
            <div className="p-5 rounded-3xl bg-purple-500/15 border border-purple-500/20 group-hover:scale-110 transition-transform shrink-0">
              <Ghost className="w-10 h-10 text-purple-400" />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-serif font-bold text-white mb-2">Community Whispers</h2>
              <p className="text-purple-200/60 font-light leading-relaxed">
                Share anything anonymously — no names, no judgement. Like &amp; comment on others&apos; whispers. Everyone is a ghost here.
              </p>
            </div>
            <div className="sm:ml-auto shrink-0">
              <span className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 text-white text-sm font-bold group-hover:shadow-[0_0_30px_rgba(147,51,234,0.4)] transition-all">
                Open Feed →
              </span>
            </div>
          </Link>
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
