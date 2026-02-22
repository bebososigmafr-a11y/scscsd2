import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, ArrowRight, Shield } from 'lucide-react';

interface UsernameModalProps {
  isOpen: boolean;
  onSubmit: (username: string) => void;
  existingPlayers: { name: string; isBot: boolean }[];
  botNames: string[];
}

const UsernameModal: React.FC<UsernameModalProps> = ({ isOpen, onSubmit, existingPlayers, botNames }) => {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = username.trim();
    const lowerTrimmed = trimmed.toLowerCase();
    
    if (trimmed.length < 3) {
      setError('Username must be at least 3 characters');
      return;
    }
    if (trimmed.length > 15) {
      setError('Username must be under 15 characters');
      return;
    }
    if (!/^[a-zA-Z0-9_]+$/.test(trimmed)) {
      setError('Only letters, numbers and underscores allowed');
      return;
    }

    // Check against bot names
    if (botNames.some(name => name.toLowerCase() === lowerTrimmed)) {
      setError('This username is reserved for a bot');
      return;
    }

    // Check against current players in the round
    const takenBy = existingPlayers.find(p => p.name.toLowerCase() === lowerTrimmed);
    if (takenBy) {
      setError(takenBy.isBot ? 'This username is taken by a bot' : 'This username is taken by another player');
      return;
    }

    // Check localStorage for other wallets that might have taken this name
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('username_')) {
          const val = localStorage.getItem(key);
          if (val && val.toLowerCase() === lowerTrimmed) {
            setError('This username is already taken by another wallet');
            return;
          }
        }
      }
    } catch (e) {
      console.error('Storage check error', e);
    }

    onSubmit(trimmed);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-md bg-[#0d111c] border border-white/10 rounded-[32px] shadow-[0_30px_100px_rgba(0,0,0,0.8)] overflow-hidden"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-600 via-purple-600 to-blue-600" />
            
            <div className="p-8">
              <div className="flex flex-col items-center text-center mb-8">
                <div className="w-16 h-16 bg-blue-500/10 rounded-2xl flex items-center justify-center text-blue-500 mb-4 shadow-inner">
                  <User size={32} />
                </div>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight mb-2">Create Username</h2>
                <p className="text-slate-400 text-sm">Welcome to Rollout! Choose a unique name for the leaderboard and chat.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
                    <Shield size={18} />
                  </div>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => {
                      setUsername(e.target.value);
                      setError('');
                    }}
                    placeholder="Enter username..."
                    className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:border-blue-500/50 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all"
                    autoFocus
                  />
                </div>

                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-red-500 text-xs font-bold text-center"
                  >
                    {error}
                  </motion.p>
                )}

                <button
                  type="submit"
                  className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_10px_20px_rgba(37,99,235,0.3)] group"
                >
                  START PLAYING
                  <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </form>

              <div className="mt-6 text-center">
                <span className="text-[10px] text-slate-600 font-bold uppercase tracking-widest">Rollout Gaming Network</span>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default UsernameModal;
