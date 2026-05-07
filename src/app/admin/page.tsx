'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, ShieldCheck, Loader2 } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState('');
  const [showPw, setShowPw]     = useState(false);
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState('');
  const [shake, setShake]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/admin/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      if (res.ok) {
        const urlParams = new URLSearchParams(window.location.search);
        const redirectUrl = urlParams.get('redirect');
        if (redirectUrl) {
          router.push(redirectUrl);
        } else {
          router.push('/admin/blog');
        }
      } else {
        const data = await res.json();
        setError(data.error || 'Incorrect password');
        setPassword('');
        // Shake effect
        setShake(true);
        setTimeout(() => setShake(false), 600);
      }
    } catch {
      setError('Network error — please try again');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f0f0f1] flex flex-col items-center justify-center px-4">

      {/* Logo */}
      <div className="flex flex-col items-center mb-8">
        <img src="/logo.png" alt="InnerHug Logo" className="h-16 w-auto object-contain mb-4 drop-shadow-md" />
        <p className="text-[#646970] text-sm mt-1">Blog Administration</p>
      </div>

      {/* Card */}
      <div
        className={`w-full max-w-[340px] bg-white rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.13)] p-8 ${shake ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}
      >
        <style>{`
          @keyframes shake {
            0%,100%{transform:translateX(0)}
            20%{transform:translateX(-8px)}
            40%{transform:translateX(8px)}
            60%{transform:translateX(-5px)}
            80%{transform:translateX(5px)}
          }
        `}</style>

        <h2 className="text-[#1d2327] text-[15px] font-semibold text-center mb-6 tracking-tight">
          Enter Admin Password
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Password field */}
          <div className="relative">
            <label htmlFor="pw" className="block text-[#1d2327] text-[13px] font-medium mb-1.5">
              Password
            </label>
            <div className="relative">
              <input
                id="pw"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                autoFocus
                autoComplete="current-password"
                className="w-full h-10 px-3 pr-10 rounded-md border border-[#8c8f94] text-[#1d2327] text-[14px] bg-white
                  focus:outline-none focus:border-[#2271b1] focus:ring-2 focus:ring-[#2271b1]/20 transition-all
                  placeholder-[#c3c4c7]"
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                tabIndex={-1}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8c8f94] hover:text-[#1d2327] transition-colors"
              >
                {showPw
                  ? <EyeOff className="w-4 h-4" />
                  : <Eye className="w-4 h-4" />
                }
              </button>
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-md bg-[#fcf0f1] border border-[#f0a8a8] text-[#8a1f1f] text-[13px]">
              <span className="text-base">⚠</span>
              <span>{error}</span>
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading || !password}
            className="w-full h-10 rounded-md bg-[#2271b1] hover:bg-[#135e96] disabled:opacity-60
              text-white text-[14px] font-semibold transition-colors flex items-center justify-center gap-2
              focus:outline-none focus:ring-2 focus:ring-[#2271b1]/40 focus:ring-offset-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            {loading ? 'Verifying…' : 'Access Admin Panel'}
          </button>
        </form>

        <p className="text-center text-[12px] text-[#646970] mt-5 leading-relaxed">
          This panel is for InnerHug administrators only.<br />
          Password is set in server environment variables.
        </p>
      </div>

      {/* Back link */}
      <a
        href="/"
        className="mt-6 text-[13px] text-[#2271b1] hover:text-[#135e96] hover:underline transition-colors"
      >
        ← Back to InnerHug
      </a>

      {/* Footer */}
      <p className="mt-4 text-[11px] text-[#646970]">innerhug.in • Blog Admin</p>
    </div>
  );
}
