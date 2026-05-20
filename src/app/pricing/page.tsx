'use client';

import { useState, useEffect } from 'react';
import Script from 'next/script';
import { motion } from 'framer-motion';
import { Crown, Check, Zap, X, Loader2, MessageCircle, Image as ImageIcon, Gift, RotateCcw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function PricingPage() {
  const [isAnnual, setIsAnnual] = useState(false);
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');
  const [loading, setLoading] = useState<string | null>(null);
  const [trialLoading, setTrialLoading] = useState<string | null>(null);
  const [pageLoading, setPageLoading] = useState(true);
  const [userEmail, setUserEmail] = useState<string>('user@example.com');
  const [userName, setUserName] = useState<string>('User');
  const [userPlan, setUserPlan] = useState<string | null>(null);
  const [freeTrialUsed, setFreeTrialUsed] = useState<boolean>(false);
  const [freeTrialPlan, setFreeTrialPlan] = useState<string | null>(null);
  const [freeTrialEndsAt, setFreeTrialEndsAt] = useState<string | null>(null);
  const [coupon, setCoupon] = useState<{ code: string, discountPercentage: number } | null>(null);
  const [couponInput, setCouponInput] = useState('');
  const [couponError, setCouponError] = useState('');
  const [isApplyingCoupon, setIsApplyingCoupon] = useState(false);
  const [showCouponInputFor, setShowCouponInputFor] = useState<'CORE' | 'PRO' | null>(null);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  const detectCurrencyFallback = (): 'INR' | 'USD' => {
    if (typeof window === 'undefined') return 'USD';

    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') return 'INR';

    try {
      const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
      if (tz.includes('Kolkata')) return 'INR';
    } catch {
      // Ignore Intl errors and keep default fallback
    }

    return 'USD';
  };

  useEffect(() => {
    setIsMounted(true);
    const fetchProfile = async () => {
      try {
        const res = await fetch('/api/user/profile', { credentials: 'include' });
        if (res.ok) {
          const data = await res.json();
          const resolvedCurrency = data.country === 'India' ? 'INR' : detectCurrencyFallback();
          setCurrency(resolvedCurrency);
          setUserEmail(data.email || 'user@example.com');
          setUserName(data.name || 'User');
          setUserPlan(data.plan || 'FREE');
          setFreeTrialUsed(data.freeTrialUsed || false);
          setFreeTrialPlan(data.freeTrialPlan || null);
          setFreeTrialEndsAt(data.freeTrialEndsAt || null);
          setPageLoading(false);
        } else {
          // If not logged in, redirect to login page
          router.push('/login?redirect=/pricing');
        }
      } catch (err) {
        // Fallback for network errors
        router.push('/login?redirect=/pricing');
      }
    };
    fetchProfile();
  }, [router]);

  const applyCoupon = async () => {
    if (!couponInput.trim()) return;
    setIsApplyingCoupon(true);
    setCouponError('');
    try {
      const res = await fetch('/api/coupon', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: couponInput }),
      });
      const data = await res.json();
      if (res.ok && data.coupon) {
        setCoupon(data.coupon);
        setCouponInput('');
      } else {
        setCouponError(data.error || 'Invalid coupon');
        setCoupon(null);
      }
    } catch (err) {
      setCouponError('Failed to apply coupon');
      setCoupon(null);
    } finally {
      setIsApplyingCoupon(false);
    }
  };

  const removeCoupon = () => {
    setCoupon(null);
    setCouponError('');
  };

  useEffect(() => {
    if (userPlan === 'PRO') {
      router.push('/dashboard');
    }
  }, [userPlan, router]);

  // ─── Determine trial state ─────────────────────────────────────────────────
  const isOnActiveTrial = userPlan !== 'FREE' && !!freeTrialPlan && !!freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date();
  const canResumeTrial = userPlan === 'FREE' && !!freeTrialPlan && freeTrialUsed && !!freeTrialEndsAt && new Date(freeTrialEndsAt) > new Date();
  const canStartNewTrial = !freeTrialUsed && userPlan === 'FREE';

  // ─── Start or Resume Free Trial ────────────────────────────────────────────
  const handleStartTrial = async (plan: 'CORE' | 'PRO', isResume: boolean = false) => {
    setTrialLoading(plan);
    try {
      // Step 1: Create subscription on server (does NOT upgrade user)
      const res = await fetch('/api/payment/start-trial', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan, duration: isAnnual ? 'annual' : 'monthly', isResume }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Step 2: Open Razorpay checkout for mandate authentication
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: data.subscriptionId,
        name: 'InnerHug',
        description: isResume ? `Resume ${plan} Trial` : `${plan} Plan — 7-Day Free Trial`,
        handler: async function (response: any) {
          // Step 3: Payment succeeded — verify on server to activate trial
          try {
            const verifyRes = await fetch('/api/payment/verify-trial', {
              method: 'POST',
              credentials: 'include',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_subscription_id: response.razorpay_subscription_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });
            if (verifyRes.ok) {
              window.location.href = '/dashboard';
            } else {
              const errData = await verifyRes.json();
              alert(errData.error || 'Trial verification failed. Please contact support.');
            }
          } catch (e) {
            alert('Trial verification failed. Please contact support.');
          }
        },
        prefill: {
          name: userName,
          email: userEmail,
        },
        theme: { color: '#059669' },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error: any) {
      alert(error.message || 'Failed to start free trial');
    } finally {
      setTrialLoading(null);
    }
  };

  // ─── Direct Payment (existing flow) ────────────────────────────────────────
  const handlePayment = async (plan: 'CORE' | 'PRO') => {
    setLoading(plan);
    try {
      const res = await fetch('/api/payment/create-order', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ plan, duration: isAnnual ? 'annual' : 'monthly', currency, couponCode: coupon?.code }),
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
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
            },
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
        prefill: {
          name: userName,
          email: userEmail,
        },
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

  const calculatePrice = (baseINR: number, baseUSD: number, plan: 'CORE' | 'PRO') => {
    let price = currency === 'INR' ? baseINR : baseUSD;
    if (isAnnual) price = price * 12 * 0.9;
    if (coupon && showCouponInputFor === plan) {
      price = price * (1 - coupon.discountPercentage / 100);
    }
    return currency === 'INR' ? `₹${price.toFixed(0)}` : `$${price.toFixed(2)}`;
  };

  // Remaining trial days (for resume badge)
  const trialDaysLeft = freeTrialEndsAt ? Math.max(0, Math.ceil((new Date(freeTrialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))) : 0;

  // ─── Trial button + disclaimer for a specific plan card ───────────────────
  const renderTrialButton = (plan: 'CORE' | 'PRO') => {
    // International users: free trial not available — show message with discount coupon
    if (currency === 'USD') {
      return (
        <div className="flex flex-col gap-2 w-full">
          <div className="w-full rounded-xl border border-amber-500/30 bg-amber-500/8 px-4 py-3 flex flex-col gap-1.5">
            <p className="text-amber-300 text-[12px] font-semibold flex items-center gap-1.5">
              <span>⚠️</span> Free trial not available in your country
            </p>
            <p className="text-gray-400 text-[11px] leading-snug">
              Purchase directly and use coupon{' '}
              <button
                onClick={() => {
                  navigator.clipboard?.writeText('EARLY30');
                  setShowCouponInputFor(plan);
                  setCouponInput('EARLY30');
                }}
                className="font-mono font-bold text-emerald-400 bg-emerald-500/15 px-1.5 py-0.5 rounded hover:bg-emerald-500/25 transition-colors cursor-pointer"
                title="Click to copy"
              >
                EARLY30
              </button>{' '}
              for <span className="text-emerald-400 font-semibold">30% off</span> your first purchase.
            </p>
          </div>
        </div>
      );
    }

    if (canResumeTrial && freeTrialPlan === plan) {
      return (
        <div className="flex flex-col gap-1">
          <button
            onClick={() => handleStartTrial(plan, true)}
            disabled={trialLoading === plan}
            className="w-full py-3 rounded-xl font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 transition-all text-sm flex items-center justify-center gap-2"
          >
            {trialLoading === plan ? <Loader2 className="w-4 h-4 animate-spin" /> : <RotateCcw className="w-4 h-4" />}
            Resume trial · {trialDaysLeft}d left
          </button>
          <p className="text-center text-[11px] text-gray-500 leading-snug px-1">
            Auto-charged after trial ends · Cancel anytime
          </p>
        </div>
      );
    }
    if (canStartNewTrial) {
      return (
        <div className="flex flex-col gap-1">
          <button
            onClick={() => handleStartTrial(plan)}
            disabled={trialLoading === plan}
            className="w-full py-3 rounded-xl font-semibold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 hover:bg-emerald-500/20 transition-all text-sm flex items-center justify-center gap-2"
          >
            {trialLoading === plan ? <Loader2 className="w-4 h-4 animate-spin" /> : <Gift className="w-3.5 h-3.5" />}
            Try free for 7 days
          </button>
          <p className="text-center text-[11px] text-gray-500 leading-snug px-1">
            Auto-charged after trial ends · Cancel anytime
          </p>
        </div>
      );
    }
    return null;
  };


  return (
    <div className="min-h-screen bg-[#0a0612] text-white py-12 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />

      {pageLoading && (
        <div className="fixed inset-0 z-[100] bg-[#0a0612] flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-10 h-10 animate-spin text-purple-500" />
            <p className="text-purple-200/60 font-medium animate-pulse">Entering Sanctuary...</p>
          </div>
        </div>
      )}

      {/* Background Gradients */}
      <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-purple-900/20 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/20 blur-[120px] pointer-events-none"></div>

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
          {/* Starter Plan */}
          {userPlan !== 'CORE' && userPlan !== 'PRO' && (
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
                <li className="flex items-center gap-3 text-gray-300">
                  <MessageCircle className="w-5 h-5 text-green-400 shrink-0" />
                  <span><strong>40-word</strong> limit for Community Posts</span>
                </li>
                <li className="flex items-center gap-3 text-gray-500 line-through">
                  <ImageIcon className="w-5 h-5 shrink-0" />
                  <span>Media Uploads in Community</span>
                </li>
                <li className="flex items-center gap-3 text-gray-500 line-through">
                  <X className="w-5 h-5 shrink-0" />
                  <span>Access to Sage & Mother personas</span>
                </li>
                <li className="flex items-center gap-3 text-gray-500 line-through">
                  <X className="w-5 h-5 shrink-0" />
                  <span>Access to <strong>Family Mode</strong></span>
                </li>
              </ul>
              <button disabled className="w-full py-4 rounded-xl font-bold text-gray-400 bg-white/5 cursor-not-allowed">
                Current Plan
              </button>
            </div>
          )}

          {/* Core Plan */}
          {userPlan !== 'CORE' && userPlan !== 'PRO' && (
            <div className="bg-gradient-to-b from-purple-900/40 to-indigo-900/20 border border-purple-500/50 rounded-3xl p-8 backdrop-blur-md relative flex flex-col transform md:-translate-y-4 shadow-2xl shadow-purple-500/20">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-indigo-500 text-white text-xs font-bold px-4 py-1.5 rounded-full uppercase tracking-wider flex items-center gap-1">
                <Zap className="w-3 h-3" /> Most Popular
              </div>
              <h3 className="text-2xl font-bold text-white mb-2">Core</h3>
              <p className="text-purple-200 text-sm mb-6 flex-1">For those who need varied perspectives and more time.</p>
              <div className="mb-6 relative">
                <span className="text-4xl font-extrabold text-white">{calculatePrice(199, 5.99, 'CORE')}</span>
                <span className="text-purple-300">/{isAnnual ? 'yr' : 'mo'}</span>

                {/* 7-day free trial small badge — India only */}
                {currency === 'INR' && (canStartNewTrial || (canResumeTrial && freeTrialPlan === 'CORE')) && (
                  <span className="ml-2 text-[10px] font-semibold text-emerald-400/80 bg-emerald-500/10 px-2 py-0.5 rounded-md align-middle">
                    {canResumeTrial ? `${trialDaysLeft}d trial left` : '7-day free trial'}
                  </span>
                )}

                {/* Coupon Section */}
                {isMounted && (
                  <div className="mt-3">
                    {!coupon && showCouponInputFor !== 'CORE' && (
                      <button onClick={() => { setShowCouponInputFor('CORE'); setCouponError(''); }} className="text-sm font-medium text-purple-400 hover:text-purple-300 transition-colors border-b border-purple-500/30 border-dashed pb-0.5">
                        + Add coupon
                      </button>
                    )}

                    {!coupon && showCouponInputFor === 'CORE' && (
                      <div className="mt-2 text-sm flex flex-col gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="text"
                            placeholder="Enter code"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                            className="bg-black/20 border border-purple-500/30 rounded-lg px-3 py-1.5 text-white placeholder-purple-300/50 focus:outline-none focus:border-purple-400 w-full uppercase"
                          />
                          <button onClick={applyCoupon} disabled={isApplyingCoupon || !couponInput.trim()} className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors">
                            {isApplyingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                          </button>
                        </div>
                        {couponError && <p className="text-red-400 text-xs">{couponError}</p>}
                      </div>
                    )}

                    {coupon && showCouponInputFor === 'CORE' && (
                      <div className="mt-2 text-xs font-medium text-green-400 flex items-center justify-between bg-green-500/10 border border-green-500/20 px-3 py-2 rounded-lg backdrop-blur-sm relative">
                        <span>Coupon <span className="font-mono bg-green-500/20 px-1 rounded mx-0.5 text-white">{coupon.code}</span> applied: {coupon.discountPercentage}% OFF</span>
                        <button onClick={removeCoupon} className="text-gray-400 hover:text-white p-0.5 ml-1 transition-colors z-20" title="Remove coupon">
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                )}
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
                  <span><strong>Family Mode</strong> access (30 mins/day)</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <Check className="w-5 h-5 text-purple-400 shrink-0" />
                  <span>Full mood history & tracking</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <MessageCircle className="w-5 h-5 text-purple-400 shrink-0" />
                  <span><strong>150-word</strong> limit for Community Posts</span>
                </li>
                <li className="flex items-center gap-3 text-white">
                  <ImageIcon className="w-5 h-5 text-purple-400 shrink-0" />
                  <span><strong>Image & Video</strong> Uploads in Community</span>
                </li>
              </ul>

              {/* Buttons */}
              <div className="space-y-2.5 mt-auto">
                <button
                  onClick={() => handlePayment('CORE')}
                  disabled={loading === 'CORE'}
                  className="w-full py-4 rounded-xl font-bold text-white bg-purple-600 hover:bg-purple-500 transition-colors shadow-lg shadow-purple-500/30 flex items-center justify-center gap-2"
                >
                  {loading === 'CORE' && <Loader2 className="w-5 h-5 animate-spin" />}
                  Upgrade to Core
                </button>
                {renderTrialButton('CORE')}
              </div>
            </div>
          )}

          {/* Pro Plan */}
          <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm relative flex flex-col hover:border-indigo-500/30 transition-all">
            <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
            <p className="text-gray-400 text-sm mb-6 flex-1">Unlimited access for unrestricted peace of mind.</p>
            <div className="mb-6 relative">
              <span className="text-4xl font-extrabold text-white">{calculatePrice(399, 9.99, 'PRO')}</span>
              <span className="text-gray-400">/{isAnnual ? 'yr' : 'mo'}</span>

              {/* 7-day free trial small badge — India only */}
              {currency === 'INR' && (canStartNewTrial || (canResumeTrial && freeTrialPlan === 'PRO')) && (
                <span className="ml-2 text-[10px] font-semibold text-emerald-400/80 bg-emerald-500/10 px-2 py-0.5 rounded-md align-middle">
                  {canResumeTrial ? `${trialDaysLeft}d trial left` : '7-day free trial'}
                </span>
              )}

              {/* Coupon Section */}
              {isMounted && (
                <div className="mt-3">
                  {!coupon && showCouponInputFor !== 'PRO' && (
                    <button onClick={() => { setShowCouponInputFor('PRO'); setCouponError(''); }} className="text-sm font-medium text-indigo-400 hover:text-indigo-300 transition-colors border-b border-indigo-500/30 border-dashed pb-0.5">
                      + Add coupon
                    </button>
                  )}

                  {!coupon && showCouponInputFor === 'PRO' && (
                    <div className="mt-2 text-sm flex flex-col gap-2">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="Enter code"
                          value={couponInput}
                          onChange={(e) => setCouponInput(e.target.value)}
                          className="bg-black/20 border border-indigo-500/30 rounded-lg px-3 py-1.5 text-white placeholder-indigo-300/50 focus:outline-none focus:border-indigo-400 w-full uppercase"
                        />
                        <button onClick={applyCoupon} disabled={isApplyingCoupon || !couponInput.trim()} className="bg-white/10 hover:bg-white/20 disabled:opacity-50 text-white px-3 py-1.5 rounded-lg font-medium transition-colors border border-white/10">
                          {isApplyingCoupon ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply'}
                        </button>
                      </div>
                      {couponError && <p className="text-red-400 text-xs">{couponError}</p>}
                    </div>
                  )}

                  {coupon && showCouponInputFor === 'PRO' && (
                    <div className="mt-2 text-xs font-medium text-green-400 flex items-center justify-between bg-green-500/10 border border-green-500/20 px-3 py-2 rounded-lg backdrop-blur-sm relative">
                      <span>Coupon <span className="font-mono bg-green-500/20 px-1 rounded mx-0.5 text-white">{coupon.code}</span> applied: {coupon.discountPercentage}% OFF</span>
                      <button onClick={removeCoupon} className="text-gray-400 hover:text-white p-0.5 ml-1 transition-colors z-20" title="Remove coupon">
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  )}
                </div>
              )}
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
                <span><strong>Family Mode</strong> access (3 hrs/day)</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <Check className="w-5 h-5 text-green-400 shrink-0" />
                <span>Priority response times</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <MessageCircle className="w-5 h-5 text-green-400 shrink-0" />
                <span><strong>Unlimited words</strong> for Community Posts</span>
              </li>
              <li className="flex items-center gap-3 text-gray-200">
                <ImageIcon className="w-5 h-5 text-green-400 shrink-0" />
                <span><strong>Image & Video</strong> Uploads in Community</span>
              </li>
            </ul>

            {/* Buttons */}
            <div className="space-y-2.5 mt-auto">
              <button
                onClick={() => handlePayment('PRO')}
                disabled={loading === 'PRO'}
                className="w-full py-4 rounded-xl font-bold text-white bg-white/10 hover:bg-white/20 transition-colors flex items-center justify-center gap-2"
              >
                {loading === 'PRO' && <Loader2 className="w-5 h-5 animate-spin" />}
                Upgrade to Pro
              </button>
              {renderTrialButton('PRO')}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}