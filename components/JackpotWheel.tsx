
import React, { useEffect, useRef, useState } from 'react';
import { Player } from '../types';

interface JackpotWheelProps {
  status: 'betting' | 'rolling' | 'ended';
  players: Player[];
  onFinished: (winner: Player) => void;
  duration: number;
  timer?: number;
  serverSeed?: string;
  clientSeed?: string;
  nonce?: number;
  winner?: Player | null;
}

const CARD_WIDTH = 150;
const CARD_HEIGHT = 190;
const CARD_SPACING = 12;
const CARD_STEP = CARD_WIDTH + CARD_SPACING;
const TOTAL_ROLL_LENGTH = 180; // Increased for 14s duration

// Helper for SHA-256 in component
async function getFairPercentage(serverSeed: string, clientSeed: string, nonce: number) {
  const message = `${serverSeed}-${clientSeed}-${nonce}`;
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  // Use first 8 characters of hash to get a large number
  const hashInt = parseInt(hashHex.substring(0, 8), 16);
  return (hashInt % 10000) / 100; // Returns 0.00 to 99.99
}

const JackpotWheel: React.FC<JackpotWheelProps> = ({ 
  status, 
  players, 
  onFinished, 
  duration, 
  timer,
  serverSeed,
  clientSeed,
  nonce,
  winner: serverWinner
}) => {
  const [wheelSequence, setWheelSequence] = useState<any[]>([]);
  const [winningIndex, setWinningIndex] = useState<number | null>(null);
  const [isRolling, setIsRolling] = useState(false);
  const [currentOffset, setCurrentOffset] = useState(0);
  const [blurAmount, setBlurAmount] = useState(0);
  
  const passiveTimerRef = useRef<number | null>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (status === 'betting') {
      const generateRibbon = () => {
        const sequence: any[] = [];
        const totalSlots = 350;

        if (players.length === 0) {
          for (let i = 0; i < totalSlots; i++) {
            sequence.push({ isPlaceholder: true, uniqueKey: `empty-${i}` });
          }
        } else {
          // Generate a weighted pool based on chances
          const weightedPool: Player[] = [];
          players.forEach(p => {
            const count = Math.max(1, Math.floor((p.chance / 100) * 100)); // At least 1 slot per player
            for (let j = 0; j < count; j++) {
              weightedPool.push(p);
            }
          });

          // Shuffle the pool slightly to avoid long blocks of the same player
          const shuffledPool = [...weightedPool].sort(() => Math.random() - 0.5);

          for (let i = 0; i < totalSlots; i++) {
            const player = shuffledPool[i % shuffledPool.length];
            sequence.push({ 
              ...player, 
              uniqueKey: `bet-${i}-${player.id}-${Math.random()}` 
            });
          }
        }
        return sequence;
      };

      setWheelSequence(generateRibbon());
      
      if (winningIndex !== null && !isRolling) {
        setWinningIndex(null);
        setIsRolling(false);
        offsetRef.current = 0;
        setCurrentOffset(0);
      }
    }
  }, [players.length, status]); 

  useEffect(() => {
    if (status === 'betting') {
      const crawl = () => {
        offsetRef.current -= 1.35;
        setCurrentOffset(offsetRef.current);
        passiveTimerRef.current = requestAnimationFrame(crawl);
      };
      passiveTimerRef.current = requestAnimationFrame(crawl);
    } else {
      if (passiveTimerRef.current) cancelAnimationFrame(passiveTimerRef.current);
    }
    return () => {
      if (passiveTimerRef.current) cancelAnimationFrame(passiveTimerRef.current);
    };
  }, [status]);

  useEffect(() => {
    let active = true;
    let finishTimeout: ReturnType<typeof setTimeout>;
    let blurInterval: ReturnType<typeof setInterval>;

    if (status === 'rolling' && players.length > 0 && serverWinner) {
      const startRolling = async () => {
        const winner = serverWinner;
        
        if (!active) return;

        const centerPoint = window.innerWidth / 2;
        const currentIdxAtMarker = Math.floor(Math.abs(offsetRef.current - centerPoint) / CARD_STEP);
        
        const currentSequence = [...wheelSequence.slice(0, currentIdxAtMarker + 10)];
        const winIdx = currentIdxAtMarker + TOTAL_ROLL_LENGTH;
        const visualPool = [...players];
        
        for (let i = currentSequence.length; i < winIdx; i++) {
          const randomPlayer = visualPool[Math.floor(Math.random() * visualPool.length)];
          currentSequence.push({ ...randomPlayer, uniqueKey: `roll-${i}-${Math.random()}` });
        }
        
        currentSequence[winIdx] = { ...winner, uniqueKey: `winner-${Date.now()}` };
        
        for (let i = 1; i < 70; i++) {
          const randomPlayer = visualPool[Math.floor(Math.random() * visualPool.length)];
          currentSequence.push({ ...randomPlayer, uniqueKey: `end-${i}-${Math.random()}` });
        }
        
        const shift = (Math.random() - 0.5) * (CARD_WIDTH * 0.85);
        setWheelSequence(currentSequence);
        setWinningIndex(winIdx);

        const targetOffset = -(winIdx * CARD_STEP) + centerPoint - (CARD_WIDTH / 2) + shift;

        setTimeout(() => {
          if (!active) return;
          setIsRolling(true);
          setCurrentOffset(targetOffset);
          
          setBlurAmount(25);
          
          const startTime = Date.now();
          const blurHoldTime = 400;    
          const blurClearFinish = 1000; 

          blurInterval = setInterval(() => {
            if (!active) {
              clearInterval(blurInterval);
              return;
            }
            const elapsed = Date.now() - startTime;
            
            if (elapsed < blurHoldTime) {
              setBlurAmount(25);
            } else if (elapsed < blurClearFinish) {
              const progress = (elapsed - blurHoldTime) / (blurClearFinish - blurHoldTime); 
              setBlurAmount(Math.max(0, 25 * (1 - progress)));
            } else {
              setBlurAmount(0);
              clearInterval(blurInterval);
            }
          }, 20);
        }, 50);

        finishTimeout = setTimeout(() => {
          if (active) {
            onFinished(winner);
            setBlurAmount(0);
          }
        }, duration + 400);
      };

      startRolling();
    }

    return () => {
      active = false;
      if (finishTimeout) clearTimeout(finishTimeout);
      if (blurInterval) clearInterval(blurInterval);
    };
  }, [status, players.length, duration, onFinished, serverSeed, clientSeed, nonce]);

  return (
    <div className="relative w-full h-full flex items-center overflow-hidden bg-black/40 shadow-inner perspective-[2000px]">
      
      <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-[2px] bg-blue-500/50 z-50 shadow-[0_0_15px_rgba(59,130,246,0.8)]">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-t-[12px] border-t-blue-500 drop-shadow-[0_0_10px_#3b82f6]" />
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[12px] border-b-blue-500 drop-shadow-[0_0_10px_#3b82f6]" />
      </div>

      {status === 'rolling' && isRolling && blurAmount > 6 && (
        <div className="absolute inset-0 z-20 pointer-events-none overflow-hidden opacity-30">
          {[...Array(8)].map((_, i) => (
            <div 
              key={i}
              className="absolute h-[1px] bg-blue-400 w-full"
              style={{
                top: `${10 + i * 12}%`,
                left: '-100%',
                animation: `speedLine 0.08s linear infinite`,
              }}
            />
          ))}
        </div>
      )}

      <div className="absolute top-1/2 -translate-y-1/2 left-0 w-full h-full flex items-center">
        <div 
          className="flex items-center will-change-transform transform-gpu"
          style={{
            gap: `${CARD_SPACING}px`,
            transform: `translateX(${currentOffset}px)`,
            // Cubic-bezier optimized for 10s spin: Snappy start, long clear suspense phase
            transition: isRolling 
              ? `transform ${duration}ms cubic-bezier(0.1, 1, 0.1, 1)` 
              : 'none',
            filter: blurAmount > 0 ? `blur(${blurAmount}px)` : 'none'
          }}
        >
          {wheelSequence.map((item, i) => {
            const isWinner = winningIndex === i && status === 'ended';
            
            if (item.isPlaceholder) {
              return (
                <div 
                  key={item.uniqueKey}
                  style={{ width: `${CARD_WIDTH}px`, height: `${CARD_HEIGHT}px` }}
                  className="shrink-0 rounded-xl border border-white/5 bg-[#161b2c]/20 flex items-center justify-center opacity-30 shadow-inner"
                >
                  <div className="flex flex-col items-center gap-1">
                    <span className="material-icons text-xl text-blue-500/20">question_mark</span>
                    <span className="text-[6px] font-black uppercase text-blue-500/10 tracking-widest">Awaiting</span>
                  </div>
                </div>
              );
            }

            return (
              <div 
                key={item.uniqueKey}
                className={`shrink-0 transition-all duration-700 ${isWinner ? 'scale-110 z-40' : 'z-10'}`}
                style={{ width: `${CARD_WIDTH}px`, height: `${CARD_HEIGHT}px` }}
              >
                <div 
                  className={`w-full h-full rounded-2xl border flex flex-col items-center p-3 relative transition-all duration-500 ${
                    isWinner 
                      ? 'border-blue-500 bg-[#1e293b] shadow-[0_0_60px_rgba(59,130,246,0.5)]' 
                      : 'border-white/10 bg-[#161b2c] shadow-lg'
                  }`}
                >
                  <div className="relative w-full aspect-square rounded-xl overflow-hidden border-2 border-white/5 mb-3 bg-black/40 shadow-inner">
                    <img 
                      src={item.avatar} 
                      className="w-full h-full object-cover" 
                      alt="" 
                      loading="eager"
                      onError={(e) => { e.currentTarget.src = 'https://picsum.photos/200'; }}
                    />
                    <div className="absolute top-1.5 right-1.5">
                       <div 
                          className="w-2 h-2 rounded-full shadow-[0_0_8px_currentColor]"
                          style={{ color: item.color, backgroundColor: 'currentColor' }}
                        />
                    </div>
                  </div>

                  <div className="flex flex-col items-center w-full gap-2">
                    <div className="flex items-center gap-1.5 text-white/90 font-bold">
                      <span className="text-[11px] truncate max-w-[70px]">{item.name}</span>
                      <span className="text-white/20">|</span>
                      <span className="text-[10px] text-blue-400">{item.chance.toFixed(2)}%</span>
                    </div>

                    <div className="flex items-center gap-2 bg-black/50 px-4 py-1.5 rounded-xl border border-white/5 shadow-inner w-full justify-center">
                      <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-3 h-3" alt="sol" />
                      <span className="text-[14px] font-black text-white tracking-tight">{item.bet.toFixed(3)}</span>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-[#05070a] via-[#05070a]/40 to-transparent pointer-events-none z-40" />
      <div className="absolute inset-y-0 right-0 w-1/3 bg-gradient-to-l from-[#05070a] via-[#05070a]/40 to-transparent pointer-events-none z-40" />

      {status === 'betting' && (
        <div className="absolute inset-0 flex items-center justify-center z-[100] pointer-events-none">
          <div className="flex flex-col items-center animate-in zoom-in duration-300">
             {players.length < 2 ? (
               <div className="bg-black/70 backdrop-blur-2xl rounded-3xl px-12 py-6 border border-white/10 shadow-2xl flex flex-col items-center">
                 <span className="text-lg font-game font-black italic text-blue-400 animate-pulse tracking-[0.2em] uppercase mb-1">Waiting for Players...</span>
                 <span className="text-[8px] font-black text-white/40 uppercase tracking-[0.5em]">2 Bettors Required to Start</span>
               </div>
             ) : (
               <div className="flex flex-col items-center">
                 <span className="text-[14px] font-black text-blue-500 drop-shadow-[0_0_10px_#3b82f6] uppercase tracking-[0.6em] mb-0 opacity-80">ROLLING IN</span>
                 <span className="text-8xl font-game font-black italic text-white drop-shadow-[0_0_35px_#3b82f6] tracking-tighter leading-none">{timer}</span>
               </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
};

export default React.memo(JackpotWheel);
