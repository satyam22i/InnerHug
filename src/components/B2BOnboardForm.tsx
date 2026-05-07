"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, KeyRound, Loader2, User, Calendar, Lock, ArrowRight, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function B2BOnboardForm({ orgSlug }: { orgSlug: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"invite" | "profile" | "otp">("invite");

  const [email, setEmail] = useState("");
  const [b2bInviteCode, setB2bInviteCode] = useState("");
  
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other" | "">("");
  const [password, setPassword] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleInviteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !b2bInviteCode) {
      setError("Email and Secret Code are required.");
      return;
    }
    setError("");
    setStep("profile");
  };

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const formattedDob = age.split("-").reverse().join("");
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          email, 
          name, 
          dob: formattedDob, 
          password, 
          gender,
          b2bInviteCode 
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSuccessMsg("Verification code sent to your email.");
      setStep("otp");
    } catch (err: any) {
      setError(err.message || "Failed to start signup process.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      // Onboarding complete, redirect to dashboard
      window.location.href = "/dashboard";
    } catch (err: any) {
      setError(err.message || "Failed to verify OTP");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full relative overflow-hidden bg-white/70 backdrop-blur-xl p-8 rounded-3xl shadow-2xl shadow-gray-200/50 border border-white">
      {error && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-red-50 text-red-600 border border-red-100 p-3 rounded-xl mb-6 text-sm text-center shadow-sm">
          {error}
        </motion.div>
      )}

      {successMsg && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-emerald-50 text-emerald-600 border border-emerald-100 p-3 rounded-xl mb-6 text-sm text-center shadow-sm">
          {successMsg}
        </motion.div>
      )}

      <AnimatePresence mode="wait">
        
        {/* STEP 1: INVITE CODE */}
        {step === "invite" && (
          <motion.form key="invite" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleInviteSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Work/Student Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all placeholder:text-gray-400"
                  placeholder="name@organization.com" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Secret Code</label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" required value={b2bInviteCode} onChange={(e) => setB2bInviteCode(e.target.value.toUpperCase())}
                  className="w-full bg-white border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all placeholder:text-gray-400 uppercase tracking-widest font-mono"
                  placeholder="e.g. A1B2C3" maxLength={6} />
              </div>
              <p className="text-xs text-gray-400 mt-2">Check your email for the 6-character code.</p>
            </div>
            <button type="submit" className="w-full bg-gray-900 text-white hover:bg-gray-800 font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group">
              Continue <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </motion.form>
        )}

        {/* STEP 2: PROFILE DETAILS */}
        {step === "profile" && (
          <motion.form key="profile" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleProfileSubmit} className="space-y-4">
             <div className="flex justify-between items-center mb-2">
                <button type="button" onClick={() => setStep("invite")} className="text-sm font-medium text-gray-400 hover:text-gray-600">← Back</button>
                <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">Step 2 of 3</span>
             </div>
             <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">First Name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="text" required value={name} onChange={(e) => setName(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-3 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all placeholder:text-gray-400"
                    placeholder="Alex" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input type="date" required value={age} onChange={(e) => setAge(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-9 pr-3 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all placeholder:text-gray-400"
                  />
                </div>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Gender</label>
              <div className="grid grid-cols-3 gap-2">
                {(["male", "female", "other"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGender(g)}
                    className={`py-2 rounded-xl text-sm font-semibold border transition-all capitalize ${gender === g
                      ? "bg-teal-600 border-teal-600 text-white shadow-lg shadow-teal-500/20"
                      : "bg-white border-gray-200 text-gray-500 hover:bg-gray-50 hover:text-gray-800"
                      }`}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Create Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white border border-gray-200 rounded-xl py-2.5 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all placeholder:text-gray-400"
                  placeholder="Minimum 8 characters" minLength={8} />
              </div>
            </div>

            <div className="flex items-start mt-2 mb-3">
              <div className="flex items-center h-5">
                <input id="terms"
                  type="checkbox"
                  required
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 text-teal-600 focus:ring-teal-500"
                />
              </div>
              <div className="ml-3 text-xs text-gray-500">
                <label htmlFor="terms">
                  I agree to the <Link href="/terms-conditions" className="text-teal-600 hover:underline">Terms & Conditions</Link> and <Link href="/privacy-policy" className="text-teal-600 hover:underline">Privacy Policy</Link>.
                </label>
              </div>
            </div>

            <button type="submit" disabled={loading || !termsAccepted || !gender} className="w-full bg-gray-900 text-white hover:bg-gray-800 font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 group disabled:opacity-50">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Verify Identity"}
            </button>
          </motion.form>
        )}

        {/* STEP 3: OTP */}
        {step === "otp" && (
          <motion.form key="otp" initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} onSubmit={handleVerifyOTP} className="space-y-4">
             <div className="flex justify-between items-center mb-2">
                <button type="button" onClick={() => setStep("profile")} className="text-sm font-medium text-gray-400 hover:text-gray-600">← Back</button>
                <span className="text-xs font-semibold text-teal-600 bg-teal-50 px-2 py-1 rounded-lg">Step 3 of 3</span>
             </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Confirm OTP</label>
              <p className="text-xs text-gray-500 mb-3">Sent to {email}</p>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input type="text" required maxLength={6} value={otp} onChange={(e) => setOtp(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-3 pl-10 pr-4 text-gray-800 focus:outline-none focus:ring-4 focus:ring-teal-500/10 focus:border-teal-500 transition-all text-center tracking-widest text-xl font-mono shadow-inner"
                  placeholder="000000" />
              </div>
            </div>
            <button type="submit" disabled={loading || otp.length < 6} className="w-full bg-teal-600 text-white hover:bg-teal-700 font-bold py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50">
              {loading && <Loader2 className="w-5 h-5 animate-spin" />} Enter Portal
            </button>
          </motion.form>
        )}

      </AnimatePresence>
    </div>
  );
}
