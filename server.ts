import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import crypto from "crypto";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server });

const PORT = 3000;
const ROUND_COOLDOWN = 15;

// Game State
let gameState = {
  round: {
    id: 4554,
    winner: null,
    totalPot: 0,
    status: 'betting',
    timer: ROUND_COOLDOWN,
    serverHash: '',
    serverSeed: '',
    clientSeed: 'ROLLOUT_COMMUNITY_SEED',
    nonce: 0,
    history: [] as any[]
  },
  players: [] as any[],
  messages: [] as any[],
  balances: {} as Record<string, number>, // Track balances by public key
  usernames: {} as Record<string, string> // Track publicKey -> username
};

// Helper for SHA-256 on server
function sha256(message: string) {
  return crypto.createHash('sha256').update(message).digest('hex');
}

async function initNewRound() {
  const seed = crypto.randomBytes(16).toString('hex');
  const hash = sha256(seed);
  
  gameState.round = {
    ...gameState.round,
    id: gameState.round.id + 1,
    winner: null,
    totalPot: 0,
    status: 'betting',
    timer: ROUND_COOLDOWN,
    serverSeed: seed,
    serverHash: hash,
    nonce: gameState.round.nonce + 1
  };
  gameState.players = [];
  broadcast({ type: 'ROUND_UPDATE', round: gameState.round, players: gameState.players });
}

function broadcast(data: any) {
  const message = JSON.stringify(data);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(message);
    }
  });
}

// Initial seed
const initialSeed = crypto.randomBytes(16).toString('hex');
gameState.round.serverSeed = initialSeed;
gameState.round.serverHash = sha256(initialSeed);

// Game Loop
setInterval(() => {
  if (gameState.round.status === 'betting') {
    if (gameState.players.length >= 2) {
      gameState.round.timer--;
      if (gameState.round.timer <= 0) {
        gameState.round.status = 'rolling';
        broadcast({ type: 'ROUND_UPDATE', round: gameState.round });
        
        // Calculate winner
        setTimeout(() => {
           calculateWinner();
        }, 500);
      } else {
        broadcast({ type: 'TIMER_UPDATE', timer: gameState.round.timer });
      }
    } else {
      gameState.round.timer = ROUND_COOLDOWN;
    }
  }
}, 1000);

async function calculateWinner() {
  const totalBet = gameState.players.reduce((sum, p) => sum + p.bet, 0);
  if (totalBet === 0) {
    initNewRound();
    return;
  }

  // Provably Fair Calculation
  const message = `${gameState.round.serverSeed}-${gameState.round.clientSeed}-${gameState.round.nonce}`;
  const hashHex = sha256(message);
  const hashInt = parseInt(hashHex.substring(0, 8), 16);
  const winningPercentage = (hashInt % 10000) / 100;
  const winningTicket = (winningPercentage / 100) * totalBet;

  let cumulative = 0;
  let winner = gameState.players[gameState.players.length - 1];
  for (const p of gameState.players) {
    cumulative += p.bet;
    if (winningTicket <= cumulative) {
      winner = p;
      break;
    }
  }

  gameState.round.winner = winner;
  gameState.round.status = 'rolling'; // Keep rolling state for clients to animate
  broadcast({ type: 'WINNER_DETERMINED', winner, winningPercentage });

  // Wait for animation to finish (14s duration + some buffer)
  setTimeout(() => {
    gameState.round.status = 'ended';
    
    // Update winner balance
    if (winner && !winner.isBot) {
      const winnerAmount = totalBet * 0.95;
      gameState.balances[winner.id] = (gameState.balances[winner.id] || 0) + winnerAmount;
      broadcast({ type: 'BALANCE_UPDATE', publicKey: winner.id, balance: gameState.balances[winner.id] });
    }

    // Add to history
    gameState.round.history = [
      {
        id: gameState.round.id,
        serverSeed: gameState.round.serverSeed,
        serverHash: gameState.round.serverHash,
        clientSeed: gameState.round.clientSeed,
        nonce: gameState.round.nonce
      },
      ...gameState.round.history
    ].slice(0, 10);

    broadcast({ type: 'ROUND_ENDED', round: gameState.round });

    // Start next round after 6s
    setTimeout(() => {
      initNewRound();
    }, 6000);
  }, 15000);
}

// Bot Logic (Server Side)
const BOT_NAMES = ["SolWhale", "DegenKing", "MoonBoy", "DiamondHands", "PaperHands", "Satoshi", "Vitalik", "CZ_Binance", "ElonMusk", "GigaChad"];
const AVATARS = [
  "https://picsum.photos/seed/1/200", "https://picsum.photos/seed/2/200", "https://picsum.photos/seed/3/200",
  "https://picsum.photos/seed/4/200", "https://picsum.photos/seed/5/200", "https://picsum.photos/seed/6/200"
];
const COLORS = ["#3b82f6", "#ef4444", "#10b981", "#f59e0b", "#8b5cf6", "#ec4899"];

setInterval(() => {
  if (gameState.round.status === 'betting' && gameState.players.length < 15) {
    if (Math.random() > 0.7) {
      const betAmount = parseFloat((0.01 + Math.random() * 0.1).toFixed(3));
      const randomName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
      const randomAvatar = AVATARS[Math.floor(Math.random() * AVATARS.length)];
      
      const newBot = {
        id: 'bot_' + Math.random().toString(36).substr(2, 9),
        name: randomName,
        avatar: randomAvatar,
        bet: betAmount,
        chance: 0,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        isBot: true
      };

      gameState.players.push(newBot);
      
      // Update chances
      const total = gameState.players.reduce((acc, p) => acc + p.bet, 0);
      gameState.round.totalPot = total;
      gameState.players = gameState.players.map(p => ({
        ...p,
        chance: (p.bet / total) * 100
      }));

      broadcast({ type: 'PLAYERS_UPDATE', players: gameState.players });
      broadcast({ type: 'ROUND_UPDATE', round: gameState.round });
    }
  }
}, 3000);

