'use client';

import { useState, useRef, useEffect, Suspense } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Loader2, ArrowLeft, ShieldAlert, Trash2, Users, HeartHandshake, HelpCircle, X } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import ProfileHeader from '@/components/ProfileHeader';
import { useSearchParams, useRouter } from 'next/navigation';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

const personas = [
  { id: 'BUDDY', name: 'Buddy', img: '/Buddy.png', color: 'from-green-400 to-emerald-600', activeBg: 'bg-emerald-500/10 border-emerald-500/30', isPremium: false },
  { id: 'SAGE', name: 'Sage', img: '/Sage.png', color: 'from-orange-400 to-yellow-600', activeBg: 'bg-orange-500/10 border-orange-500/30', isPremium: true },
  { id: 'MOTHER', name: 'Mother', img: '/Mother.png', color: 'from-pink-400 to-rose-600', activeBg: 'bg-rose-500/10 border-rose-500/30', isPremium: true },
];

const familySituations = [
  { id: 'Parent pressure / expectations', emoji: '😤', label: 'Parent Pressure', desc: 'Expectations, marks, career pressure from parents' },
  { id: 'Career vs family conflict', emoji: '⚖️', label: 'Career vs Family', desc: 'Job, dreams, career choice conflicting with family' },
  { id: 'Marriage / arranged marriage stress', emoji: '💍', label: 'Marriage Stress', desc: 'Arranged marriage pressure, forced timelines' },
  { id: 'In-law tension', emoji: '🏠', label: 'In-law Tension', desc: 'Conflict, control or criticism from in-laws' },
  { id: 'Sibling rivalry', emoji: '👥', label: 'Sibling Rivalry', desc: 'Comparison, jealousy or conflict with siblings' },
  { id: 'Loneliness in joint family', emoji: '🌫️', label: 'Lonely in Family', desc: 'Feeling unseen despite living with family' },
  { id: 'Financial stress with family', emoji: '💸', label: 'Family Finance', desc: 'Money pressure, supporting family, financial conflict' },
  { id: 'Long distance relationship', emoji: '🛫', label: 'Long Distance', desc: 'Pain and anxiety of being far from partner' },
];

// Situation-specific quick action prompts
const getFamilyQuickActions = (situation: string) => {
  const map: Record<string, { q1: string; q2: string; q3?: string }> = {
    'Parent pressure / expectations': {
      q1: 'How do I deal with my parents\' expectations without hurting them or losing myself?',
      q2: 'Why do I feel guilty for wanting something different from what my parents want?',
      q3: 'How do I talk to my parents about my choices without starting a fight?'
    },
    'Career vs family conflict': {
      q1: 'I feel torn between my career dreams and my family responsibilities. What should I do?',
      q2: 'How do I stop feeling selfish for wanting to focus on my career?',
      q3: 'Is it okay to choose my career even if family disapproves?'
    },
    'Marriage / arranged marriage stress': {
      q1: 'I feel pressured to get married but I\'m not ready. How do I handle this?',
      q2: 'How do I know if I\'m making the right marriage decision under family pressure?',
      q3: 'How do I tell my family I need more time without disappointing them?'
    },
    'In-law tension': {
      q1: 'My in-laws make me feel unwelcome. How do I stay calm without losing myself?',
      q2: 'I\'m caught between my spouse and my in-laws. What do I do?',
      q3: 'How do I stop feeling like an outsider in my own home?'
    },
    'Sibling rivalry': {
      q1: 'My parents constantly compare me to my sibling. How do I cope with this?',
      q2: 'Why does my family\'s comparison hurt so much even though I love my sibling?'
    },
    'Loneliness in joint family': {
      q1: 'I live with my whole family but feel completely alone. Is something wrong with me?',
      q2: 'How do I find real connection when everyone around me doesn\'t really see me?'
    },
    'Financial stress with family': {
      q1: 'My family is financially dependent on me and I\'m exhausted. What do I do?',
      q2: 'How do I set limits on family financial support without feeling like a bad person?'
    },
    'Long distance relationship': {
      q1: 'The distance is making me anxious and insecure. How do I cope?',
      q2: 'How do I keep our relationship strong when we\'re so far apart?'
    }
  };
  return map[situation] || { q1: 'What should I say to them?', q2: 'How might they be feeling right now?' };
};

