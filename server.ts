import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import session from 'express-session';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  db,
  findUserById,
  findUserByUsername,
  findUserByUsernameOrEmail,
  createUser,
  deleteUserAndGames,
  findAdminByUsername,
  createGame,
  getUserStats,
  getUserRecentGames,
  getAllUsersDesc,
} from './db.ts';
import type { GameResult, OpponentType } from './db.ts';

declare module 'express-session' {
  interface SessionData {
    userId?: number;
    username?: string;
    adminId?: number;
  }
}

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.set('trust proxy', 1);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use(
  session({
    secret: process.env.SESSION_SECRET || 'chesskid-dev-session-secret',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      maxAge: 24 * 60 * 60 * 1000,
    },
  })
);

app.use((req: Request, _res: Response, next: NextFunction) => {
  const isHttps = req.secure || req.get('x-forwarded-proto') === 'https';
  if (req.session && req.session.cookie) {
    req.session.cookie.sameSite = isHttps ? 'none' : 'lax';
    req.session.cookie.secure = isHttps;
  }
  next();
});

// Serve public static assets (audio files, favicon, logo, og-image)
app.use(express.static(path.join(__dirname, 'public')));

function requireUser(req: Request, res: Response, next: NextFunction) {
  if (!req.session.userId || !findUserById(req.session.userId)) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  next();
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.session.adminId) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  next();
}

function formatDateTime(date: Date): string {
  return new Date(date).toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

function formatShortDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function resolveRequestOrigin(req: Request): string {
  if (process.env.APP_URL) {
    return process.env.APP_URL.replace(/\/$/, '');
  }
  const proto = req.get('x-forwarded-proto') || req.protocol || 'http';
  const host = req.get('host');
  if (!host) return '';
  return `${proto}://${host}`;
}

function injectAbsoluteSocialMeta(html: string, req: Request): string {
  const origin = resolveRequestOrigin(req);
  if (!origin) return html;
  const pageUrl = `${origin}${req.path === '/' ? '/' : req.path}`;
  return html
    .replace(/content="\/chesskid-og\.jpg"/g, `content="${origin}/chesskid-og.jpg"`)
    .replace(/content="\/chesskid-logo\.jpg"/g, `content="${origin}/chesskid-logo.jpg"`)
    .replace(/"image": "\/chesskid-og\.jpg"/g, `"image": "${origin}/chesskid-og.jpg"`)
    .replace(
      '</head>',
      `  <meta property="og:url" content="${pageUrl}" />\n    <link rel="canonical" href="${pageUrl}" />\n  </head>`
    );
}

// --- API ROUTES ---

app.get('/api/auth/me', (req: Request, res: Response) => {
  const activeUser =
    req.session.userId && findUserById(req.session.userId)
      ? { id: req.session.userId, username: req.session.username }
      : null;
  const activeAdmin = req.session.adminId ? { id: req.session.adminId } : null;
  res.json({ user: activeUser, admin: activeAdmin });
});

app.post('/api/auth/signup', (req: Request, res: Response) => {
  const username = String(req.body.username || '').trim();
  const email = String(req.body.email || '').trim();
  const password = String(req.body.password || '');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!username || !email || !password) {
    return res.status(400).json({ error: 'All fields are required.' });
  }
  if (!emailRegex.test(email)) {
    return res.status(400).json({ error: 'Invalid email format.' });
  }
  if (findUserByUsernameOrEmail(username, email)) {
    return res.status(409).json({ error: 'Username or email already taken.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const user = createUser({ username, email, passwordHash });
  req.session.userId = user.id;
  req.session.username = user.username;
  req.session.save(() => {
    res.status(201).json({ user: { id: user.id, username: user.username } });
  });
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password are required.' });
  }

  const user = findUserByUsername(username);
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  req.session.userId = user.id;
  req.session.username = user.username;
  req.session.save(() => {
    res.json({ user: { id: user.id, username: user.username } });
  });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  delete req.session.userId;
  delete req.session.username;
  req.session.save(() => {
    res.json({ ok: true });
  });
});

app.get('/api/profile', requireUser, (req: Request, res: Response) => {
  const userId = req.session.userId!;
  const stats = getUserStats(userId);
  const history = getUserRecentGames(userId, 20).map((g) => ({
    id: g.id,
    opponentType: g.opponentType,
    result: g.result,
    movesHistory: g.movesHistory,
    formattedDate: formatDateTime(g.playedAt),
  }));

  res.json({
    username: req.session.username,
    stats,
    history,
  });
});

app.post('/api/games', requireUser, (req: Request, res: Response) => {
  const userId = req.session.userId!;
  const result = String(req.body.result || '') as GameResult;
  const rawOpponent = String(req.body.opponent || '');
  const opponentType: OpponentType =
    rawOpponent === 'hotseat' ? 'human' : (rawOpponent as OpponentType);
  const movesHistory = String(req.body.moves || '');

  if (
    !['win', 'loss', 'draw'].includes(result) ||
    !['ai', 'human'].includes(opponentType)
  ) {
    return res.status(400).json({ error: 'Could not save the game.' });
  }

  const game = createGame({
    userId,
    opponentType,
    result,
    movesHistory,
  });

  res.status(201).json({
    message: 'Game saved successfully!',
    game,
  });
});

// --- ADMIN API ROUTES ---

app.post('/api/admin/login', (req: Request, res: Response) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');

  const admin = findAdminByUsername(username);
  if (!admin || !bcrypt.compareSync(password, admin.password)) {
    return res.status(401).json({ error: 'Invalid username or password.' });
  }

  req.session.adminId = admin.id;
  req.session.save(() => {
    res.json({ admin: { id: admin.id } });
  });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  delete req.session.adminId;
  req.session.save(() => {
    res.json({ ok: true });
  });
});

app.get('/api/admin/dashboard', requireAdmin, (_req: Request, res: Response) => {
  res.json({
    totalUsers: db.users.length,
    totalGames: db.games.length,
  });
});

app.get('/api/admin/users', requireAdmin, (_req: Request, res: Response) => {
  const users = getAllUsersDesc().map((u) => ({
    id: u.id,
    username: u.username,
    email: u.email,
    formattedDate: formatShortDate(u.createdAt),
  }));
  res.json({ users });
});

app.delete(
  '/api/admin/users/:id',
  requireAdmin,
  (req: Request, res: Response) => {
    deleteUserAndGames(Number(req.params.id));
    res.json({ ok: true });
  }
);

app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Not found.' });
});

// --- VITE DEV MIDDLEWARE / PROD STATIC ---

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);

    app.get('*', async (req: Request, res: Response, next: NextFunction) => {
      try {
        const indexPath = path.join(__dirname, 'index.html');
        const rawHtml = fs.readFileSync(indexPath, 'utf-8');
        const transformed = await vite.transformIndexHtml(
          req.originalUrl,
          rawHtml
        );
        const withSocial = injectAbsoluteSocialMeta(transformed, req);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(withSocial);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir, { index: false }));
    app.get('*', (req: Request, res: Response) => {
      const distIndex = path.join(distDir, 'index.html');
      const rawHtml = fs.readFileSync(distIndex, 'utf-8');
      const withSocial = injectAbsoluteSocialMeta(rawHtml, req);
      res.status(200).set({ 'Content-Type': 'text/html' }).end(withSocial);
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`ChessKid server running at http://${HOST}:${PORT}`);
  });
}

if (!process.env.VERCEL) {
  void startServer();
}

export { app };
export default app;
