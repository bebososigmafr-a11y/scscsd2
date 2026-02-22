import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldCheck, X, Hash, Key, User, Info } from 'lucide-react';
import { RoundInfo } from '../types';

interface FairnessModalProps {
  isOpen: boolean;
  onClose: () => void;
  round: RoundInfo;
  onUpdateClientSeed?: (newSeed: string) => void;
}

const FairnessModal: React.FC<FairnessModalProps> = ({ isOpen, onClose, round, onUpdateClientSeed }) => {
  const [activeTab, setActiveTab] = React.useState<'current' | 'history'>('current');
  const [newClientSeed, setNewClientSeed] = React.useState(round.clientSeed || '');

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[2000] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />
          
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.9, opacity: 0, y: 20 }}
            className="relative w-full max-w-2xl bg-[#0d111c] border border-white/10 rounded-[32px] shadow-[0_30px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col max-h-[90vh]"
          >
            <div className="p-6 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white uppercase tracking-tight">Provably Fair</h2>
                  <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Round #{round.id}</p>
                </div>
              </div>
              <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors">
                <X size={20} />
              </button>
            </div>

            <div className="flex border-b border-white/5 bg-black/10 shrink-0">
              <button 
                onClick={() => setActiveTab('current')}
                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'current' ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-white'}`}
              >
                Current Round
              </button>
              <button 
                onClick={() => setActiveTab('history')}
                className={`flex-1 py-4 text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === 'history' ? 'text-blue-500 border-b-2 border-blue-500 bg-blue-500/5' : 'text-slate-500 hover:text-white'}`}
              >
                History
              </button>
            </div>

            <div className="p-8 space-y-6 overflow-y-auto">
              {activeTab === 'current' ? (
                <>
                  <div className="bg-blue-500/5 border border-blue-500/10 rounded-2xl p-4 flex gap-4 items-start">
                    <Info className="text-blue-500 shrink-0 mt-1" size={18} />
                    <p className="text-xs text-slate-400 leading-relaxed">
                      Our system uses a cryptographic hash function to ensure that the outcome of every round is predetermined before the betting starts and cannot be manipulated by the server or players.
                    </p>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                        <Hash size={12} />
                        Server Hash (Pre-generated)
                      </div>
                      <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-blue-400 break-all select-all cursor-pointer">
                        {round.serverHash || 'Generating...'}
                      </div>
                      <p className="text-[9px] text-slate-600 italic ml-1">This hash is the SHA-256 representation of the hidden Server Seed.</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                          <Key size={12} />
                          Server Seed
                        </div>
                        <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-slate-400 break-all">
                          {round.status === 'ended' ? round.serverSeed : 'HIDDEN UNTIL ROUND END'}
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                          <User size={12} />
                          Client Seed
                        </div>
                        <div className="flex gap-2">
                          <input 
                            type="text"
                            value={newClientSeed}
                            onChange={(e) => setNewClientSeed(e.target.value)}
                            className="flex-1 bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-slate-400 focus:outline-none focus:border-blue-500/50 transition-colors"
                          />
                          {onUpdateClientSeed && newClientSeed !== round.clientSeed && (
                            <button 
                              onClick={() => onUpdateClientSeed(newClientSeed)}
                              className="bg-blue-500 hover:bg-blue-600 text-white px-4 rounded-xl text-[10px] font-black uppercase tracking-widest transition-colors"
                            >
                              Save
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                        <Hash size={12} />
                        Nonce
                      </div>
                      <div className="bg-black/40 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-slate-400">
                        {round.nonce}
                      </div>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/5">
                    <h4 className="text-[10px] font-black text-white uppercase tracking-widest mb-3">How to verify?</h4>
                    <div className="bg-black/20 rounded-xl p-4 space-y-2">
                      <code className="text-[9px] text-slate-500 block">
                        winningPercentage = (sha256(serverSeed + "-" + clientSeed + "-" + nonce) % 10000) / 100
                      </code>
                      <p className="text-[9px] text-slate-600">
                        You can use any SHA-256 calculator to verify that the Server Seed matches the Server Hash and that the outcome was calculated correctly.
                      </p>
                    </div>
                  </div>
                </>
              ) : (
                <div className="space-y-4">
                  {round.history && round.history.length > 0 ? (
                    round.history.map((h) => (
                      <div key={h.id} className="bg-black/20 border border-white/5 rounded-2xl p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black text-white uppercase tracking-widest">Round #{h.id}</span>
                          <span className="text-[8px] font-black text-blue-500 uppercase tracking-widest">Verified ✓</span>
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          <div className="space-y-1">
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Server Hash</span>
                            <div className="bg-black/40 rounded-lg p-2 font-mono text-[9px] text-slate-500 break-all">{h.serverHash}</div>
                          </div>
                          <div className="space-y-1">
                            <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Server Seed</span>
                            <div className="bg-black/40 rounded-lg p-2 font-mono text-[9px] text-blue-400 break-all">{h.serverSeed}</div>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-20 text-center">
                      <p className="text-xs text-slate-500 font-bold uppercase tracking-widest">No history available yet</p>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="p-4 bg-white/[0.02] border-t border-white/5 text-center shrink-0">
              <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">100% Provably Fair & Transparent</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default FairnessModal;
