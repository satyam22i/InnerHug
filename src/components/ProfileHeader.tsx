'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User as UserIcon, LogOut, Settings, Camera, Loader2 } from 'lucide-react';

export default function ProfileHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  // User Data
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // Forms
  const [editName, setEditName] = useState('');
  const [editAge, setEditAge] = useState('');
  const [editAvatar, setEditAvatar] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size must be less than 2MB');
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setEditAvatar(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await fetch('/api/user/profile');
      if (res.ok) {
        const data = await res.json();
        setUser(data);
        setEditName(data.name || '');
        setEditAge(data.age || '');
        setEditAvatar(data.avatar || '');
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, age: editAge, avatar: editAvatar }),
      });
      if (res.ok) {
        const { user: updated } = await res.json();
        setUser(updated);
        setShowModal(false);
      }
    } catch(err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch(e) {
      console.error(e);
    }
  };

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);


  if (loading) {
    return (
      <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center animate-pulse">
        <UserIcon className="w-5 h-5 text-white/20" />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative z-50" ref={dropdownRef}>
      {/* Avatar Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center overflow-hidden hover:border-purple-500/50 transition-all shadow-lg hover:shadow-purple-500/20 group relative bg-black/40 backdrop-blur-md"
      >
        {user.avatar ? (
          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        ) : (
          <span className="text-white/80 font-serif font-bold text-sm group-hover:scale-110 transition-transform duration-300">
            {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
          </span>
        )}
      </button>

      {/* Dropdown Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 mt-3 w-56 bg-[#0a0710]/95 backdrop-blur-2xl border border-white/10 rounded-2xl shadow-2xl py-2 px-2 z-[100]"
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

      {/* Settings Modal */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-[100] overflow-y-auto custom-scrollbar">
            <div className="flex min-h-full items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/60 backdrop-blur-sm"
                onClick={() => setShowModal(false)}
              />
              <motion.div 
                initial={{ opacity: 0, scale: 0.95, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 20 }}
                className="relative w-full max-w-md bg-[#0a0710] border border-white/10 rounded-3xl shadow-2xl overflow-hidden my-8"
              >
                {/* Header */}
                <div className="bg-gradient-to-r from-purple-900/40 to-indigo-900/40 p-6 border-b border-white/5">
                  <h2 className="text-xl font-medium text-white">Profile Settings</h2>
                  <p className="text-sm text-white/50 mt-1">Update your personal details</p>
                </div>

                {/* Form */}
                <form onSubmit={handleSaveSettings} className="p-6 space-y-5">
                
                <div className="flex justify-center mb-6">
                   <div className="relative group">
                     <div className="w-24 h-24 rounded-full border-2 border-white/10 overflow-hidden bg-black/50 flex items-center justify-center">
                        {editAvatar ? (
                           <img src={editAvatar} alt="Avatar" className="w-full h-full object-cover" />
                        ) : (
                          <UserIcon className="w-10 h-10 text-white/20" />
                        )}
                     </div>
                   </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Profile Picture</label>
                  <div className="relative">
                    <input 
                      type="file" 
                      accept="image/*" 
                      ref={fileInputRef} 
                      onChange={handleFileChange} 
                      className="hidden" 
                    />
                    <button 
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white hover:bg-white/10 focus:outline-none focus:border-purple-500/50 text-sm font-medium transition-all flex items-center justify-center gap-2"
                    >
                      <Camera className="w-4 h-4 text-white/60" />
                      {editAvatar ? 'Change Photo' : 'Upload Photo'}
                    </button>
                    {editAvatar && (
                      <button 
                        type="button" 
                        onClick={() => setEditAvatar('')} 
                        className="w-full mt-2 text-xs text-rose-400 hover:text-rose-300 transition-colors"
                      >
                        Remove Photo
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Name</label>
                    <input type="text" required value={editName} onChange={e => setEditName(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-purple-500/50 text-sm font-light transition-all" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Age</label>
                    <input type="number" required min="13" max="120" value={editAge} onChange={e => setEditAge(e.target.value)}
                      className="w-full bg-white/5 border border-white/10 rounded-xl py-2.5 px-4 text-white focus:outline-none focus:border-purple-500/50 text-sm font-light transition-all" />
                  </div>
                </div>

                <div>
                   <label className="block text-xs font-semibold text-white/60 mb-2 uppercase tracking-wider">Email (Read Only)</label>
                   <input type="text" value={user.email} disabled className="w-full bg-white/5 border border-white/5 rounded-xl py-2.5 px-4 text-white/40 text-sm font-light cursor-not-allowed" />
                </div>

                <div className="pt-4 flex gap-3">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 py-3 rounded-xl border border-white/10 text-white/70 hover:bg-white/5 hover:text-white transition-all text-sm font-medium">
                    Cancel
                  </button>
                  <button type="submit" disabled={saving} className="flex-[2] py-3 rounded-xl bg-white text-black hover:bg-gray-200 transition-all text-sm font-bold flex flex-center justify-center items-center gap-2">
                    {saving && <Loader2 className="w-4 h-4 animate-spin" />} Save Changes
                  </button>
                </div>
              </form>
            </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
