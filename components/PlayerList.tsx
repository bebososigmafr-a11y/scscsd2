
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Player } from '../types';

interface PlayerListProps {
  players: Player[];
  onBet: (amount: number) => void;
}

const PlayerList: React.FC<PlayerListProps> = ({ players, onBet }) => {
  const sortedPlayers = [...players].sort((a, b) => b.bet - a.bet);

  return (
    <div className="divide-y divide-white/[0.03]">
      <AnimatePresence initial={false}>
        {sortedPlayers.length === 0 ? (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-8 text-center"
          >
             <div className="text-slate-800 text-[8px] font-black uppercase tracking-widest">Awaiting bets</div>
          </motion.div>
        ) : (
          sortedPlayers.map(player => (
            <motion.div 
              key={player.id} 
              layout
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="p-2.5 flex items-center gap-2.5 hover:bg-white/[0.01] group"
            >
              <div className="relative shrink-0">
                <img src={player.avatar} className="w-8 h-8 rounded-lg object-cover border border-white/5" alt="" />
                <div 
                  className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-[#161b2c]"
                  style={{ backgroundColor: player.color }}
                />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <div className="flex items-center gap-1 min-w-0">
                     <h4 className="text-[11px] font-black truncate text-slate-200">{player.name}</h4>
                     {player.isBot && <span className="bg-blue-500/10 text-[6px] px-0.5 rounded-sm text-blue-500/40 font-black">BOT</span>}
                  </div>
                  <div className="flex items-center gap-0.5">
                     <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-2.5 h-2.5" alt="sol" />
                     <span className="text-[11px] font-black text-white">{player.bet.toFixed(3)}</span>
                  </div>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                   <span className="text-[9px] text-slate-600 font-bold uppercase">Chance</span>
                   <span className="text-[10px] font-black text-blue-400">{player.chance.toFixed(2)}%</span>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
};

export default PlayerList;
