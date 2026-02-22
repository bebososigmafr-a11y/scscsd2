
export interface Player {
  id: string;
  name: string;
  avatar: string;
  bet: number;
  chance: number;
  color: string;
  isBot?: boolean;
}

export interface RoundInfo {
  id: number;
  winner: Player | null;
  totalPot: number;
  status: 'betting' | 'rolling' | 'ended';
  timer: number;
  serverHash?: string;
  serverSeed?: string;
  clientSeed?: string;
  nonce?: number;
  history?: {
    id: number;
    serverSeed: string;
    serverHash: string;
    clientSeed: string;
    nonce: number;
  }[];
}

export interface WinnerHistory {
  id: number;
  name: string;
  avatar: string;
  amount: number;
  chance: number;
}

export interface ChatMessage {
  id: string;
  user: string;
  avatar: string;
  text: string;
  time: string;
  isBot?: boolean;
  isWinner?: boolean;
}
