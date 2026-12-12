export interface AuthUser {
  id: number;
  username: string;
}

export interface UserStats {
  win: number;
  loss: number;
  draw: number;
}

export interface GameHistoryItem {
  id: number;
  opponentType: 'ai' | 'human';
  result: 'win' | 'loss' | 'draw';
  movesHistory: string;
  formattedDate: string;
}

export interface AdminUserItem {
  id: number;
  username: string;
  email: string;
  formattedDate: string;
}

export type GameMode = 'ai' | 'hotseat';
export type GameResult = 'win' | 'loss' | 'draw';
