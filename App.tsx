
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Info, ShieldCheck, Hash } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useWallet } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { Player, RoundInfo, WinnerHistory, ChatMessage } from './types';
import { BOT_NAMES, AVATARS, COLORS, CHAT_PHRASES } from './constants';
import JackpotWheel from './components/JackpotWheel';
import BettingControls from './components/BettingControls';
import StatsCard from './components/StatsCard';
import WinnerCard from './components/WinnerCard';
import PlayerList from './components/PlayerList';
import Chat from './components/Chat';
import BigWinOverlay from './components/BigWinOverlay';
import UserMenu from './components/UserMenu';
import UsernameModal from './components/UsernameModal';
import FairnessModal from './components/FairnessModal';
import TipModal from './components/TipModal';

const ROUND_COOLDOWN = 15; 
const WHEEL_DURATION = 14000; // Increased to 14s for maximum suspense

const SPECIAL_WALLET = "GYsuzVtCyQejSGivRHtBmw6PLJoRnyqYqAh2ZKync21P";

// Helper for SHA-256
async function sha256(message: string) {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

const App: React.FC = () => {
  const { publicKey, connected } = useWallet();
  const [balance, setBalance] = useState(0);
  const [username, setUsername] = useState<string | null>(null);
  const [showUsernameModal, setShowUsernameModal] = useState(false);
  const [showFairnessModal, setShowFairnessModal] = useState(false);
  const [showTipModal, setShowTipModal] = useState(false);
  const [players, setPlayers] = useState<Player[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [round, setRound] = useState<RoundInfo>({
    id: 4554,
    winner: null,
    totalPot: 0,
    status: 'betting',
    timer: ROUND_COOLDOWN,
    serverHash: '',
    serverSeed: '',
    clientSeed: 'ROLLOUT_COMMUNITY_SEED',
    nonce: 0,
    history: []
  });
  const [lastWinner, setLastWinner] = useState<WinnerHistory | null>({
    id: 4553,
    name: 'qx1xy',
    avatar: 'https://picsum.photos/seed/qx1xy/200',
    amount: 0.003,
    chance: 33.33
  });
  const [luckiestWin, setLuckiestWin] = useState<WinnerHistory | null>({
    id: 4479,
    name: 'gambitx23',
    avatar: 'https://picsum.photos/seed/gambit/200',
    amount: 0.120,
    chance: 3.20
  });

  const socketRef = useRef<WebSocket | null>(null);
  const publicKeyRef = useRef<string | null>(null);

  useEffect(() => {
    publicKeyRef.current = publicKey ? publicKey.toBase58() : null;
  }, [publicKey]);

  useEffect(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const connect = () => {
      const socket = new WebSocket(`${protocol}//${window.location.host}`);
      socketRef.current = socket;

      socket.onopen = () => {
        console.log('WebSocket Connected');
        if (publicKeyRef.current) {
          socket.send(JSON.stringify({ type: 'CHECK_USER', publicKey: publicKeyRef.current }));
          socket.send(JSON.stringify({ type: 'GET_BALANCE', publicKey: publicKeyRef.current }));
        }
      };

      socket.onmessage = (event) => {
        const message = JSON.parse(event.data);

        switch (message.type) {
          case 'INIT':
            setRound(message.state.round);
            setPlayers(message.state.players);
            setMessages(message.state.messages);
            break;
          case 'ROUND_UPDATE':
            setRound(message.round);
            if (message.players) setPlayers(message.players);
            break;
          case 'TIMER_UPDATE':
            setRound(prev => ({ ...prev, timer: message.timer }));
            break;
          case 'PLAYERS_UPDATE':
            setPlayers(message.players);
            break;
          case 'CHAT_UPDATE':
            setMessages(prev => [...prev.slice(-49), message.message]);
            break;
          case 'WINNER_DETERMINED':
            setRound(prev => ({ ...prev, winner: message.winner, status: 'rolling' }));
            break;
          case 'ROUND_ENDED':
            setRound(message.round);
            break;
          case 'BALANCE_UPDATE':
            if (publicKeyRef.current === message.publicKey) {
              setBalance(message.balance);
            }
            break;
          case 'USER_STATUS':
            if (publicKeyRef.current === message.publicKey) {
              if (message.username) {
                setUsername(message.username);
                setShowUsernameModal(false);
              } else {
                setShowUsernameModal(true);
              }
            }
            break;
          case 'USERNAME_SET':
            if (publicKeyRef.current === message.publicKey) {
              setUsername(message.username);
              setShowUsernameModal(false);
            }
            break;
          case 'ERROR':
            alert(message.message);
            break;
        }
      };

      socket.onclose = () => {
        console.log('WebSocket Disconnected. Retrying...');
        setTimeout(connect, 2000);
      };
    };

    connect();

    return () => {
      if (socketRef.current) {
        socketRef.current.onclose = null;
        socketRef.current.close();
      }
    };
  }, []);

  useEffect(() => {
    if (connected && publicKey) {
      const address = publicKey.toBase58();
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: 'CHECK_USER', publicKey: address }));
        socketRef.current.send(JSON.stringify({ type: 'GET_BALANCE', publicKey: address }));
      }
    } else {
      setBalance(0);
      setUsername(null);
      setShowUsernameModal(false);
    }
  }, [connected, publicKey]);

  const handleSetUsername = (name: string) => {
    if (publicKey) {
      const address = publicKey.toBase58();
      
      // Sync with server
      if (socketRef.current?.readyState === WebSocket.OPEN) {
        socketRef.current.send(JSON.stringify({ type: 'SET_USERNAME', publicKey: address, username: name }));
      }

      addChatMessage(`Just joined the arena! 🚀`, name, `https://picsum.photos/seed/${address}/200`, false);
    }
  };

  const handleTip = (recipient: string, amount: number) => {
    if (!connected || !publicKey) return;
    if (amount > balance) return;

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ 
        type: 'TIP_PLAYER', 
        from: publicKey.toBase58(), 
        to: recipient, 
        amount 
      }));
      addChatMessage(`Just tipped ${recipient} ${amount.toFixed(3)} SOL! 💎`, username || 'Me', `https://picsum.photos/seed/${publicKey.toBase58()}/200`, false);
    }
  };

  const handleUpdateClientSeed = (newSeed: string) => {
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'UPDATE_CLIENT_SEED', clientSeed: newSeed }));
    }
    addChatMessage(`Updated client seed to: ${newSeed}`, username || 'Me', `https://picsum.photos/seed/${publicKey?.toBase58()}/200`, false);
  };

  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playersRef = useRef(players);
  
  useEffect(() => {
    playersRef.current = players;
  }, [players]);

  const updateChances = useCallback((currentPlayers: Player[]) => {
    const total = currentPlayers.reduce((acc, p) => acc + p.bet, 0);
    return currentPlayers.map(p => ({
      ...p,
      chance: total > 0 ? (p.bet / total) * 100 : 0
    }));
  }, []);

  const addChatMessage = useCallback((text: string, user: string, avatar: string, isBot = true, isWinner = false) => {
    const newMessage: ChatMessage = {
      id: Math.random().toString(36).substr(2, 9),
      user,
      avatar,
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isBot,
      isWinner
    };
    
    if (!isBot && socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'CHAT_MESSAGE', chatMessage: newMessage }));
    } else {
      setMessages(prev => [...prev.slice(-40), newMessage]);
    }
  }, []);

  useEffect(() => {
    // Local bot logic removed - handled by server
  }, [round.status, players.length, updateChances, addChatMessage]);

  useEffect(() => {
    // Local timer logic removed - handled by server
  }, [round.status]);

  const handlePlaceBet = (amount: number) => {
    if (!connected || !publicKey) {
      alert("Please connect your wallet first!");
      return;
    }
    if (amount > balance || round.status !== 'betting' || amount <= 0) return;
    
    const userId = publicKey.toBase58();
    const displayName = username || userId.slice(0, 4) + '...' + userId.slice(-4);
    
    const player = {
      id: userId,
      name: displayName,
      avatar: `https://picsum.photos/seed/${userId}/200`,
      bet: amount,
      color: '#3b82f6',
      isBot: false
    };

    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify({ type: 'PLACE_BET', player }));
      setBalance(prev => prev - amount);
    }
  };

  const onWheelFinished = (winner: Player) => {
    const fee = round.totalPot * 0.05;
    const winnerAmount = round.totalPot * 0.95;

    setRound(prev => ({ ...prev, winner, status: 'ended' }));
    
    setLastWinner({
      id: round.id,
      name: winner.name,
      avatar: winner.avatar,
      amount: winnerAmount,
      chance: winner.chance
    });

    if (winner.chance < (luckiestWin?.chance || 100)) {
      setLuckiestWin({
        id: round.id,
        name: winner.name,
        avatar: winner.avatar,
        amount: winnerAmount,
        chance: winner.chance
      });
    }

    addChatMessage(`Just won ${winnerAmount.toFixed(3)} SOL with ${winner.chance.toFixed(2)}%!! 🔥🔥`, winner.name, winner.avatar, winner.isBot, true);
  };

  const totalPot = players.reduce((acc, p) => acc + p.bet, 0);
  useEffect(() => {
    setRound(prev => ({ ...prev, totalPot }));
  }, [totalPot]);

  const userPlayer = players.find(p => connected && publicKey && p.id === publicKey.toBase58());

  return (
    <div className="min-h-screen flex flex-col bg-[#05070a] text-white selection:bg-blue-500/30">
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex-1 max-w-[1700px] mx-auto w-full p-2.5 flex flex-col gap-3"
      >
        
        <div className="relative z-[100] flex flex-col md:flex-row items-center justify-between gap-2.5 p-2 bg-[#161b2c]/40 rounded-xl border border-white/5 backdrop-blur-sm shadow-sm">
           <div className="flex items-center justify-between w-full md:w-auto gap-3">
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-[#1e293b] px-3 py-1.5 rounded-lg border border-white/5 shadow-inner">
                  <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center">
                      <img src="https://cryptologos.cc/logos/solana-sol-logo.png" className="w-3 h-3 brightness-200" alt="sol" />
                  </div>
                  <div className="flex flex-col">
                      <span className="text-[8px] text-slate-500 font-black uppercase leading-none">Balance</span>
                      <span className="text-[11px] font-black">{balance.toFixed(3)}</span>
                  </div>
                </div>
                <div className="wallet-adapter-custom">
                  <WalletMultiButton />
                </div>
              </div>
              <div className="md:hidden flex-shrink-0">
                <UserMenu 
                  username={username} 
                  balance={balance} 
                  onShowTip={() => setShowTipModal(true)} 
                  onShowFairness={() => setShowFairnessModal(true)}
                />
              </div>
           </div>

           <div className="flex-1 w-full max-w-xl">
              <BettingControls onBet={handlePlaceBet} balance={balance} disabled={round.status !== 'betting'} />
           </div>

           <div className="hidden md:block flex-shrink-0">
              <UserMenu 
                username={username} 
                balance={balance} 
                onShowTip={() => setShowTipModal(true)} 
                onShowFairness={() => setShowFairnessModal(true)}
              />
           </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 flex-1 overflow-hidden">
          <div className="lg:col-span-9 flex flex-col gap-3 h-full">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
              <StatsCard label="JACKPOT VALUE" value={`${totalPot.toFixed(3)} SOL`} color="blue" />
              <StatsCard label="MEGA JACKPOT" value="0.568 SOL" color="gold" icon={<Info size={12} />} />
              <StatsCard label="YOUR WAGER" value={`${(userPlayer?.bet || 0).toFixed(3)} SOL`} color="slate" />
              <StatsCard label="YOUR CHANCE" value={`${(userPlayer?.chance || 0).toFixed(2)}%`} color="slate" />
            </div>

            <div className="relative bg-[#0a0f1d] rounded-2xl border border-white/5 overflow-hidden h-[240px] shadow-lg flex flex-col items-center justify-center p-0 perspective group/arena">
              <div className="absolute top-1 text-center z-20 pointer-events-none">
                 <h2 className="text-white/20 font-game text-[10px] tracking-widest uppercase">
                    {round.status === 'rolling' ? 'ROLLING' : round.status === 'ended' ? 'DONE' : 'BETS OPEN'}
                 </h2>
              </div>

              <JackpotWheel 
                status={round.status} 
                players={players} 
                onFinished={onWheelFinished} 
                duration={WHEEL_DURATION}
                timer={round.timer}
                serverSeed={round.serverSeed}
                clientSeed={round.clientSeed}
                nonce={round.nonce}
                winner={round.winner}
              />

              <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-4 z-30">
                <button 
                  onClick={() => setShowFairnessModal(true)}
                  className="flex items-center gap-1.5 px-3 py-1 bg-black/40 hover:bg-black/60 border border-white/5 rounded-full transition-all group"
                >
                  <ShieldCheck size={10} className="text-blue-500 group-hover:scale-110 transition-transform" />
                  <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest group-hover:text-white transition-colors">Provably Fair</span>
                </button>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-black/20 border border-white/5 rounded-full">
                  <Hash size={10} className="text-slate-600" />
                  <span className="text-[8px] font-mono text-slate-600 truncate max-w-[100px]">{round.serverHash}</span>
                </div>
              </div>
              
              {round.status === 'ended' && (
                <BigWinOverlay winner={round.winner} amount={round.totalPot * 0.95} />
              )}
            </div>

            <div className="flex items-center justify-between text-[9px] text-slate-600 font-bold uppercase tracking-widest bg-[#161b2c]/10 p-2.5 rounded-lg border border-white/5">
               <div className="flex items-center gap-3">
                 <ShieldCheck size={12} className="text-blue-500" /> Hash: <span className="text-slate-500 font-mono truncate max-w-[150px]">{round.serverHash}</span>
               </div>
               <div className="flex items-center gap-3">
                  <span>Seed: <span className="text-slate-500">{round.status === 'ended' ? round.serverSeed : '—'}</span></span>
                  <span className="text-blue-500/50"># {round.id}</span>
               </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-3 min-w-0">
            <div className="flex flex-col gap-2">
              <WinnerCard type="Last Winner" data={lastWinner} />
              <WinnerCard type="Luckiest Win" data={luckiestWin} />
            </div>

            <div className="flex-1 grid grid-rows-2 gap-3 min-h-0">
               <div className="flex flex-col bg-[#161b2c]/30 rounded-xl border border-white/5 overflow-hidden shadow-sm backdrop-blur-sm min-h-0">
                <div className="p-3 border-b border-white/5 flex items-center justify-between bg-black/20 shrink-0">
                  <h3 className="font-black flex items-center gap-2 uppercase text-[9px] tracking-widest text-slate-400">
                     {players.length} Players
                  </h3>
                  <div className="px-1.5 py-0.5 bg-blue-500/10 text-blue-500 rounded-sm text-[8px] font-black border border-blue-500/10">LIVE</div>
                </div>
                <div className="flex-1 overflow-y-auto custom-scrollbar">
                  <PlayerList players={players} onBet={handlePlaceBet} />
                </div>
              </div>

              <div className="rounded-xl border border-white/5 overflow-hidden shadow-sm min-h-0">
                <Chat 
                  messages={messages} 
                  onSendMessage={(text) => {
                    const userId = connected && publicKey ? publicKey.toBase58() : 'Guest';
                    const userName = username || (connected && publicKey ? userId.slice(0, 4) + '...' + userId.slice(-4) : 'Guest');
                    const userAvatar = connected && publicKey ? `https://picsum.photos/seed/${userId}/200` : 'https://picsum.photos/seed/guest/200';
                    addChatMessage(text, userName, userAvatar, false);
                  }} 
                />
              </div>
            </div>
          </div>
        </div>
      </motion.main>

      <UsernameModal 
        isOpen={showUsernameModal} 
        onSubmit={handleSetUsername} 
        existingPlayers={players.map(p => ({ name: p.name, isBot: p.isBot }))}
        botNames={BOT_NAMES}
      />

      <FairnessModal 
        isOpen={showFairnessModal} 
        onClose={() => setShowFairnessModal(false)} 
        round={round}
        onUpdateClientSeed={handleUpdateClientSeed}
      />

      <TipModal 
        isOpen={showTipModal} 
        onClose={() => setShowTipModal(false)} 
        onTip={handleTip}
        balance={balance}
      />
      
      <footer className="h-8 px-4 flex items-center justify-between opacity-20 text-[8px] font-black uppercase tracking-widest border-t border-white/5 shrink-0">
         <div>&copy; ROLLOUT</div>
         <div className="flex gap-4">
           <a href="#" className="hover:text-blue-500">Provably Fair</a>
           <a href="#" className="hover:text-blue-500">Support</a>
         </div>
      </footer>
    </div>
  );
};

export default App;
