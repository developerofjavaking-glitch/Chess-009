import bcrypt from 'bcryptjs';

export interface UserRecord {
  id: number;
  username: string;
  email: string;
  password: string;
  createdAt: Date;
}

export interface AdminRecord {
  id: number;
  username: string;
  password: string;
}

export type OpponentType = 'ai' | 'human';
export type GameResult = 'win' | 'loss' | 'draw';

export interface GameRecord {
  id: number;
  userId: number;
  opponentType: OpponentType;
  result: GameResult;
  movesHistory: string;
  playedAt: Date;
}

export interface UserStats {
  win: number;
  loss: number;
  draw: number;
}

const adminUsername = process.env.CHECKMATE_ADMIN_USERNAME || 'admin';
const adminPassword = process.env.CHECKMATE_ADMIN_PASSWORD || 'admin123';

export const db: {
  users: UserRecord[];
  admins: AdminRecord[];
  games: GameRecord[];
  nextUserId: number;
  nextGameId: number;
} = {
  users: [],
  admins: [
    {
      id: 1,
      username: adminUsername,
      password: bcrypt.hashSync(adminPassword, 10),
    },
  ],
  games: [],
  nextUserId: 1,
  nextGameId: 1,
};

export function findUserByUsername(username: string): UserRecord | null {
  return db.users.find((u) => u.username === username) || null;
}

export function findUserById(id: number): UserRecord | null {
  return db.users.find((u) => u.id === id) || null;
}

export function findUserByUsernameOrEmail(
  username: string,
  email: string
): UserRecord | null {
  return (
    db.users.find((u) => u.username === username || u.email === email) || null
  );
}

export function createUser(params: {
  username: string;
  email: string;
  passwordHash: string;
}): UserRecord {
  const user: UserRecord = {
    id: db.nextUserId++,
    username: params.username,
    email: params.email,
    password: params.passwordHash,
    createdAt: new Date(),
  };
  db.users.push(user);
  return user;
}

export function deleteUserAndGames(userId: number): void {
  const id = Number(userId);
  db.users = db.users.filter((u) => u.id !== id);
  db.games = db.games.filter((g) => g.userId !== id);
}

export function findAdminByUsername(username: string): AdminRecord | null {
  return db.admins.find((a) => a.username === username) || null;
}

export function createGame(params: {
  userId: number;
  opponentType: OpponentType;
  result: GameResult;
  movesHistory: string;
}): GameRecord {
  const game: GameRecord = {
    id: db.nextGameId++,
    userId: Number(params.userId),
    opponentType: params.opponentType,
    result: params.result,
    movesHistory: params.movesHistory || '',
    playedAt: new Date(),
  };
  db.games.push(game);
  return game;
}

export function getUserStats(userId: number): UserStats {
  const id = Number(userId);
  const stats: UserStats = { win: 0, loss: 0, draw: 0 };
  for (const game of db.games) {
    if (game.userId === id) {
      stats[game.result] += 1;
    }
  }
  return stats;
}

export function getUserRecentGames(userId: number, limit = 20): GameRecord[] {
  const id = Number(userId);
  return db.games
    .filter((g) => g.userId === id)
    .sort((a, b) => b.playedAt.getTime() - a.playedAt.getTime())
    .slice(0, limit);
}

export function getAllUsersDesc(): UserRecord[] {
  return [...db.users].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}