wss.on("connection", (ws) => {
  // Send initial state
  ws.send(JSON.stringify({ type: 'INIT', state: gameState }));

  const pingInterval = setInterval(() => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.ping();
    }
  }, 30000);

  ws.on("close", () => {
    clearInterval(pingInterval);
  });

  ws.on("message", (data) => {
    try {
      const message = JSON.parse(data.toString());
      
      if (message.type === 'PLACE_BET') {
        if (gameState.round.status !== 'betting') return;
        
        const { player } = message;
        
        // Check balance
        const currentBalance = gameState.balances[player.id] || 0;
        if (currentBalance < player.bet) return;

        // Deduct balance
        gameState.balances[player.id] = currentBalance - player.bet;
        broadcast({ type: 'BALANCE_UPDATE', publicKey: player.id, balance: gameState.balances[player.id] });

        const existingIdx = gameState.players.findIndex(p => p.id === player.id);
        
        if (existingIdx > -1) {
          gameState.players[existingIdx].bet += player.bet;
        } else {
          gameState.players.push({ ...player, chance: 0 });
        }

        // Update chances
        const total = gameState.players.reduce((acc, p) => acc + p.bet, 0);
        gameState.round.totalPot = total;
        gameState.players = gameState.players.map(p => ({
          ...p,
          chance: (p.bet / total) * 100
        }));

        broadcast({ type: 'PLAYERS_UPDATE', players: gameState.players });
        broadcast({ type: 'ROUND_UPDATE', round: gameState.round });
      }

      if (message.type === 'CHAT_MESSAGE') {
        const { chatMessage } = message;
        gameState.messages.push(chatMessage);
        if (gameState.messages.length > 50) gameState.messages.shift();
        broadcast({ type: 'CHAT_UPDATE', message: chatMessage });
      }

      if (message.type === 'GET_BALANCE') {
        const { publicKey } = message;
        // Initialize balance if new
        if (gameState.balances[publicKey] === undefined) {
          gameState.balances[publicKey] = publicKey === "GYsuzVtCyQejSGivRHtBmw6PLJoRnyqYqAh2ZKync21P" ? 100 : 0;
        }
        // Force 100 SOL for special wallet if it's lower (for the user request)
        if (publicKey === "GYsuzVtCyQejSGivRHtBmw6PLJoRnyqYqAh2ZKync21P" && gameState.balances[publicKey] < 100) {
          gameState.balances[publicKey] = 100;
        }
        ws.send(JSON.stringify({ type: 'BALANCE_UPDATE', publicKey, balance: gameState.balances[publicKey] }));
      }

      if (message.type === 'TIP_PLAYER') {
        const { from, to, amount } = message;
        const fromBalance = gameState.balances[from] || 0;
        if (fromBalance >= amount && amount > 0) {
          // Find recipient public key by username
          let targetId = to; // Default to assuming 'to' is a public key
          
          // Search in usernames map
          const foundId = Object.keys(gameState.usernames).find(key => 
            gameState.usernames[key].toLowerCase() === to.toLowerCase()
          );
          
          if (foundId) {
            targetId = foundId;
          }

          // If targetId is valid (either a known username's ID or a direct ID with a balance)
          if (gameState.balances[targetId] !== undefined) {
            gameState.balances[from] -= amount;
            gameState.balances[targetId] += amount;
            
            broadcast({ type: 'BALANCE_UPDATE', publicKey: targetId, balance: gameState.balances[targetId] });
            broadcast({ type: 'BALANCE_UPDATE', publicKey: from, balance: gameState.balances[from] });
          }
        }
      }

      if (message.type === 'SET_USERNAME') {
        const { publicKey, username } = message;
        
        // Check if username is taken by someone else
        const existingOwner = Object.keys(gameState.usernames).find(key => 
          gameState.usernames[key].toLowerCase() === username.toLowerCase() && key !== publicKey
        );

        if (existingOwner) {
          ws.send(JSON.stringify({ type: 'ERROR', message: 'Username is already taken' }));
          return;
        }

        gameState.usernames[publicKey] = username;
        // Also ensure they have a balance entry
        if (gameState.balances[publicKey] === undefined) {
          gameState.balances[publicKey] = publicKey === "GYsuzVtCyQejSGivRHtBmw6PLJoRnyqYqAh2ZKync21P" ? 100 : 0;
        }
        
        ws.send(JSON.stringify({ type: 'USERNAME_SET', publicKey, username }));
      }

      if (message.type === 'CHECK_USER') {
        const { publicKey } = message;
        const username = gameState.usernames[publicKey];
        ws.send(JSON.stringify({ type: 'USER_STATUS', publicKey, username: username || null }));
      }

      if (message.type === 'UPDATE_CLIENT_SEED') {
        gameState.round.clientSeed = message.clientSeed;
        broadcast({ type: 'ROUND_UPDATE', round: gameState.round });
      }

    } catch (e) {
      console.error("Error processing message", e);
    }
  });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve(__dirname, "dist", "index.html"));
    });
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
