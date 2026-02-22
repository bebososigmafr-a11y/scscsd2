
import React, { useState } from 'react';

interface BettingControlsProps {
  onBet: (amount: number) => void;
  balance: number;
  disabled: boolean;
}

const BettingControls: React.FC<BettingControlsProps> = ({ onBet, balance, disabled }) => {
  const [betAmount, setBetAmount] = useState<string>('0.000');

  const adjustBet = (multiplier: number | 'max' | 'half' | 'plus-0.1' | 'plus-1') => {
    let current = parseFloat(betAmount) || 0;
    let next = 0;

    if (multiplier === 'max') next = balance;
    else if (multiplier === 'half') next = current / 2;
    else if (multiplier === 'plus-0.1') next = current + 0.1;
    else if (multiplier === 'plus-1') next = current + 1;
    else if (typeof multiplier === 'number') next = current * multiplier;

    setBetAmount(Math.min(next, balance).toFixed(3));
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-2 w-full">
      <div className="flex gap-1 w-full sm:w-auto">
        {[
          { label: '+0.1', action: () => adjustBet('plus-0.1') },
          { label: '+1', action: () => adjustBet('plus-1') },
          { label: '1/2', action: () => adjustBet('half') },
          { label: '2x', action: () => adjustBet(2) },
          { label: 'Max', action: () => adjustBet('max') },
        ].map(btn => (
          <button
            key={btn.label}
            onClick={btn.action}
            disabled={disabled}
            className="flex-1 sm:flex-initial h-9 px-2.5 bg-white/5 hover:bg-white/10 disabled:opacity-20 text-slate-400 font-black text-[9px] uppercase rounded-lg border border-white/5 transition-all active:scale-95"
          >
            {btn.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex items-center bg-[#0f172a] rounded-lg border border-white/10 px-3 h-9 group focus-within:border-blue-500/30 transition-colors">
        <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-4 h-4 mr-2.5 opacity-40 group-focus-within:opacity-100" alt="sol" />
        <input
          type="number"
          value={betAmount}
          onChange={(e) => setBetAmount(e.target.value)}
          disabled={disabled}
          className="bg-transparent border-none outline-none text-white text-[12px] font-black w-full"
          placeholder="0.000"
        />
        <button 
          onClick={() => setBetAmount('0.000')}
          className="text-slate-600 hover:text-white transition-colors ml-1"
        >
          <span className="material-icons text-sm">close</span>
        </button>
      </div>

      <button
        onClick={() => onBet(parseFloat(betAmount))}
        disabled={disabled || parseFloat(betAmount) <= 0}
        className="h-9 px-5 bg-blue-600 hover:bg-blue-500 disabled:bg-slate-800 disabled:opacity-30 text-white font-black uppercase text-[10px] tracking-widest rounded-lg transition-all active:scale-95 whitespace-nowrap"
      >
        Place Bet
      </button>
    </div>
  );
};

export default BettingControls;
