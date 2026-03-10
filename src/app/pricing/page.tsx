'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, X, Zap, Crown, Loader2, Sparkles, Bell } from 'lucide-react';
import Link from 'next/link';

// ─────────────────────────────────────────────────────────────
//  Coming‑Soon Modal
// ─────────────────────────────────────────────────────────────
function ComingSoonModal({ onClose }: { onClose: () => void }) {
  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black/70 backdrop-blur-sm"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        />

        {/* Card */}
        <motion.div
          className="relative bg-[#13092a] border border-purple-500/40 rounded-3xl p-10 max-w-md w-full text-center shadow-2xl shadow-purple-900/50 overflow-hidden"
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0, y: 30 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
        >
          {/* Glow blobs */}
          <div className="absolute -top-16 -left-16 w-48 h-48 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute -bottom-16 -right-16 w-48 h-48 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-gray-500 hover:text-white transition-colors"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Icon */}
          <div className="flex items-center justify-center mb-6">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-500/30 to-indigo-500/30 border border-purple-400/30 flex items-center justify-center">
                <Sparkles className="w-9 h-9 text-purple-300" />
              </div>
              {/* Orbiting dot */}
              <motion.div
                className="absolute top-1 right-1 w-3 h-3 rounded-full bg-purple-400"
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                style={{ transformOrigin: '-26px 26px' }}
              />
            </div>
          </div>

          <h2 className="text-2xl font-extrabold text-white mb-2 tracking-tight">
            Plans Coming Soon 🚀
          </h2>
          <p className="text-purple-200/80 text-sm leading-relaxed mb-8">
            We're putting the finishing touches on our subscription plans. Paid access will be available very soon — stay tuned for something special!
          </p>

          {/* Divider */}
          <div className="border-t border-white/10 mb-6" />

          <div className="flex items-center justify-center gap-2 text-sm text-purple-300 mb-6">
            <Bell className="w-4 h-4" />
            <span>We'll notify you the moment it's ready.</span>
          </div>

          <button
            onClick={onClose}
            className="w-full py-3.5 rounded-xl font-bold text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 transition-all shadow-lg shadow-purple-500/30"
          >
            Got it, I'll wait!
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─────────────────────────────────────────────────────────────
//  Main Pricing Page
// ─────────────────────────────────────────────────────────────
export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [loading, setLoading] = useState<string | null>(null);
  const [showComingSoon, setShowComingSoon] = useState(false);

  // Set to "true" in your .env once Razorpay credentials are ready:
  //   NEXT_PUBLIC_RAZORPAY_ENABLED=true
  const razorpayEnabled =
    process.env.NEXT_PUBLIC_RAZORPAY_ENABLED === 'true';

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user/profile');
        if (res.ok) {
          const data = await res.json();
          setCurrency(data.country === 'India' ? 'INR' : 'USD');
        } else {
          setCurrency('USD');
        }
      } catch {
        setCurrency('USD');
      }
    };
    fetchProfile();
  }, []);

  const handlePayment = async (plan: 'CORE' | 'PRO') => {
    // ── Guard: show coming‑soon modal if Razorpay isn't configured yet ──
    if (!razorpayEnabled) {
      setShowComingSoon(true);
      return;
    }

    setLoading(plan);
    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, duration: isAnnual ? 'annual' : 'monthly', currency }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.order.amount,
        currency: data.order.currency,
        name: 'InnerHug',
        description: `${plan} Plan Subscription`,
        order_id: data.order.id,
        handler: async function (response: any) {
          const verifyRes = await fetch('/api/payment/verify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              plan: data.plan,
              duration: data.duration,
            }),
          });
          if (verifyRes.ok) {
            window.location.href = '/dashboard';
          } else {
            alert('Payment verification failed. Please contact support.');
          }
        },
        prefill: { name: 'User', email: 'user@example.com' },
        theme: { color: '#8b5cf6' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      alert(error.message || 'Payment initiation failed');
    } finally {
      setLoading(null);
    }
  };

  const calculatePrice = (baseINR: number, baseUSD: number) => {
    let price = currency === 'INR' ? baseINR : baseUSD;
    if (isAnnual) price = price * 12 * 0.9;
    return currency === 'INR' ? `₹${price.toFixed(0)}` : `$${price.toFixed(2)}`;
  };

  return (
    <div className="min-h-screen bg-[#0a0612] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      {razorpayEnabled && (
        <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      )}

      {/* Coming‑Soon Modal */}
      {showComingSoon && <ComingSoonModal onClose={() => setShowComingSoon(false)} />}

      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <Link href="/dashboard" className="text-purple-400 hover:text-white mb-6 inline-block font-medium">
            &larr; Back to Dashboard
          </Link>
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-4">
            Invest in your{' '}
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-indigo-400">
              Peace of Mind
            </span>
          </h1>
          <p className="text-xl text-purple-200 max-w-2xl mx-auto border-b border-white/10 pb-8">
            Choose a plan that fits your needs. Get unconditional support anytime, anywhere.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mt-8">
            <div className="flex items-center gap-3">
              <span className={`text-sm font-medium ${!isAnnual ? 'text-white' : 'text-gray-400'}`}>Monthly</span>
              <button
                onClick={() => setIsAnnual(!isAnnual)}
                className="w-14 h-7 bg-white/10 border border-white/20 rounded-full relative transition-colors focus:outline-none focus:ring-2 focus:ring-purple-500"
              >
                <motion.div
                  initial={false}
                  animate={{ x: isAnnual ? 28 : 2 }}
                  className="w-6 h-6 bg-purple-500 rounded-full shadow-md"
                />
              </button>
              <span className={`text-sm font-medium flex items-center gap-1 ${isAnnual ? 'text-white' : 'text-gray-400'}`}>
                Annual{' '}
                <span className="text-[10px] bg-green-500/20 text-green-400 px-1.5 py-0.5 rounded ml-1">
                  SAVE 10%
                </span>
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Starter */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm relative flex flex-col hover:border-white/20 transition-all">
            <h3 className="text-2xl font-bold text-white mb-2">Starter</h3>
            <p className="text-gray-400 text-sm mb-6 flex-1">Basic support whenever you need a quick chat.</p>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-white">Free</span>
              <span className="text-gray-400">/forever</span>
            </div>
            <ul className="space-y-4 mb-8 text-sm">
              <li className="flex items-center gap-3 text-gray-300">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Access to <strong>Buddy</strong> persona</span>
              </li>
              <li className="flex items-center gap-3 text-gray-300">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span><strong>9 mins</strong> of chat time per day</span>
              </li>
              <li className="flex items-center gap-3 text-gray-300">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Daily mood tracking checkups</span>
              </li>
              <li className="flex items-center gap-3 text-gray-500 line-through">
                <X className="w-5 h-5 shrink-0" />
                <span>Access to Sage & Mother personas</span>
              </li>
            </ul>
            <button disabled className="w-full py-4 rounded-xl font-bold text-gray-400 bg-white/5 cursor-not-allowed">
              Current Plan
            </button>
          </div>

          {/* Core */}
          <div className="bg-gradient-to-b from-purple-900/40 to-indigo-900/20 border border-purple-500/50 rounded-3xl p-8 backdrop-blur-md relative flex flex-col transform md:-translate-y-4 shadow-2xl shadow-purple-500/20">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1">
              <Zap className="w-3 h-3" /> Most Popular
            </div>
            <h3 className="text-2xl font-bold text-white mb-2">Core</h3>
            <p className="text-purple-200 text-sm mb-6 flex-1">For those who need varied perspectives and more time.</p>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-white">{calculatePrice(199, 5.99)}</span>
              <span className="text-purple-300">/{isAnnual ? 'yr' : 'mo'}</span>
            </div>
            <ul className="space-y-4 mb-8 text-sm">
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Access to <strong>All 3 Personas</strong> (Buddy, Sage, Mother)</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Up to <strong>3 hours</strong> of chat time per day</span>
              </li>
              <li className="flex items-center gap-3 text-white">
                <Check className="w-5 h-5 text-purple-400 shrink-0" />
                <span>Full mood history & tracking</span>
              </li>
            </ul>
            <button
              onClick={() => handlePayment('CORE')}
              disabled={loading === 'CORE'}
              className="w-full py-4 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2"
            >
              {loading === 'CORE' && <Loader2 className="w-5 h-5 animate-spin" />}
              Upgrade to Core
            </button>
          </div>

          {/* Pro */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm relative flex flex-col hover:border-indigo-500/30 transition-all">
            <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
            <p className="text-gray-400 text-sm mb-6 flex-1">Unlimited access for unrestricted peace of mind.</p>
            <div className="mb-8">
              <span className="text-4xl font-extrabold text-white">{calculatePrice(399, 9.99)}</span>
              <span className="text-gray-400">/{isAnnual ? 'yr' : 'mo'}</span>
            </div>
            <ul className="space-y-4 mb-8 text-sm">
              <li className="flex items-center gap-3 text-gray-200">
                <Crown className="w-5 h-5 text-yellow-500 shrink-0" />
                <span><strong>Unlimited</strong> chat time per day</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Access to <strong>All 3 Personas</strong></span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Priority response times</span>
              </li>
            </ul>
            <button
              onClick={() => handlePayment('PRO')}
              disabled={loading === 'PRO'}
              className="w-full py-4 rounded-xl font-bold text-white bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
            >
              {loading === 'PRO' && <Loader2 className="w-5 h-5 animate-spin" />}
              Upgrade to Pro
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}