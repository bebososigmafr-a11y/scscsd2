
import React from 'react';
import { motion } from 'framer-motion';

interface StatsCardProps {
  label: string;
  value: string;
  color: 'blue' | 'gold' | 'slate';
  icon?: React.ReactNode;
}

const StatsCard: React.FC<StatsCardProps> = ({ label, value, color, icon }) => {
  const getColors = () => {
    switch(color) {
      case 'gold': return 'border-yellow-900/10 bg-yellow-900/5 text-yellow-500';
      case 'blue': return 'border-blue-900/10 bg-blue-900/5 text-blue-400';
      default: return 'border-white/5 bg-white/[0.01] text-white';
    }
  };

  const displayValue = value.replace(' SOL', '');

  return (
    <motion.div 
      whileHover={{ scale: 1.02, backgroundColor: "rgba(255, 255, 255, 0.03)" }}
      className={`p-2.5 rounded-xl border flex flex-col gap-0.5 transition-all ${getColors()}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-[8px] uppercase font-black tracking-widest text-slate-500">{label}</span>
        {icon && <span className="opacity-20">{icon}</span>}
      </div>
      <div className="flex items-center gap-1.5">
        {label !== 'YOUR CHANCE' && (
           <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className={`w-3.5 h-3.5 ${color === 'slate' ? 'grayscale opacity-20' : ''}`} alt="sol" />
        )}
        <span className="text-[16px] font-black tracking-tight leading-none">{displayValue}</span>
      </div>
    </motion.div>
  );
};

export default StatsCard;
