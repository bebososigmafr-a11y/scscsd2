
import React from 'react';
import { motion } from 'framer-motion';
import { WinnerHistory } from '../types';

interface WinnerCardProps {
  type: string;
  data: WinnerHistory | null;
}

const WinnerCard: React.FC<WinnerCardProps> = ({ type, data }) => {
  if (!data) return (
    <div className="p-2.5 glass rounded-xl border border-white/5 animate-pulse">
        <div className="text-[8px] text-slate-500 font-bold uppercase mb-2">{type}</div>
        <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded bg-slate-800" />
            <div className="h-2 w-16 bg-slate-800 rounded" />
        </div>
    </div>
  );

  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.03)" }}
      className="p-2.5 glass rounded-xl border border-white/5 group transition-colors"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-[8px] text-slate-500 font-black uppercase tracking-widest">{type}</span>
        <span className="text-[8px] text-slate-600 font-bold"># {data.id}</span>
      </div>
      
      <div className="flex items-center gap-2.5 min-w-0">
        <img src={data.avatar} className="w-8 h-8 rounded-lg object-cover border border-white/5" alt="" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h4 className="text-[11px] font-black truncate">{data.name}</h4>
            <div className="flex items-center gap-0.5 text-blue-400">
                <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-2.5 h-2.5" alt="sol" />
                <span className="text-[11px] font-black">{data.amount.toFixed(3)}</span>
            </div>
          </div>
          <div className="flex items-center justify-between mt-0.5">
             <span className="text-[9px] text-yellow-500/80 font-bold">{data.chance.toFixed(2)}%</span>
             <span className="text-[9px] text-green-500 font-black tracking-widest">WIN</span>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default WinnerCard;
