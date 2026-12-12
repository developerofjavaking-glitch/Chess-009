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
  suspended: boolean;
  formattedDate: string;
  stats: UserStats;
  totalGames: number;
}

export interface AdminMatchItem {
  id: number;
  userId: number;
  username: string;
  opponentType: 'ai' | 'human';
  result: 'win' | 'loss' | 'draw';
  movesHistory: string;
  moveCount: number;
  formattedDate: string;
}

export type AIDifficulty = 'casual' | 'balanced' | 'tactical';

export interface AppSettings {
  maintenanceMode: boolean;
  maintenanceMessage: string;
  allowSignups: boolean;
  aiModeEnabled: boolean;
  hotseatModeEnabled: boolean;
  aiDifficulty: AIDifficulty;
  announcement: string;
}

export type GameMode = 'ai' | 'hotseat';
export type GameResult = 'win' | 'loss' | 'draw';

export type MasterStyleCategory = 'aggressive' | 'positional' | 'tactical';

export type MasterId =
  | 'carlsen'
  | 'tal'
  | 'kasparov'
  | 'fischer'
  | 'polgar'
  | 'capablanca'
  | 'anand'
  | 'nakamura';

