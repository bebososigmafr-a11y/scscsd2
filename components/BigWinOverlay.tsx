
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '../types';

interface BigWinOverlayProps {
  winner: Player | null;
  amount: number;
}

const BigWinOverlay: React.FC<BigWinOverlayProps> = ({ winner, amount }) => {
  if (!winner) return null;

  const multiplier = (amount / winner.bet).toFixed(2);

  return (
    <AnimatePresence>
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 flex flex-col items-center justify-center z-[100] pointer-events-none"
      >
        {/* Backdrop Blur/Dim */}
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        />

        {/* Main Winner Card */}
        <motion.div 
          initial={{ scale: 0.8, opacity: 0, y: 10 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", damping: 15, stiffness: 200 }}
          className="relative w-[220px] bg-[#1a2133]/95 rounded-[20px] border border-blue-500/40 shadow-[0_0_40px_rgba(0,0,0,0.6)] p-3.5 flex flex-col items-center overflow-visible backdrop-blur-md"
        >
          {/* Multiplier Badge */}
          <motion.div 
            initial={{ x: 10, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="absolute -top-2 -right-2 bg-[#0f2d2d] border border-[#1d4d4d] rounded-full px-2.5 py-1 shadow-lg z-20"
          >
            <span className="text-[#4ade80] text-[10px] font-black tracking-tight">{multiplier}x</span>
          </motion.div>

          <div className="text-[10px] font-black text-blue-400 uppercase tracking-[0.2em] mb-2 drop-shadow-[0_0_8px_rgba(59,130,246,0.5)]">Winner</div>

          {/* Avatar with Frame */}
          <div className="relative mb-3">
            <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full" />
            <div className="relative p-1 bg-[#161b2c] rounded-[14px] border border-blue-500/50 shadow-inner">
              <img 
                src={winner.avatar} 
                className="w-14 h-14 rounded-[10px] object-cover"
                alt={winner.name} 
              />
            </div>
          </div>

          {/* Winner Info */}
          <div className="flex flex-col items-center gap-0.5 mb-3">
            <span className="text-white font-bold text-xs truncate max-w-[140px]">{winner.name}</span>
            <span className="text-slate-500 font-black text-[9px] uppercase tracking-widest">{winner.chance.toFixed(2)}% Chance</span>
          </div>

          {/* Win Amount */}
          <div className="flex items-center gap-2 bg-black/60 px-4 py-1.5 rounded-lg border border-white/5 w-full justify-center">
            <div className="w-4 h-4 bg-gradient-to-br from-purple-500 to-blue-500 rounded flex items-center justify-center p-0.5">
              <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-full h-full brightness-200" alt="sol" />
            </div>
            <span className="text-lg font-black text-[#4ade80] tracking-tight">
              {amount.toFixed(3)}
            </span>
          </div>

          {/* Particle Burst Effect */}
          <div className="absolute inset-0 pointer-events-none overflow-visible">
            {[...Array(12)].map((_, i) => (
              <motion.div 
                key={i}
                initial={{ scale: 0, x: 0, y: 0 }}
                animate={{ 
                  scale: [0, 1, 0],
                  x: (Math.random() - 0.5) * 400,
                  y: (Math.random() - 0.5) * 400,
                }}
                transition={{ duration: 1, delay: 0.1, repeat: Infinity, repeatDelay: 1 }}
                className="absolute top-1/2 left-1/2 w-1 h-1 bg-blue-400 rounded-full"
              />
            ))}
          </div>
        </motion.div>

        {/* Floating Background Elements */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ 
                opacity: [0, 0.15, 0],
                scale: [0.5, 1.5, 0.5],
                x: [0, (Math.random() - 0.5) * 1000],
                y: [0, (Math.random() - 0.5) * 1000],
              }}
              transition={{ duration: 4, repeat: Infinity, delay: i * 0.5 }}
              className="absolute top-1/2 left-1/2 w-32 h-32 bg-blue-500/20 blur-3xl rounded-full"
            />
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default BigWinOverlay;
