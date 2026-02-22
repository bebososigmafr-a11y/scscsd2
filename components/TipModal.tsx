import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, User, X, AlertCircle } from 'lucide-react';

interface TipModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTip: (username: string, amount: number) => void;
  balance: number;
}

const TipModal: React.FC<TipModalProps> = ({ isOpen, onClose, onTip, balance }) => {
  const [recipient, setRecipient] = useState('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);

    if (!recipient.trim()) {
      setError('Please enter a recipient username');
      return;
    }
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Please enter a valid amount');
      return;
    }
    if (numAmount > balance) {
      setError('Insufficient balance');
      return;
    }

    onTip(recipient.trim(), numAmount);
    setRecipient('');
    setAmount('');
    setError('');
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/90 backdrop-blur-xl"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 40 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 40 }}
            className="relative w-full max-w-md bg-[#0d111c] border border-white/10 rounded-[32px] shadow-[0_30px_100px_rgba(0,0,0,0.9)] overflow-hidden"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                  <Send size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white uppercase tracking-tight">Send Tip</h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Instant Player Transfer</p>
                </div>
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Recipient Username</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-500">
                    <User size={18} />
                  </div>
                  <input
                    type="text"
                    value={recipient}
                    onChange={(e) => setRecipient(e.target.value)}
                    placeholder="Enter username..."
                    autoFocus
                    className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:border-blue-500/50 outline-none transition-all"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between ml-1">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Amount (SOL)</label>
                  <span className="text-[10px] font-black text-slate-600 uppercase">Balance: {balance.toFixed(3)}</span>
                </div>
                <div className="relative">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                    <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-5 h-5 opacity-50" alt="sol" />
                  </div>
                  <input
                    type="number"
                    step="0.001"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.000"
                    className="w-full bg-black/40 border border-white/5 rounded-2xl py-4 pl-12 pr-4 text-white font-bold focus:border-blue-500/50 outline-none transition-all"
                  />
                </div>
              </div>

              {error && (
                <motion.div 
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex items-center gap-2 text-red-500 bg-red-500/10 p-3 rounded-xl border border-red-500/20"
                >
                  <AlertCircle size={16} />
                  <span className="text-xs font-bold">{error}</span>
                </motion.div>
              )}

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white font-black py-4 rounded-2xl flex items-center justify-center gap-2 transition-all active:scale-95 shadow-[0_10px_20px_rgba(37,99,235,0.3)] group mt-2"
              >
                SEND TIP
                <Send size={18} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </button>
            </form>

            <div className="p-4 bg-white/[0.02] border-t border-white/5 text-center">
              <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Secure Peer-to-Peer Transaction</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TipModal;
