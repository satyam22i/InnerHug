'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, LogOut, Settings, Camera, Loader2, X, AlertTriangle } from 'lucide-react';

export default function ProfileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [mounted, setMounted] = useState(false); // SSR safety for portal
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [editAvatarFile, setEditAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [cancellingTrial, setCancellingTrial] = useState(false);
  const [trialPlan, setTrialPlan] = useState<string | null>(null);
  const [trialEndsAt, setTrialEndsAt] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => { setMounted(true); }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 3 * 1024 * 1024) { alert('File size must be less than 3MB'); return; }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatar(reader.result as string);
        setEditAvatarFile(file);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => { fetchProfile(); }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setEditName(data.name || '');
        setEditAge(data.age || '');
        setEditAvatar(data.avatar || '');
        setEditAvatarFile(null);
        setTrialPlan(data.freeTrialPlan || null);
        setTrialEndsAt(data.freeTrialEndsAt || null);
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let body: FormData | string;
      let headers: HeadersInit = {};
      
      if (editAvatarFile) {
        const formData = new FormData();
        formData.append('name', editName);
        formData.append('avatar', editAvatarFile);
        body = formData;
      } else {
        headers = { 'Content-Type': 'application/json' };
        body = JSON.stringify({ name: editName, avatar: editAvatar });
      }

      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers,
        body,
      });
      if (res.ok) {
        const { user: updated } = await res.json();
        setUser(updated);
        setShowModal(false);
      } else {
        const errorData = await res.json();
        alert(errorData.error || 'Failed to update profile');
      }
    } catch (err) { console.error(err); }
    finally { setSaving(false); }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch (e) { console.error(e); }
  };

  // Lock scroll when modal is open
  useEffect(() => {
    document.body.style.overflow = showModal ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [showModal]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // ── Modal rendered into document.body via portal ──
  // This fully escapes any parent transform/filter/z-index context (Framer Motion, navbar, etc.)
  const modalContent = (
    <AnimatePresence>
      {showModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{
            position: 'fixed',
            top: 0, left: 0, right: 0, bottom: 0,
            zIndex: 99999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1rem',
          }}
        >
          {/* Backdrop */}
          <div
            style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
            onClick={() => setShowModal(false)}
          />

          {/* Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 24 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={e => e.stopPropagation()}
            style={{
              position: 'relative',
              width: '100%',
              maxWidth: '28rem',
              maxHeight: 'calc(100dvh - 48px)',
              display: 'flex',
              flexDirection: 'column',
              background: '#0a0710',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '1.5rem',
              boxShadow: '0 25px 60px rgba(0,0,0,0.7)',
              overflow: 'hidden',
            }}
          >
            {/* Header */}
            <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-6 border-b border-white/5 flex items-start justify-between shrink-0">
              <div>
                <h2 className="text-xl font-medium text-white">Profile Settings</h2>
                <p className="text-sm text-white/50 mt-1">Update your personal details</p>
              </div>
              <button onClick={() => setShowModal(false)} className="text-white/40 hover:text-white transition-colors mt-0.5">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable body */}
            <div style={{ overflowY: 'auto', flex: 1 }}>
              <form onSubmit={handleSaveSettings} className="p-6 space-y-5">

                {/* Avatar preview */}
                <div className="flex justify-center">
                  <div className="w-24 h-24 rounded-full border-2 border-white/10 overflow-hidden bg-black/50 flex items-center justify-center">
                    {editAvatar
                      ? <img src={editAvatar} alt="Avatar" className="w-full h-full object-cover" />
                      : <UserIcon className="w-10 h-10 text-white/20" />}
                  </div>
                </div>

                {/* Upload */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Profile Picture</label>
                  <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current?.click()}
                    className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white hover:bg-white/10 focus:outline-none focus:border-purple-500/50 text-sm font-medium transition-all flex items-center justify-center gap-2">
                    <Camera className="w-4 h-4 text-white/60" />
                    {editAvatar ? 'Change Photo' : 'Upload Photo'}
                  </button>
                  {editAvatar && (
                    <button type="button" onClick={() => { setEditAvatar(''); setEditAvatarFile(null); }}
                      className="w-full mt-2 text-xs text-rose-400 hover:text-rose-300 transition-colors">
                      Remove Photo
                    </button>
                  )}
                </div>

                {/* Name + Age */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Name</label>
                    <input type="text" required value={editName} onChange={e => setEditName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-purple-500/50 text-sm font-light transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Age (Read Only)</label>
                    <input type="number" value={editAge} disabled
                      className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 px-4 text-white/40 text-sm font-light cursor-not-allowed" />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Email (Read Only)</label>
                  <input type="text" value={user?.email ?? ''} disabled
                    className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 px-4 text-white/40 text-sm font-light cursor-not-allowed" />
                </div>

                {/* Cancel Free Trial — small text */}
                {trialPlan && trialEndsAt && new Date(trialEndsAt) > new Date() && user?.plan !== 'FREE' && (
                  <div className="pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-[11px] text-white/40 leading-tight">
                          {trialPlan} trial · ends {new Date(trialEndsAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                        </p>
                      </div>
                      <button
                        type="button"
                        disabled={cancellingTrial}
                        onClick={async () => {
                          if (!confirm('Cancel your free trial? You\'ll be moved to the Free plan immediately. You can resume if days remain.')) return;
                          setCancellingTrial(true);
                          try {
                            const res = await fetch('/api/payment/cancel-trial', { method: 'POST' });
                            if (res.ok) {
                              await fetchProfile();
                              window.location.reload();
                            } else {
                              const d = await res.json();
                              alert(d.error || 'Failed to cancel trial');
                            }
                          } catch (e) { console.error(e); }
                          finally { setCancellingTrial(false); }
                        }}
                        className="text-[11px] text-rose-400/70 hover:text-rose-300 transition-colors flex items-center gap-1 disabled:opacity-50"
                      >
                        {cancellingTrial ? <Loader2 className="w-3 h-3 animate-spin" /> : <AlertTriangle className="w-3 h-3" />}
                        cancel free trial
                      </button>
                    </div>
                  </div>
                )}

                {/* Resume Free Trial — show if cancelled but days remain */}
                {trialPlan && trialEndsAt && new Date(trialEndsAt) > new Date() && user?.plan === 'FREE' && (
                  <div className="pt-3 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] text-white/40 leading-tight">
                        {trialPlan} trial paused · {Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / (24 * 60 * 60 * 1000))}d left
                      </p>
                      <a
                        href="/pricing"
                        className="text-[11px] text-emerald-400/80 hover:text-emerald-300 transition-colors"
                      >
                        resume trial →
                      </a>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="pt-4 flex gap-3 pb-2">
                  <button type="button" onClick={() => setShowModal(false)}
                    className="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 hover:text-white transition-all text-sm font-medium">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving}
                    className="flex-[2] py-3 rounded-xl bg-white text-black hover:bg-gray-200 transition-all text-sm font-bold flex justify-center items-center gap-2 disabled:opacity-60">
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                    Save Changes
                  </button>
                </div>

              </form>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  if (loading) {
    return (
      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
        <UserIcon className="w-5 h-5 text-white/20" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <>
      {/* Avatar + Dropdown */}
      <div className="relative z-50" ref={dropdownRef}>
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center overflow-hidden hover:border-purple-500/50 transition-all shadow-lg hover:shadow-purple-500/20 group relative bg-black/40 backdrop-blur-md"
        >
          {user.avatar
            ? <img src={user.avatar} alt={user.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
            : <span className="text-white/80 font-serif font-bold text-sm group-hover:scale-110 transition-transform duration-300">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </span>
          }
        </button>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute right-0 mt-3 w-56 bg-[#0a0710]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl py-2 px-2 z-[200]"
            >
              <div className="px-3 py-3 border-b border-white/10 mb-2">
                <p className="text-white text-sm font-semibold truncate">{user.name}</p>
                <p className="text-white/50 text-xs truncate mt-0.5">{user.email}</p>
              </div>
              <button
                onClick={() => { setIsOpen(false); setShowModal(true); }}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-white/5 text-sm text-white/80 hover:text-white flex items-center gap-3 transition-colors group"
              >
                <Settings className="w-4 h-4 text-white/40 group-hover:text-purple-400 group-hover:rotate-45 transition-all" />
                Profile Settings
              </button>
              <button
                onClick={handleLogout}
                className="w-full text-left px-3 py-2.5 rounded-xl hover:bg-rose-500/10 text-sm text-white/80 hover:text-rose-400 flex items-center gap-3 transition-colors group mt-1"
              >
                <LogOut className="w-4 h-4 text-white/40 group-hover:text-rose-400 transition-colors" />
                Sign Out
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Portal — modal teleports directly into document.body, escaping ALL parent contexts */}
      {mounted && createPortal(modalContent, document.body)}
    </>
  );
}