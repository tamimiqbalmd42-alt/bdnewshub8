/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { X, User, AtSign, Bookmark, Award, Sparkles } from 'lucide-react';
import { UserProfile, Language } from '../types';
import { translations } from '../translations';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: UserProfile;
  lang: Language;
  onSave: (updated: UserProfile) => void;
}

const AVATAR_OPTIONS = [
  "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=150&h=150&q=80", // Male 1
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=150&h=150&q=80", // Female 1
  "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?auto=format&fit=crop&w=150&h=150&q=80", // Male 2
  "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=150&h=150&q=80", // Female 2
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=150&h=150&q=80"  // Male 3
];

export default function ProfileModal({ isOpen, onClose, profile, lang, onSave }: ProfileModalProps) {
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [bio, setBio] = useState(profile.bio || "BD News Enthusiast");
  const [avatarUrl, setAvatarUrl] = useState(profile.avatarUrl);
  
  if (!isOpen) return null;
  const t = translations[lang];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      name: name || "Anonymous",
      username: username || "anonymous10",
      avatarUrl,
      bio,
      isLoggedIn: true
    });
    onClose();
  };

  return (
    <div id="profile-modal-bg" className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs">
      <div id="profile-modal-card" className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl overflow-hidden shadow-2xl transition-all relative">
        
        {/* Top green/red header banner (Bangladeshi feel) */}
        <div className="h-20 bg-linear-to-r from-emerald-600 to-emerald-800 relative flex items-center px-6">
          <div className="absolute right-4 top-4">
            <button 
              id="close-profile-btn"
              onClick={onClose} 
              className="p-1.5 rounded-full bg-black/20 hover:bg-black/40 text-white transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
            <h4 className="text-white font-bold text-lg font-sans">
              {t.editProfile}
            </h4>
          </div>
        </div>

        {/* Profile Details Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Avatar Selector */}
          <div className="flex flex-col items-center">
            <div className="relative group">
              <img 
                id="current-avatar-preview"
                src={avatarUrl} 
                alt="Selected avatar" 
                className="w-20 h-20 rounded-full object-cover ring-4 ring-emerald-500/20"
                referrerPolicy="no-referrer"
              />
              <div className="absolute -bottom-1 -right-1 bg-emerald-600 text-white p-1 rounded-full text-[10px] font-bold">
                <Award className="w-4 h-4" />
              </div>
            </div>
            
            <p className="text-xs text-zinc-400 mt-2 font-medium">
              {lang === 'bn' ? 'একটি প্রোফাইল ছবি বেছে নিন' : 'Choose a profile avatar'}
            </p>
            
            <div id="avatar-choices" className="flex gap-2.5 mt-2.5 justify-center">
              {AVATAR_OPTIONS.map((imgUrl, i) => (
                <button
                  id={`avatar-option-${i}`}
                  key={i}
                  type="button"
                  onClick={() => setAvatarUrl(imgUrl)}
                  className={`w-10 h-10 rounded-full overflow-hidden border-2 transition-all ring-emerald-500/10 cursor-pointer ${
                    avatarUrl === imgUrl ? 'border-emerald-600 scale-110 shadow-md ring-4' : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={imgUrl} alt="Choice" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                </button>
              ))}
            </div>
          </div>

          {/* Form fields */}
          <div className="space-y-4">
            <div>
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1 uppercase tracking-wider flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-zinc-400" />
                {t.name}
              </label>
              <input 
                id="profile-name-input"
                type="text" 
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl p-3 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/60"
                placeholder="Ex. Md. Tamim Iqbal"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1 uppercase tracking-wider flex items-center gap-1.5">
                <AtSign className="w-3.5 h-3.5 text-zinc-400" />
                {t.username}
              </label>
              <input 
                id="profile-username-input"
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl p-3 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/60 font-mono"
                placeholder="Ex. tamimjobs01"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-500 dark:text-zinc-400 block mb-1 uppercase tracking-wider flex items-center gap-1.5">
                <Bookmark className="w-3.5 h-3.5 text-zinc-400" />
                {t.bio}
              </label>
              <textarea 
                id="profile-bio-textarea"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                rows={2}
                className="w-full bg-zinc-50 dark:bg-zinc-800/60 border border-zinc-200 dark:border-zinc-700/80 rounded-xl p-3 text-sm text-zinc-900 dark:text-zinc-100 focus:outline-none focus:border-emerald-500/60 resize-none"
                placeholder="Ex. Media Enthusiast, Dhaka News Contributor"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <button
              id="cancel-profile-btn"
              type="button"
              onClick={onClose}
              className="flex-1 py-3 px-4 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl font-bold text-sm transition-all cursor-pointer"
            >
              {lang === 'bn' ? 'বাতিল' : 'Cancel'}
            </button>
            <button
              id="save-profile-btn"
              type="submit"
              className="flex-1 py-3 px-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-sm transition-all shadow-md shadow-emerald-600/10 cursor-pointer"
            >
              {t.saveChanges}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
