import React, { useState, useRef, useEffect } from 'react';
import { Menu, X, LogOut, Trophy, User, ChevronRight, Settings, ExternalLink, Send, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import TipModal from './TipModal';

interface UserMenuProps {
  username: string | null;
  balance: number;
  onShowTip: () => void;
  onShowFairness: () => void;
}

const UserMenu: React.FC<UserMenuProps> = ({ username, balance, onShowTip, onShowFairness }) => {
  const [isOpen, setIsOpen] = useState(false);
  const { disconnect, connected, publicKey } = useWallet();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const address = publicKey ? publicKey.toBase58() : '';
  const shortAddress = address ? `${address.slice(0, 4)}...${address.slice(-4)}` : '';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`flex items-center gap-2 p-1.5 pr-3 min-w-[100px] rounded-xl transition-all duration-300 border ${
          isOpen 
            ? 'bg-blue-600 border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]' 
            : 'bg-[#1e293b] border-white/5 hover:border-white/20 hover:bg-[#2d3748]'
        }`}
      >
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
          isOpen ? 'bg-white/20' : 'bg-blue-500/10 text-blue-400'
        }`}>
          {isOpen ? <X size={18} /> : <Menu size={18} />}
        </div>
        <span className="text-xs font-bold tracking-tight">Menu</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.95, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: 12, scale: 0.95, filter: 'blur(10px)' }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="absolute right-0 mt-3 w-64 bg-[#0d111c] border border-white/10 rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.8)] z-[999] overflow-hidden backdrop-blur-2xl max-h-[80vh] overflow-y-auto"
          >
            {/* Header / User Info */}
            <div className="p-4 bg-gradient-to-b from-white/5 to-transparent border-bottom border-white/5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-lg">
                  <User size={20} className="text-white" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-black text-white uppercase tracking-wider">{username || 'Account'}</span>
                  <span className="text-[10px] text-slate-400 font-mono">{connected ? shortAddress : 'Not Connected'}</span>
                </div>
              </div>
            </div>

            <div className="p-2 space-y-1">
              <div className="px-3 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Game Modes
              </div>
              
              <button className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 rounded-xl transition-all group relative overflow-hidden">
                <div className="absolute inset-0 bg-blue-500/0 group-hover:bg-blue-500/5 transition-colors" />
                <div className="flex items-center gap-3 relative z-10">
                  <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500 group-hover:scale-110 transition-transform">
                    <Trophy size={16} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-xs font-bold text-white">Jackpot</span>
                    <span className="text-[10px] text-slate-500">Classic Mode</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 relative z-10">
                  <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                  <ChevronRight size={14} className="text-slate-600 group-hover:text-white transition-colors" />
                </div>
              </button>

              <div className="px-3 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Social
              </div>

              <button 
                onClick={() => {
                  onShowTip();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2.5 hover:bg-white/5 rounded-xl transition-all group relative overflow-hidden"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center text-emerald-500 group-hover:scale-110 transition-transform">
                    <Send size={16} />
                  </div>
                  <div className="flex flex-col items-start">
                    <span className="text-xs font-bold text-white">Tip Player</span>
                    <span className="text-[10px] text-slate-500">Send SOL to user</span>
                  </div>
                </div>
                <ChevronRight size={14} className="text-slate-600 group-hover:text-white transition-colors" />
              </button>

              <div className="h-px bg-white/5 my-2 mx-2" />

              <div className="px-3 py-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
                Support
              </div>

              <button className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white group">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                    <Settings size={14} />
                  </div>
                  <span className="text-xs font-bold">Settings</span>
                </div>
              </button>

              <button 
                onClick={() => {
                  onShowFairness();
                  setIsOpen(false);
                }}
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                    <ShieldCheck size={14} />
                  </div>
                  <span className="text-xs font-bold">Provably Fair</span>
                </div>
              </button>

              <a 
                href="#" 
                className="w-full flex items-center justify-between px-3 py-2 hover:bg-white/5 rounded-xl transition-colors text-slate-400 hover:text-white group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center">
                    <ExternalLink size={14} />
                  </div>
                  <span className="text-xs font-bold">Provably Fair</span>
                </div>
              </a>

              {connected && (
                <>
                  <div className="h-px bg-white/5 my-2 mx-2" />
                  <button
                    onClick={() => {
                      disconnect();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 px-3 py-3 hover:bg-red-500/10 rounded-xl transition-all text-red-500 group"
                  >
                    <div className="w-8 h-8 bg-red-500/10 rounded-lg flex items-center justify-center group-hover:bg-red-500/20 transition-colors">
                      <LogOut size={16} />
                    </div>
                    <span className="text-xs font-bold">Disconnect Wallet</span>
                  </button>
                </>
              )}
            </div>
            
            <div className="p-3 bg-white/[0.02] border-t border-white/5 text-center">
              <span className="text-[9px] text-slate-600 font-bold uppercase tracking-tighter">Rollout v1.0.4</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default UserMenu;
