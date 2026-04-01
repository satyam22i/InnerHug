'use client';

import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, ArrowLeft, ShieldAlert, Trash2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import ProfileHeader from '@/components/ProfileHeader';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const personas = [
  { id: 'BUDDY', name: 'Buddy', img: '/Buddy.png', color: 'from-green-400 to-emerald-600', activeBg: 'bg-emerald-500/10 border-emerald-500/30', isPremium: false },
  { id: 'SAGE', name: 'Sage', img: '/Sage.png', color: 'from-orange-400 to-yellow-600', activeBg: 'bg-orange-500/10 border-orange-500/30', isPremium: true },
  { id: 'MOTHER', name: 'Mother', img: '/Mother.png', color: 'from-pink-400 to-rose-600', activeBg: 'bg-rose-500/10 border-rose-500/30', isPremium: true },
];

export default function ChatPage() {
  const [activePersona, setActivePersona] = useState('BUDDY');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hey! I'm Buddy. I'm here for you, let's talk about whatever is on your mind." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState('');
  const [timeUsed, setTimeUsed] = useState(0);
  const [messagesUsed, setMessagesUsed] = useState(0);
  const [userPlan, setUserPlan] = useState<string>('FREE');
  const [isLimitPopupOpen, setIsLimitPopupOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchChatData = async (personaId: string) => {
    try {
      setInitialLoading(true);
      const res = await fetch(`/api/chat?persona=${personaId}`);
      if (!res.ok) throw new Error('Failed to fetch chat data');

      const data = await res.json();

      if (data.messages && data.messages.length > 0) {
        setMessages(data.messages);
      } else {
        // Default initial message if no history
        setMessages([
          {
            role: 'assistant',
            content: personaId === 'BUDDY' ? "Hey! I'm Buddy. I'm here for you."
              : personaId === 'SAGE' ? "Welcome. I am Sage. Peace be upon you."
                : "Hello dear, I'm here for you now. Take a deep breath."
          }
        ]);
      }

      if (data.timeUsed !== undefined) {
        setTimeUsed(data.timeUsed);
      }
      if (data.messagesUsed !== undefined) {
        setMessagesUsed(data.messagesUsed);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    fetchChatData(activePersona);

    fetch('/api/user/profile')
      .then(res => res.json())
      .then(data => {
        if (data.plan) {
          setUserPlan(data.plan);
        }
      })
      .catch(console.error);
  }, [activePersona]);

  // Heartbeat tracking for CORE plan time limit
  useEffect(() => {
    if (userPlan !== 'CORE') return;

    const interval = setInterval(() => {
      if (document.hasFocus()) {
        fetch('/api/chat/track-time', { method: 'POST' })
          .then(res => res.json())
          .then(data => {
            if (data.timeUsed !== undefined) setTimeUsed(data.timeUsed);
            if (data.messagesUsed !== undefined) setMessagesUsed(data.messagesUsed);
            if (data.limitReached && data.timeUsed >= 180) {
              setError("Daily limit of 3 hours reached for Core Plan. Upgrade to Pro for unlimited.");
            }
          })
          .catch(console.error);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [userPlan]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handlePersonaChange = (id: string) => {
    if (id === activePersona) return;
    setActivePersona(id);
    setError('');
  };

  const handleSend = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = { role: 'user', content: input } as Message;
    const newMessages = [...messages, userMessage];

    setMessages(newMessages);
    setInput('');
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newMessages,
          persona: activePersona,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      if (data.timeUsed !== undefined) {
        setTimeUsed(data.timeUsed);
      }
      if (data.messagesUsed !== undefined) {
        setMessagesUsed(data.messagesUsed);
      }
    } catch (err: any) {
      if (err.message === 'you free chat end for today upgrade today for more access' || err.message.includes('upgrade today for more access') || err.message.includes('limit for today is end') || err.message.includes('Daily limit of 3 hours reached')) {
        setIsLimitPopupOpen(true);
      } else {
        setError(err.message);
      }
      // Remove user message if failed
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = async () => {
    const personaName = personas.find(p => p.id === activePersona)?.name;
    if (!confirm(`Are you sure you want to clear your chat history with ${personaName}? This cannot be undone.`)) return;

    setIsClearing(true);
    setError('');

    try {
      const res = await fetch('/api/chat/clear', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ persona: activePersona }),
      });

      if (!res.ok) {
        throw new Error('Failed to clear chat');
      }

      // Reset local state to initial greeting
      setMessages([
        {
          role: 'assistant',
          content: activePersona === 'BUDDY' ? "Hey! I'm Buddy. I'm here for you."
            : activePersona === 'SAGE' ? "Welcome. I am Sage. Peace be upon you."
              : "Hello dear, I'm here for you now. Take a deep breath."
        }
      ]);
    } catch (err: any) {
      setError(err.message || 'Failed to clear chat');
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0710] text-[#f3f4f6] overflow-hidden font-sans selection:bg-purple-500/30">

      {/* Sidebar for Personas (Desktop Only) */}
      <div className="hidden md:flex w-72 border-r border-white/5 bg-white/[0.02] backdrop-blur-3xl flex-col justify-between p-4 z-20 shadow-2xl">
        <div>
          <Link href="/dashboard" className="flex items-center gap-2 text-purple-300/70 hover:text-purple-300 transition-colors mb-8 px-2 group">
            <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
            <span className="font-medium tracking-wide">Dashboard</span>
          </Link>

          <div className="space-y-3">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4 px-2">Companions</div>
            {personas.map((p) => (
              <button
                key={p.id}
                onClick={() => handlePersonaChange(p.id)}
                className={`w-full flex items-center gap-4 p-3 rounded-2xl transition-all duration-300 border ${activePersona === p.id ? p.activeBg + ' shadow-lg shadow-black/20' : 'border-transparent hover:bg-white/5 hover:border-white/10'}`}
              >
                {/* Persona image with bg-removal effect */}
                <div className={`relative w-12 h-12 rounded-2xl overflow-hidden flex-shrink-0 bg-gradient-to-br ${p.color}`}>
                  <Image
                    src={p.img}
                    alt={p.name}
                    fill
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                    className="object-cover object-top"
                    style={{ filter: 'contrast(1.1) brightness(1.1)', mixBlendMode: 'luminosity' }}
                  />
                </div>
                <div className="flex flex-col items-start">
                  <span className={`font-serif text-lg tracking-wide ${activePersona === p.id ? 'text-white font-bold' : 'text-gray-400'}`}>{p.name}</span>
                  {p.isPremium && <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full border border-indigo-500/30 mt-0.5">Core</span>}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gradient-to-t from-black/20 to-transparent p-4 rounded-2xl border border-white/5">
          {userPlan !== 'FREE' ? (
            <>
              <p className="text-xs text-purple-200/70 mb-2 font-medium tracking-wide">Daily Usage</p>
              <div className="w-full bg-black/40 rounded-full h-1.5 mb-2 overflow-hidden flex">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${userPlan === 'PRO' ? 100 : Math.min((timeUsed / 180) * 100, 100)}%` }}
                  className="bg-gradient-to-r from-purple-500 to-indigo-500 h-1.5 rounded-full shadow-[0_0_10px_rgba(168,85,247,0.5)] transition-all duration-500"
                />
              </div>
              <p className="text-[11px] text-gray-400">
                {userPlan === 'PRO' ? (
                  <span>Unlimited Time</span>
                ) : (
                  <span>{timeUsed} of 180 mins</span>
                )}
              </p>
            </>
          ) : (
            <div className="mb-2">
              <p className="text-xs text-purple-200/70 font-medium tracking-wide">Starter Plan</p>
              <p className="text-[10px] text-gray-400 mt-1">Daily limits apply.</p>
            </div>
          )}
          {userPlan !== 'PRO' && (
            <Link href="/pricing" className="text-xs text-indigo-400/80 hover:text-indigo-300 block mt-3 font-medium transition-colors">Upgrade limits &rarr;</Link>
          )}
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative bg-[#0a0710]">

        {/* Soft Ambient Background Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-40 z-0">
          <motion.div
            animate={{ scale: [1, 1.05, 1], opacity: [0.3, 0.4, 0.3] }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] rounded-full bg-purple-900/20 blur-[150px]"
          />
        </div>

        <header className="h-16 md:h-20 border-b border-white/5 bg-white/[0.01] backdrop-blur-xl flex items-center px-4 md:px-8 z-50 justify-between shadow-sm relative shrink-0">
          <div className="flex items-center gap-2 md:gap-3">
            <Link href="/dashboard" className="md:hidden p-2 -ml-2 text-purple-300/70 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <h2 className="text-xl md:text-2xl font-serif text-white/90 flex items-center gap-2 md:gap-3">
              <span className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)] animate-pulse"></span>
              {personas.find(p => p.id === activePersona)?.name}
            </h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs text-amber-200/60 bg-amber-900/10 px-4 py-2 rounded-full border border-amber-500/20 backdrop-blur-md">
              <ShieldAlert className="w-3.5 h-3.5 text-amber-500/70" />
              <span className="tracking-wide">Not medical advice</span>
            </div>

            <button
              onClick={handleClearChat}
              disabled={isClearing || messages.length <= 1}
              title="Clear Chat History"
              className="p-2 text-red-300/60 hover:text-red-400 hover:bg-red-500/10 rounded-full transition-colors disabled:opacity-30 flex items-center justify-center border border-transparent hover:border-red-500/20"
            >
              {isClearing ? <Loader2 className="w-5 h-5 animate-spin" /> : <Trash2 className="w-5 h-5" />}
            </button>

            <ProfileHeader />
          </div>
        </header>

        {/* Mobile Persona Selector */}
        <div className="md:hidden flex items-center justify-around p-2 border-b border-white/5 bg-[#0a0710]/80 backdrop-blur-xl z-40 shrink-0 shadow-sm">
          {personas.map((p) => (
            <button
              key={p.id}
              onClick={() => handlePersonaChange(p.id)}
              className={`flex flex-col items-center gap-1 ${activePersona === p.id ? 'opacity-100 scale-105 transition-transform' : 'opacity-50 hover:opacity-80 transition-opacity'}`}
            >
              <div className={`relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br ${p.color} border-2 ${activePersona === p.id ? 'border-white/40 shadow-[0_0_15px_rgba(255,255,255,0.1)]' : 'border-transparent'}`}>
                <Image
                  src={p.img}
                  alt={p.name}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  priority
                  className="object-cover object-top"
                  style={{ filter: 'contrast(1.1) brightness(1.1)', mixBlendMode: 'luminosity' }}
                />
              </div>
              <span className="text-[10px] font-medium tracking-wide text-gray-300">{p.name}</span>
            </button>
          ))}
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.95 }}
              className="absolute top-24 left-1/2 -translate-x-1/2 z-50 bg-red-950/90 text-red-200 px-6 py-3 rounded-2xl shadow-2xl backdrop-blur-md border border-red-500/30 flex items-center gap-4"
            >
              <span className="text-sm font-medium">{error}</span>
              {error.includes('Upgrade') && (
                <Link href="/pricing" className="bg-white/10 px-3 py-1 rounded-full text-xs font-bold hover:bg-white/20 transition-colors">View Plans</Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 z-10 custom-scrollbar scroll-smooth">
          {initialLoading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="w-8 h-8 animate-spin text-purple-500/50" />
            </div>
          ) : (
            <>
              {messages.map((m, i) => (
                <motion.div
                  initial={{ opacity: 0, y: 15, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  key={i}
                  className={`flex w-full ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {m.role === 'assistant' && (() => {
                    const persona = personas.find(p => p.id === activePersona);
                    return (
                      <div className={`relative w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br ${persona?.color} border border-white/10 mr-3 mt-1 shadow-sm flex-shrink-0`}>
                        {persona && (
                          <Image
                            src={persona.img}
                            alt={persona.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover object-top"
                            style={{ filter: 'contrast(1.1) brightness(1.1)', mixBlendMode: 'luminosity' }}
                          />
                        )}
                      </div>
                    );
                  })()}

                  <div
                    className={`max-w-[90%] md:max-w-[70%] rounded-[1.2rem] md:rounded-[1.5rem] px-5 py-3.5 md:px-6 md:py-4 shadow-sm ${m.role === 'user'
                      ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-br-sm shadow-purple-900/20'
                      : 'bg-white/[0.04] border border-white/[0.05] text-gray-200 rounded-tl-sm backdrop-blur-md hover:bg-white/[0.06] transition-colors'
                      }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed text-[15px] md:text-base font-light tracking-wide">
                      {m.content}
                    </p>
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start items-center"
                >
                  {(() => {
                    const persona = personas.find(p => p.id === activePersona);
                    return (
                      <div className={`relative w-8 h-8 rounded-full overflow-hidden bg-gradient-to-br ${persona?.color} border border-white/10 mr-3 shadow-sm flex-shrink-0`}>
                        {persona && (
                          <Image
                            src={persona.img}
                            alt={persona.name}
                            fill
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-cover object-top"
                            style={{ filter: 'contrast(1.1) brightness(1.1)', mixBlendMode: 'luminosity' }}
                          />
                        )}
                      </div>
                    );
                  })()}
                  <div className="bg-white/[0.03] border border-white/5 rounded-2xl rounded-tl-sm px-5 py-3.5 flex items-center gap-3 backdrop-blur-sm">
                    <Loader2 className="w-4 h-4 animate-spin text-purple-400/80" />
                    <span className="text-sm text-gray-400 font-medium tracking-wide">Reflecting...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} className="h-4" />
            </>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 safe-area-bottom md:px-8 md:pb-8 bg-gradient-to-t from-[#0a0710] via-[#0a0710] to-transparent z-10 pt-6 shrink-0 relative">
          <form
            onSubmit={handleSend}
            className="flex items-end gap-2 md:gap-3 max-w-4xl mx-auto relative bg-white/[0.04] backdrop-blur-3xl border border-white/10 rounded-[1.5rem] md:rounded-[2rem] p-1.5 md:p-2 pl-4 md:pl-6 focus-within:border-purple-500/50 focus-within:bg-white/[0.08] transition-all duration-300 shadow-2xl shadow-black/80"
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
              placeholder="Share what's on your mind..."
              className="w-full max-h-32 bg-transparent text-white placeholder-gray-500/70 focus:outline-none resize-none py-4 text-base font-light tracking-wide custom-scrollbar"
              rows={1}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="p-3 md:p-4 bg-white text-black hover:bg-purple-100 disabled:opacity-30 disabled:bg-white/20 disabled:text-white rounded-[1.2rem] md:rounded-[1.5rem] transition-all duration-300 mb-0.5 md:mb-1 flex-shrink-0 shadow-lg shrink-0"
            >
              <Send className="w-5 h-5 ml-0.5" />
            </button>
          </form>
          <div className="text-center mt-4 pb-2">
            <span className="text-[11px] text-gray-500/60 font-medium tracking-wider uppercase">InnerHug AI • Compassionate reflection, not medical advice</span>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {isLimitPopupOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="bg-[#120a1c] border border-purple-500/30 w-full max-w-sm rounded-[2rem] overflow-hidden shadow-2xl shadow-purple-900/20"
            >
              <div className="p-8 text-center relative overflow-hidden">
                <div className="absolute top-[-50px] left-1/2 -translate-x-1/2 w-[200px] h-[200px] bg-purple-600/20 blur-[60px] rounded-full pointer-events-none"></div>
                
                <div className="w-16 h-16 bg-gradient-to-br from-purple-500/20 to-indigo-500/20 border border-purple-500/30 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner shadow-purple-500/10">
                  <ShieldAlert className="w-8 h-8 text-purple-400" />
                </div>
                
                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">Daily Limit Reached</h3>
                <p className="text-purple-200/80 mb-8 leading-relaxed text-sm">
                  You&apos;ve used all your free chat time for today. Upgrade your plan to get more time and access all personas.
                </p>
                
                <div className="flex flex-col gap-3">
                  <Link 
                    href="/pricing"
                    className="w-full py-4 px-6 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-semibold rounded-xl transition-all shadow-lg shadow-purple-500/30 active:scale-[0.98]"
                  >
                    Upgrade Now
                  </Link>
                  <button 
                    onClick={() => setIsLimitPopupOpen(false)}
                    className="w-full py-3 px-6 text-purple-300 hover:text-white font-medium hover:bg-white/5 rounded-xl transition-colors active:scale-[0.98]"
                  >
                    Maybe Later
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
