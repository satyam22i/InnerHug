'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { Shield, X, CheckCircle2, Loader2 } from 'lucide-react';

const POLICY_VERSION = '2026-06-18';
const STORAGE_KEY = `innerhug_consent_v${POLICY_VERSION}`;

/**
 * ConsentPopup — shown ONCE to existing logged-in users when
 * Privacy Policy / Terms have been updated.
 *
 * Logic:
 *  - Checks localStorage for consent flag.
 *  - If not found AND user is logged in → shows popup.
 *  - On "Accept", calls POST /api/consent (stores date, time, IP in DB).
 *  - Sets localStorage flag so popup never shows again on this device.
 *  - Cannot be dismissed without accepting.
 */
export default function ConsentPopup() {
  const [visible, setVisible] = useState(false);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    // Only run client-side
    try {
      const alreadyConsented = localStorage.getItem(STORAGE_KEY);
      if (alreadyConsented) return; // Already accepted on this device

      // Check if user is logged in by reading the auth cookie presence via API
      fetch('/api/user/me', { credentials: 'include' })
        .then((r) => {
          if (r.ok) {
            // Logged in — show popup after short delay for UX
            setTimeout(() => setVisible(true), 1200);
          }
        })
        .catch(() => {}); // Not logged in or network error — don't show
    } catch {
      // localStorage blocked (private mode etc.) — skip
    }
  }, []);

  const handleAccept = async () => {
    if (!checked || loading) return;
    setLoading(true);

    try {
      await fetch('/api/consent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          policyVersion: POLICY_VERSION,
          consentType: 'policy_update_popup',
        }),
      });

      // Mark locally so popup never appears again on this device
      localStorage.setItem(STORAGE_KEY, new Date().toISOString());
      setAccepted(true);

      // Dismiss after brief success animation
      setTimeout(() => setVisible(false), 1400);
    } catch (err) {
      console.error('Consent error:', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Backdrop */}
          <motion.div
            key="consent-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[9998] bg-black/70 backdrop-blur-sm"
          />

          {/* Popup */}
          <motion.div
            key="consent-popup"
            initial={{ opacity: 0, scale: 0.92, y: 40 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 40 }}
            transition={{ type: 'spring', stiffness: 380, damping: 32 }}
            className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-4 sm:p-6"
          >
            <div className="relative w-full max-w-lg bg-[#110d1e] border border-purple-500/25 rounded-3xl shadow-[0_0_80px_rgba(139,92,246,0.2)] overflow-hidden">

              {/* Top gradient accent */}
              <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/60 to-transparent" />
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-20 bg-purple-600/15 blur-[40px] rounded-full pointer-events-none" />

              <div className="relative z-10 p-6 sm:p-8">

                {/* Icon + Title */}
                <div className="flex items-start gap-4 mb-5">
                  <div className="shrink-0 w-11 h-11 rounded-2xl bg-purple-500/15 border border-purple-400/20 flex items-center justify-center">
                    <Shield className="w-5 h-5 text-purple-400" />
                  </div>
                  <div>
                    <h2 className="text-white font-bold text-lg leading-tight">
                      We&apos;ve Updated Our Policies
                    </h2>
                    <p className="text-white/40 text-xs mt-0.5">
                      Effective {POLICY_VERSION} — please review and accept to continue.
                    </p>
                  </div>
                </div>

                {/* What changed */}
                <div className="bg-white/[0.04] border border-white/[0.07] rounded-2xl p-4 mb-5 space-y-2 text-sm text-white/65 leading-relaxed">
                  <p className="font-semibold text-white/80 text-xs uppercase tracking-wider mb-2">What&apos;s new in this update</p>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5 shrink-0">▸</span>
                    <span>Added full disclosure of <strong className="text-white/80">Google AdSense</strong> advertising on blog pages.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5 shrink-0">▸</span>
                    <span>Detailed <strong className="text-white/80">Google Analytics 4 (GA4)</strong> data collection practices.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5 shrink-0">▸</span>
                    <span>Added <strong className="text-white/80">Meta Pixel</strong> tracking disclosure and opt-out rights.</span>
                  </div>
                  <div className="flex items-start gap-2">
                    <span className="text-purple-400 mt-0.5 shrink-0">▸</span>
                    <span>Cookie table, GDPR &amp; CCPA rights updated.</span>
                  </div>
                </div>

                {/* Links */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs mb-5">
                  <Link href="/privacy-policy" target="_blank" className="text-purple-400 hover:text-purple-300 underline underline-offset-2 transition-colors">
                    Read Privacy Policy →
                  </Link>
                  <Link href="/terms-conditions" target="_blank" className="text-purple-400 hover:text-purple-300 underline underline-offset-2 transition-colors">
                    Read Terms &amp; Conditions →
                  </Link>
                </div>

                {/* Checkbox */}
                <label className="flex items-start gap-3 cursor-pointer mb-5 group">
                  <div className="relative mt-0.5 shrink-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) => setChecked(e.target.checked)}
                      className="sr-only"
                      id="consent-check"
                    />
                    <div
                      className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center
                        ${checked
                          ? 'bg-purple-500 border-purple-500'
                          : 'bg-white/5 border-white/20 group-hover:border-purple-400/50'
                        }`}
                    >
                      {checked && (
                        <motion.svg
                          initial={{ scale: 0 }} animate={{ scale: 1 }}
                          className="w-3 h-3 text-white" fill="none" viewBox="0 0 12 12"
                        >
                          <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </motion.svg>
                      )}
                    </div>
                  </div>
                  <span className="text-white/65 text-sm leading-snug">
                    I have read and agree to InnerHug&apos;s updated{' '}
                    <Link href="/privacy-policy" target="_blank" className="text-purple-400 hover:text-purple-300 underline">Privacy Policy</Link>
                    {' '}and{' '}
                    <Link href="/terms-conditions" target="_blank" className="text-purple-400 hover:text-purple-300 underline">Terms &amp; Conditions</Link>
                    , including the use of Google AdSense, GA4, and Meta Pixel on blog pages.
                  </span>
                </label>

                {/* Accept Button */}
                <AnimatePresence mode="wait">
                  {accepted ? (
                    <motion.div
                      key="success"
                      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                      className="flex items-center justify-center gap-2 py-3 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 font-semibold text-sm"
                    >
                      <CheckCircle2 className="w-4 h-4" /> Thank you! Your preferences are saved.
                    </motion.div>
                  ) : (
                    <motion.button
                      key="accept-btn"
                      onClick={handleAccept}
                      disabled={!checked || loading}
                      whileTap={{ scale: 0.97 }}
                      className={`w-full py-3.5 rounded-2xl font-bold text-sm transition-all flex items-center justify-center gap-2
                        ${checked
                          ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-[0_0_30px_rgba(139,92,246,0.35)] hover:brightness-110'
                          : 'bg-white/5 text-white/30 border border-white/10 cursor-not-allowed'
                        }`}
                    >
                      {loading
                        ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving your consent…</>
                        : '✓ I Accept — Continue to InnerHug'
                      }
                    </motion.button>
                  )}
                </AnimatePresence>

                {/* Note */}
                <p className="text-center text-white/25 text-[10px] mt-3 leading-relaxed">
                  Your consent is recorded with timestamp and IP address for legal compliance.
                  <br />You cannot dismiss this dialog without accepting.
                </p>
              </div>

              {/* Bottom gradient */}
              <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500/30 to-transparent" />
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
