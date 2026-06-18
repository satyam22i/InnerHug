'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, KeyRound, Loader2, User, Calendar, Lock, ArrowRight, ArrowLeft, Globe } from 'lucide-react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';

type AuthStep = 'email' | 'login' | 'signup' | 'otp' | 'forgot' | 'reset_otp' | 'new_password' | 'complete_profile';

export default function AuthForm() {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<AuthStep>('email');

  // Form Data
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState<'male' | 'female' | 'other' | ''>('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    if (!searchParams) return;
    const urlError = searchParams.get('error');
    const urlStep = searchParams.get('step');

    if (urlError) {
      if (urlError === 'OAuth_Error') {
        setError('Google Authentication Failed. Please try again.');
      } else {
        setError(urlError.replace(/_/g, ' '));
      }
    }

    if (urlStep === 'complete_profile') {
      setStep('complete_profile');
      setSuccessMsg('Google login successful! Please complete your profile.');
    }
  }, [searchParams]);

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError(''); setSuccessMsg('');

    try {
      const res = await fetch('/api/auth/check-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error);

      if (data.exists) {
        setSuccessMsg('Email already exists. Please log in.');
        setStep('login');
      } else {
        setSuccessMsg('Welcome! Please sign up to continue.');
        setStep('signup');
      }
    } catch (err: any) {
      setError(err.message || 'Failed to check email');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const redirect = searchParams?.get('redirect') || '/dashboard';
      window.location.href = redirect;
    } catch (err: any) {
      setError(err.message || 'Failed to login. Please check credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      const formattedDob = age.split('-').reverse().join('');
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, name, dob: formattedDob, password, gender }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Record consent (date + time + IP stored server-side)
      fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          policyVersion: '2026-06-18',
          consentType: 'signup_checkbox',
        }),
      }).catch(() => {}); // fire-and-forget

      setSuccessMsg('OTP sent to your email.');
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Failed to start signup process.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifySignupOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      const res = await fetch('/api/auth/verify-signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const redirect = searchParams?.get('redirect') || '/chat';
      window.location.href = redirect;
    } catch (err: any) {
      setError(err.message || 'Failed to verify OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setLoading(true); setError(''); setSuccessMsg('');
    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg('Password reset OTP sent to your email.');
      setStep('reset_otp');
    } catch (err: any) {
      setError(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetOTP = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length === 6) {
      setStep('new_password');
      setSuccessMsg('OTP Confirmed. Create a new password.');
      setError('');
    } else {
      setError('Please enter a valid 6-digit OTP');
    }
  };

  const handleNewPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg('Password reset successfully. You can now log in.');
      setPassword('');
      setStep('login');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true); setError('');

    try {
      const formattedDob = age.split('-').reverse().join('');
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dob: formattedDob, gender }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Record consent for Google signup (user is now logged in)
      fetch('/api/consent', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          policyVersion: '2026-06-18',
          consentType: 'google_signup',
        }),
      }).catch(() => {}); // fire-and-forget

      const redirect = searchParams?.get('redirect') || '/chat';
      window.location.href = redirect;
    } catch (err: any) {
      setError(err.message || 'Failed to complete profile.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    window.location.href = '/api/auth/google';
  };

  const renderBackButton = (target: AuthStep) => (
    <button
      type="button"
      onClick={() => { setStep(target); setError(''); setSuccessMsg(''); }}
      className="text-xs text-white/50 hover:text-white flex items-center gap-1 transition-colors group mb-4"
    >
      <ArrowLeft className="w-3 h-3 group-hover:-translate-x-1 transition-transform" /> Back
    </button>
  );

  return (
    <div className="w-full relative overflow-hidden">

      {error && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-rose-500/20 text-rose-200 border border-rose-500/30 p-3 rounded-lg mb-6 text-sm text-center shadow-lg backdrop-blur-sm">
          {error}
        </motion.div>
      )}

      {successMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-500/20 text-emerald-200 border border-emerald-500/30 p-3 rounded-lg mb-6 text-sm text-center shadow-lg backdrop-blur-sm">
          {successMsg}
        </motion.div>
      )}

      <AnimatePresence mode="wait">

        {/* STEP 1: ENTER EMAIL */}
        {step === 'email' && (
          <motion.form key="email" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleCheckEmail} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input suppressHydrationWarning type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                  placeholder="name@example.com" />
              </div>
            </div>
            <button suppressHydrationWarning type="submit" disabled={loading} className="w-full bg-white text-[#0a0710] hover:bg-gray-200 font-bold py-2.5 rounded-xl transition-all shadow-xl shadow-white/10 flex items-center justify-center gap-2">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />} Continue
            </button>
          </motion.form>
        )}

        {/* STEP 2A: LOGIN */}
        {step === 'login' && (
          <motion.form key="login" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleLogin} className="space-y-3">
            {renderBackButton('email')}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input suppressHydrationWarning type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                  placeholder="Enter your password" />
              </div>
              <div className="mt-4 text-right">
                <button suppressHydrationWarning type="button" onClick={handleForgotPassword} className="text-sm font-semibold text-purple-400 hover:text-purple-300 transition-colors hover:underline">Forgot Password?</button>
              </div>
            </div>
            <button suppressHydrationWarning type="submit" disabled={loading} className="w-full bg-white text-[#0a0710] hover:bg-gray-200 font-bold py-2.5 rounded-xl transition-all shadow-xl shadow-white/10 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />} Sign In
            </button>
          </motion.form>
        )}

        {/* STEP 2B: SIGNUP */}
        {step === 'signup' && (
          <motion.form key="signup" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleSignup} className="space-y-3">
            {renderBackButton('email')}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-1">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input suppressHydrationWarning type="text" required value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                    placeholder="Alex" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-white/80 mb-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                  <input suppressHydrationWarning type="date" required value={age} onChange={(e) => setAge(e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>
            {/* Gender Selector */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {(['male', 'female', 'other'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-sm font-semibold border transition-all capitalize ${gender === g
                      ? 'bg-purple-600/70 border-purple-400 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
                      }`}
                  >
                    {g === 'male' ? '♂ Male' : g === 'female' ? '♀ Female' : '⚧ Other'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">Create Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input suppressHydrationWarning type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                  placeholder="Minimum 8 characters" minLength={8} />
              </div>
            </div>
            <div className="flex items-start mt-2 mb-3">
              <div className="flex items-center h-5">
                <input suppressHydrationWarning id="terms"
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-purple-500 focus:ring-2 focus:ring-offset-gray-900"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="terms" className="text-white/80 leading-snug">
                  I am 18 years or older and I agree to the <Link href="/terms-conditions" className="text-purple-400 hover:text-purple-300 underline">Terms & Conditions</Link> and <Link href="/privacy-policy" className="text-purple-400 hover:text-purple-300 underline">Privacy Policy</Link>.
                </label>
              </div>
            </div>

            <button suppressHydrationWarning type="submit" disabled={loading || !termsAccepted || !gender} className="w-full bg-white text-[#0a0710] hover:bg-gray-200 font-bold py-2.5 rounded-xl transition-all shadow-xl shadow-white/10 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />} Create Account
            </button>
          </motion.form>
        )}

        {/* STEP 3A/3B: OTP VERIFICATION (Signup or Reset) */}
        {(step === 'otp' || step === 'reset_otp') && (
          <motion.form key="otp" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={step === 'otp' ? handleVerifySignupOTP : handleResetOTP} className="space-y-3">
            {renderBackButton(step === 'otp' ? 'signup' : 'login')}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">Confirm OTP</label>
              <p className="text-xs text-white/50 mb-3">Sent to {email}</p>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input suppressHydrationWarning type="text" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all text-center tracking-widest text-lg font-sans shadow-inner"
                  placeholder="000000" />
              </div>
            </div>
            <button suppressHydrationWarning type="submit" disabled={loading || otp.length < 6} className="w-full bg-white text-[#0a0710] hover:bg-gray-200 font-bold py-3 rounded-xl transition-all shadow-xl flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />} Verify Email
            </button>
          </motion.form>
        )}

        {/* STEP 4: CREATE NEW PASSWORD */}
        {step === 'new_password' && (
          <motion.form key="new_password" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleNewPassword} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">New Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-white/40" />
                <input suppressHydrationWarning type="password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-3 pl-10 pr-4 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans"
                  placeholder="Minimum 8 characters" minLength={8} />
              </div>
            </div>
            <button suppressHydrationWarning type="submit" disabled={loading} className="w-full bg-emerald-500 text-white hover:bg-emerald-600 font-bold py-3 rounded-xl transition-all shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />} Save Password
            </button>
          </motion.form>
        )}

        {/* STEP 5: COMPLETE PROFILE (Google Auth) */}
        {step === 'complete_profile' && (
          <motion.form key="complete_profile" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleCompleteProfile} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-white/80 mb-1">Date of Birth</label>
              <div className="relative">
                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/40" />
                <input suppressHydrationWarning type="date" required value={age} onChange={(e) => setAge(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 pl-9 pr-3 text-white placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-purple-500/50 transition-all font-sans [color-scheme:dark]"
                />
              </div>
            </div>
            {/* Gender Selector */}
            <div>
              <label className="block text-sm font-medium text-white/80 mb-2">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {(['male', 'female', 'other'] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-sm font-semibold border transition-all capitalize ${gender === g
                      ? 'bg-purple-600/70 border-purple-400 text-white shadow-lg shadow-purple-500/20'
                      : 'bg-white/5 border-white/10 text-white/50 hover:bg-white/10 hover:text-white/80'
                      }`}
                  >
                    {g === 'male' ? '♂ Male' : g === 'female' ? '♀ Female' : '⚧ Other'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-start mt-4 mb-4">
              <div className="flex items-center h-5">
                <input suppressHydrationWarning id="terms_google"
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 rounded border-white/20 bg-white/5 text-purple-500 focus:ring-purple-500 focus:ring-2 focus:ring-offset-gray-900"
                />
              </div>
              <div className="ml-3 text-sm">
                <label htmlFor="terms_google" className="text-white/80">
                  I am 18 years or older and I agree to the <Link href="/terms-conditions" className="text-purple-400 hover:text-purple-300 underline">Terms & Conditions</Link> and <Link href="/privacy-policy" className="text-purple-400 hover:text-purple-300 underline">Privacy Policy</Link>.
                </label>
              </div>
            </div>

            <button suppressHydrationWarning type="submit" disabled={loading || !termsAccepted || !gender} className="w-full bg-white text-[#0a0710] hover:bg-gray-200 font-bold py-3 rounded-xl transition-all shadow-xl shadow-white/10 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <ArrowRight className="w-5 h-5" />} Complete Setup
            </button>
          </motion.form>
        )}

      </AnimatePresence>

      <div className="mt-8 flex items-center justify-center space-x-4">
        <div className="flex-1 h-px bg-white/10"></div>
        <span className="text-sm text-white/40 font-medium tracking-wider uppercase">Or</span>
        <div className="flex-1 h-px bg-white/10"></div>
      </div>

      <button suppressHydrationWarning
        onClick={handleGoogleLogin}
        className="mt-6 w-full bg-white/5 border border-white/10 text-white font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-3 hover:bg-white/10 shadow-lg group"
      >
        <svg viewBox="0 0 24 24" className="w-5 h-5 group-hover:scale-110 transition-transform">
          <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
          <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
          <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05" />
          <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
        </svg>
        Continue with Google
      </button>
    </div>
  );
}