// When family mode activates, AI opens with a warm, situation-specific message
const getFamilyWelcomeMessage = (situation: string, persona: string): string => {
  const sit = familySituations.find(s => s.id === situation);
  const label = sit?.label || situation;

  const openers: Record<string, Record<string, string>> = {
    'BUDDY': {
      'Parent pressure / expectations': `yaar... parental pressure is one of the worst feelings — loving them but feeling suffocated at the same time. 😔 Kya chal raha hai ghar pe? Bata na, main sun raha/rahi hoon.`,
      'Career vs family conflict': `oye, career vs ghar wala scene — sach mein dono ek saath handle karna bahut bhaari hota hai. 😮‍💨 Kya ho raha hai tere saath abhi? Bata.`,
      'Marriage / arranged marriage stress': `yaar shaadi wala pressure... ghar wale, log, sab — aur tere andar wahi akela insaan jo sirf apni marzi chahta hai. Kya chal raha hai?`,
      'In-law tension': `ghar mein hi akela feel karna — that's exhausting, yaar. In-law ka scene sach mein complicated hota hai. Kya hua?`,
      'Sibling rivalry': `yaar, compare karna parents ki sabse hurt karne wali aadat hai. 😤 Tujhe sibling se compare kiya ja raha hai? Bata kya ho raha hai — main poora sunna chahta/chahti hoon.`,
      'Loneliness in joint family': `itne log, phir bhi akela — that's such a real pain yaar. Ghar mein hote hue bhi koi samjhe nahi... bata mujhe.`,
      'Financial stress with family': `family ka paisa wala scene bahut drain karta hai — duty bhi, apni life bhi. Kya chal raha hai? Bata khul ke.`,
      'Long distance relationship': `LDR sach mein ek alag hi dard hai yaar 💙 Distance feel karna, roz... bata kya ho raha hai.`,
    },
    'SAGE': {
      'Parent pressure / expectations': `You have come carrying the weight of two loves — your own path, and your parents' hopes. Both are real. Both matter. Tell me what is happening.`,
      'Career vs family conflict': `Arjun too stood at a crossroads — duty pulling in every direction. You are not alone in this. What is your heart saying?`,
      'Marriage / arranged marriage stress': `Marriage is not something to enter from fear or pressure — it is a life's companion. What is troubling you within this?`,
      'In-law tension': `To feel like an outsider in your own home — that is one of life's quieter aches. Speak. I am listening.`,
      'Sibling rivalry': `Comparison is the thief of inner peace. But the pain is real — and it is valid. What has been said or done that hurts you?`,
      'Loneliness in joint family': `Surrounded by many, yet unheard — that loneliness cuts deepest. You have come to the right place. Tell me what is in your heart.`,
      'Financial stress with family': `To give for the ones you love — and feel empty yourself — that too is a form of devotion. What is weighing on you?`,
      'Long distance relationship': `The heart does not understand miles. It only knows absence. What is making the distance hardest for you right now?`,
    },
    'MOTHER': {
      'Parent pressure / expectations': `arre mera bachha... tujhe itna pressure lena nahi chahiye apne aap pe 🤍 Bata mujhe — ghar pe kya ho raha hai? Main hoon na yahan.`,
      'Career vs family conflict': `meri jaan, yeh decision tere life ka hai — aur main chahti hoon tu khush ho 🤍 Kya ho raha hai tere mann mein? Bata toh.`,
      'Marriage / arranged marriage stress': `suno meri baat — yeh teri life hai, aur teri khushi mujhe sabse zyada chahiye. Shaadi ka kya pressure chal raha hai? Bata mujhe sab.`,
      'In-law tension': `arre meri jaan, kya ho raha hai ghar mein? Tu apna dard chhupa mat mere se — bata. Main hoon na.`,
      'Sibling rivalry': `mera pyaara/pyaari — tu alag hai, tu special hai, kisi se compare nahi hota 🤍 Kya hua? Mujhe bata na.`,
      'Loneliness in joint family': `haan bachha, main jaanti hoon — ghar bhar hone se dil bhar nahi hota 🤍 Kahan se shuru karna hai? Bata mujhe.`,
      'Financial stress with family': `meri jaan, itna bojh uthata/uthati hai tu — mujhe pata hai kitna mushkil hai. Bata toh — kya ho raha hai?`,
      'Long distance relationship': `dil dard karta hai jab apna door hota hai, beta/beti 🤍 Kab se aisa feel ho raha hai? Bata mujhe sab.`,
    },
  };

  return openers[persona]?.[situation]
    || `I see you’ve chosen to talk about ${label}. I’m here with you. Tell me what’s going on — I’m listening.`;
};

export default function ChatPage() {
  return (
    <Suspense fallback={<div className="flex h-screen bg-[#0a0710] items-center justify-center"><div className="w-8 h-8 border-2 border-purple-500/30 border-t-purple-500 rounded-full animate-spin" /></div>}>
      <ChatPageInner />
    </Suspense>
  );
}

function ChatPageInner() {
  const getInitialMessage = (personaId: string) => {
    return personaId === 'BUDDY' ? "Hey! I'm Buddy. I'm here for you, let's talk about whatever is on your mind."
      : personaId === 'SAGE' ? "Welcome. I am Sage. Peace be upon you."
        : "Hello dear, I'm here for you now. Take a deep breath.";
  };

  const [activePersona, setActivePersona] = useState('BUDDY');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: getInitialMessage('BUDDY') }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [isClearing, setIsClearing] = useState(false);
  const [error, setError] = useState('');
  const [timeUsed, setTimeUsed] = useState(0);
  const [messagesUsed, setMessagesUsed] = useState(0);
  const [familyTimeUsed, setFamilyTimeUsed] = useState(0);
  const [userPlan, setUserPlan] = useState<string>('FREE');
  const [isLimitPopupOpen, setIsLimitPopupOpen] = useState(false);

  const [familyMode, setFamilyMode] = useState(false);
  const [familySituation, setFamilySituation] = useState('');
  const [isSituationSelectorOpen, setIsSituationSelectorOpen] = useState(false);

  const searchParams = useSearchParams();
  const router = useRouter();

  const handleFamilySituationSelect = async (sitId: string) => {
    if (userPlan === 'FREE') {
      setIsSituationSelectorOpen(false);
      setError("Family mode is available only in Core and Pro plans. Upgrade to unlock this feature.");
      setIsLimitPopupOpen(true);
      return;
    }

    setFamilySituation(sitId);
    setFamilyMode(true);
    setIsSituationSelectorOpen(false);
    const welcomeMsg = getFamilyWelcomeMessage(sitId, activePersona);
    
    if (messages.length <= 2) {
      // If it's a fresh or almost fresh chat, clear backend to cleanly start the topic
      try {
        await fetch('/api/chat/clear', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ persona: activePersona }),
        });
        setMessages([{ role: 'assistant', content: welcomeMsg }]);
      } catch (err) {
        setMessages([{ role: 'assistant', content: welcomeMsg }]);
      }
    } else {
      // Mid-chat transition: AI instantly acknowledges the new topic
      setMessages(prev => [...prev, { role: 'assistant', content: welcomeMsg }]);
    }
  };

  // When persona changes we just switch persona, fetchChatData will load its history. 
  // It will inherit the family mode for the next message inherently.
  const handlePersonaChangeFamilyAware = (id: string) => {
    if (id === activePersona) return;
    setActivePersona(id);
    setError('');
    setMessages([{ role: 'assistant', content: getInitialMessage(id) }]);
  };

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
        // New user check — show special welcome message only once
        const welcomed = typeof window !== 'undefined' && localStorage.getItem('buddyWelcomed');
        const welcomeMsg = (!welcomed && personaId === 'BUDDY')
          ? "Hey! 👋 Welcome to InnerHug! I'm Buddy — your safe space to talk freely.\n\nHow are you feeling today? You can share anything here — I'm all ears. 💚"
          : personaId === 'BUDDY' ? "Hey! I'm Buddy. I'm here for you."
          : personaId === 'SAGE' ? "Welcome. I am Sage. Peace be upon you."
          : "Hello dear, I'm here for you now. Take a deep breath.";

        if (!welcomed && personaId === 'BUDDY') {
          localStorage.setItem('buddyWelcomed', 'true');
        }

        setMessages([{ role: 'assistant', content: welcomeMsg }]);
      }

      if (data.timeUsed !== undefined) setTimeUsed(data.timeUsed);
      if (data.messagesUsed !== undefined) setMessagesUsed(data.messagesUsed);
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
        if (data.plan) setUserPlan(data.plan);
        if (data.dailyFamilyTimeUsedMinutes !== undefined) setFamilyTimeUsed(data.dailyFamilyTimeUsedMinutes);
      })
      .catch(console.error);
  }, [activePersona]);

  // Auto-send message from URL param (coming from Dashboard quick-send)
  useEffect(() => {
    const msgParam = searchParams?.get('msg');
    if (!msgParam || initialLoading) return;

    const decoded = decodeURIComponent(msgParam);
    // Remove the param from URL so refresh doesn't re-send
    router.replace('/chat');

    // Small delay to let chat history load first
    const timer = setTimeout(() => {
      setInput(decoded);
      setTimeout(() => {
        handleSend({ preventDefault: () => {} } as any);
      }, 100);
    }, 800);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialLoading, searchParams]);

  // Heartbeat tracking for CORE plan time limit or Family Mode usage
  useEffect(() => {
    if (userPlan === 'FREE' && !familyMode) return;
    if (userPlan === 'PRO' && !familyMode) return;

    const interval = setInterval(() => {
      if (document.hasFocus()) {
        fetch('/api/chat/track-time', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ isFamilyMode: familyMode })
        })
          .then(res => res.json())
          .then(data => {
            if (data.timeUsed !== undefined) setTimeUsed(data.timeUsed);
            if (data.familyTimeUsed !== undefined) setFamilyTimeUsed(data.familyTimeUsed);
            if (data.messagesUsed !== undefined) setMessagesUsed(data.messagesUsed);

            if (data.limitReached && data.timeUsed >= 180) {
              setError("Daily limit of 3 hours reached for Core Plan. Upgrade to Pro for unlimited.");
            }
            if (data.familyLimitReached) {
              setFamilyMode(false);
              setFamilySituation('');
              setError("Family Mode time limit reached for today. Upgrade your plan or disable it to continue chatting.");
            }
          })
          .catch(console.error);
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [userPlan, familyMode]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handlePersonaChange = (id: string) => {
    handlePersonaChangeFamilyAware(id);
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
          familySituation: familyMode ? familySituation : undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get response');
      }

      setMessages(prev => [...prev, { role: 'assistant', content: data.content }]);
      if (data.timeUsed !== undefined) setTimeUsed(data.timeUsed);
      if (data.messagesUsed !== undefined) setMessagesUsed(data.messagesUsed);
    } catch (err: any) {
      if (
        err.message === 'you free chat end for today upgrade today for more access' ||
        err.message.includes('upgrade today for more access') ||
        err.message.includes('limit for today is end') ||
        err.message.includes('Daily limit of 3 hours reached') || 
        err.message.includes('Family Mode') ||
        err.message.includes('Family Mode time limit')
      ) {
        setIsLimitPopupOpen(true);
        if (err.message.includes('Family Mode')) {
           setError(err.message);
        }
      } else {
        setError(err.message);
      }
      setMessages(prev => prev.slice(0, -1));
    } finally {
      setLoading(false);
    }
  };

  const handleQuickAction = (text: string) => {
    setInput(text);
    setTimeout(() => handleSend({ preventDefault: () => {} } as any), 50);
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

      if (!res.ok) throw new Error('Failed to clear chat');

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
    <div className="flex h-screen bg-[#0a0710] text-[#f3f4f6] overflow-hidden font-sans selection:bg-purple-500/30" style={{WebkitOverflowScrolling:'touch'}}>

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

          {/* Family Mode Toggle */}
          <div className="mt-8 px-2 relative group">
            <button
              onClick={() => {
                if (!familyMode) {
                  setIsSituationSelectorOpen(true);
                } else {
                  setFamilyMode(false);
                  setFamilySituation('');
                }
              }}
              className={`w-full flex items-center justify-between p-3 rounded-2xl transition-all duration-300 border ${familyMode ? 'bg-indigo-500/10 border-indigo-500/30 shadow-lg shadow-indigo-500/10' : 'border-transparent hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-3">
                <div className={`relative w-9 h-9 rounded-xl overflow-hidden flex-shrink-0 ${familyMode ? 'bg-indigo-500/30 shadow-[0_0_10px_rgba(99,102,241,0.3)]' : 'bg-gradient-to-br from-blue-500/40 to-indigo-500/20 border border-blue-500/20'}`}>
                  <Image src="/Family.png" alt="Family Mode" fill sizes="36px" className="object-cover opacity-90 hover:opacity-100 transition-opacity" />
                </div>
                <div className="flex flex-col items-start text-left">
                  <div className="flex items-center gap-2">
                    <span className={`font-medium text-sm tracking-wide ${familyMode ? 'text-indigo-200' : 'text-gray-400'}`}>Family Mode</span>
                    {userPlan === 'FREE' && (
                      <span className="text-[9px] bg-purple-500/20 text-purple-300 px-1.5 py-0.5 rounded uppercase tracking-wider font-bold">Pro</span>
                    )}
                  </div>
                  {familyMode && (
                    <span className="text-[10px] text-indigo-400/70 text-left leading-tight mt-0.5">
                      {familySituations.find(s => s.id === familySituation)?.emoji} {familySituations.find(s => s.id === familySituation)?.label}
                    </span>
                  )}
                </div>
              </div>
            </button>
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
      <div className="flex-1 flex flex-col relative bg-[#0a0710] min-h-0 overflow-hidden">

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

          {/* Mobile Family Mode Toggle */}
          <button
            onClick={() => {
              if (!familyMode) {
                setIsSituationSelectorOpen(true);
              } else {
                setFamilyMode(false);
                setFamilySituation('');
              }
            }}
            className={`flex flex-col items-center gap-1 ${familyMode ? 'opacity-100 scale-105 transition-transform' : 'opacity-50 hover:opacity-80 transition-opacity'}`}
          >
            <div className={`relative w-10 h-10 rounded-full overflow-hidden bg-gradient-to-br from-blue-500/40 to-indigo-500/20 border-2 ${familyMode ? 'border-indigo-400/60 shadow-[0_0_15px_rgba(99,102,241,0.2)]' : 'border-transparent'}`}>
              <Image
                src="/Family.png"
                alt="Family Mode"
                fill
                sizes="40px"
                className="object-cover opacity-90"
              />
            </div>
            <div className="flex flex-col items-center leading-none">
              <span className="text-[10px] font-medium tracking-wide text-gray-300">Family</span>
              {userPlan === 'FREE' && (
                <span className="text-[7px] bg-purple-500/30 text-purple-200 px-1 rounded-sm uppercase font-bold mt-0.5">Pro</span>
              )}
            </div>
          </button>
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
        <div className="flex-1 min-h-0 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 z-10 custom-scrollbar scroll-smooth">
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
                    className={`max-w-[92%] sm:max-w-[85%] md:max-w-[75%] lg:max-w-[70%] rounded-[1.2rem] md:rounded-[1.5rem] px-4 py-3 md:px-6 md:py-4 shadow-sm ${m.role === 'user'
                      ? 'bg-gradient-to-br from-purple-600 to-indigo-600 text-white rounded-br-sm shadow-purple-900/20'
                      : 'bg-white/[0.04] border border-white/[0.05] text-gray-200 rounded-tl-sm backdrop-blur-md hover:bg-white/[0.06] transition-colors'
                      }`}
                  >
                    <p className="whitespace-pre-wrap leading-relaxed text-sm sm:text-[15px] md:text-base font-light tracking-wide">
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

        {/* Family Mode Banner + Quick Actions (shown above input when active) */}
        {familyMode && (
          <div className="shrink-0 z-10 px-0">
            {/* Active situation banner */}
            <div className="mx-3 sm:mx-4 md:mx-8 mb-1.5 flex items-center gap-2 px-3 py-2 bg-indigo-950/60 border border-indigo-500/25 rounded-xl backdrop-blur-sm">
              <span className="text-base shrink-0">{familySituations.find(s => s.id === familySituation)?.emoji || '💜'}</span>
              <div className="flex-1 min-w-0">
                <p className="text-xs sm:text-sm font-bold text-indigo-100 tracking-wide leading-tight truncate">
                  Family Mode: {familySituations.find(s => s.id === familySituation)?.label}
                </p>
                <p className="text-[10px] text-indigo-300/70 truncate leading-tight">
                  {familySituations.find(s => s.id === familySituation)?.desc}
                </p>
              </div>
              <button
                onClick={() => { setFamilyMode(false); setFamilySituation(''); }}
                className="text-indigo-400/40 hover:text-indigo-300 transition-colors p-1 shrink-0"
                title="Disable Family Mode"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
            {/* Situation-specific quick actions — horizontally scrollable strip */}
            <div className="flex gap-2 px-3 sm:px-4 md:px-8 pb-1.5 overflow-x-auto custom-scrollbar">
              {(() => {
                const actions = getFamilyQuickActions(familySituation);
                return [
                  { text: actions.q1, icon: <HeartHandshake className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />, color: 'indigo' },
                  { text: actions.q2, icon: <HelpCircle className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />, color: 'pink' },
                  ...(actions.q3 ? [{ text: actions.q3, icon: <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />, color: 'purple' }] : [])
                ].map((action, i) => (
                  <button
                    key={i}
                    onClick={() => handleQuickAction(action.text)}
                    className={`whitespace-nowrap px-3 sm:px-4 py-1.5 sm:py-2 bg-${action.color}-500/10 hover:bg-${action.color}-500/20 text-${action.color}-300 border border-${action.color}-500/20 rounded-full text-xs sm:text-sm font-medium tracking-wide flex items-center gap-1.5 transition-colors shrink-0`}
                  >
                    {action.icon}
                    <span className="max-w-[160px] sm:max-w-[200px] md:max-w-xs truncate">{action.text}</span>
                  </button>
                ));
              })()}
            </div>
          </div>
        )}

        <div className="px-3 pb-3 pt-2 sm:p-4 safe-area-bottom md:px-8 md:pb-8 bg-gradient-to-t from-[#0a0710] via-[#0a0710] to-transparent z-10 shrink-0 relative">
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 md:gap-3 max-w-4xl mx-auto relative bg-white/[0.04] backdrop-blur-3xl border border-white/10 rounded-[1.5rem] md:rounded-[2rem] p-1.5 md:p-2 pl-4 md:pl-6 focus-within:border-purple-500/50 focus-within:bg-white/[0.08] transition-all duration-300 shadow-2xl shadow-black/80 h-[4.5rem]"
            style={{ overflow: 'hidden' }}
          >
            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend({ preventDefault: () => {} } as any);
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

      {/* Family Situation Selector Modal */}
      <AnimatePresence>
        {isSituationSelectorOpen && (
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
              className="bg-[#120a1c] border border-indigo-500/30 w-full max-w-lg rounded-[2rem] overflow-hidden shadow-2xl shadow-indigo-900/20 flex flex-col max-h-[80vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-3">
                  <div className="relative w-10 h-10 rounded-xl overflow-hidden flex-shrink-0 bg-gradient-to-br from-blue-500/40 to-indigo-500/20 border border-blue-500/30">
                    <Image src="/Family.png" alt="Family" fill sizes="40px" className="object-cover opacity-90" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-white tracking-tight">Family & Relationship Mode</h3>
                    <p className="text-xs text-indigo-200/60">Select your current situation</p>
                  </div>
                </div>
                <button onClick={() => setIsSituationSelectorOpen(false)} className="p-2 text-gray-400 hover:text-white">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4 overflow-y-auto custom-scrollbar grid grid-cols-1 md:grid-cols-2 gap-3">
                {familySituations.map(sit => (
                  <button
                    key={sit.id}
                    onClick={() => handleFamilySituationSelect(sit.id)}
                    className={`p-4 bg-white/[0.03] hover:bg-indigo-500/10 border rounded-2xl text-left transition-all flex items-start gap-3 ${
                      familySituation === sit.id
                        ? 'border-indigo-500/50 bg-indigo-500/10'
                        : 'border-white/5 hover:border-indigo-500/30'
                    }`}
                  >
                    <span className="text-2xl shrink-0 mt-0.5">{sit.emoji}</span>
                    <div>
                      <p className="text-sm font-semibold text-white/90">{sit.label}</p>
                      <p className="text-xs text-gray-400 mt-0.5 leading-snug">{sit.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="p-4 bg-indigo-950/30 border-t border-white/5 shrink-0">
                <p className="text-xs text-center font-medium text-indigo-300 flex items-center justify-center gap-2">
                  <ShieldAlert className="w-4 h-4" /> Your conversation stays fully private.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Daily Limit Popup */}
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

                <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">
                  {(error && error.toLowerCase().includes('family')) ? 'Premium Feature' : 'Daily Limit Reached'}
                </h3>
                <p className="text-purple-200/80 mb-8 leading-relaxed text-sm">
                  {error || "You've used all your free chat time for today. Upgrade your plan to get more time and access all personas."}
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
