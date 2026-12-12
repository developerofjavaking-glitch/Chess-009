<div align="center">

![ChessKid Animated Banner](./docs/banner.svg)

# ♟️ ChessKid

**A full-stack TypeScript chess application built with React TSX, Vite, Tailwind CSS, and an Express (`tsx`) backend — featuring World-Famous Grandmaster AI personalities, an interactive Learn Chess Academy, Daily Challenges, Hotseat play, board-only fullscreen mode, preloaded sound effects, and a mobile-ready Admin Panel.**

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/React-TSX-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Express](https://img.shields.io/badge/Express-tsx-000000?style=for-the-badge&logo=express&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)

</div>

---

## 🎬 Gameplay Preview (Animated GIF)

<div align="center">

![ChessKid Gameplay Demo](./docs/checkmate-demo.gif)

*Live chessboard interaction: legal move highlights, piece captures, check detection, and checkmate flow.*

</div>

---

## ✨ Features

- **Instant Guest Play (No Mandatory Login)**: Open ChessKid and start playing immediately against Grandmaster AIs, training bots, friends, lessons, or daily challenges. Signing in is optional for saving match history.
- **Play vs. World-Famous Grandmasters (`/masters` & `src/chess/masters.ts`)**:
  - Challenge 8 legendary AI personalities tuned with distinct evaluation heuristics, alpha-beta 2-ply lookahead, and signature opening responses (`Magnus Carlsen`, `Mikhail Tal`, `Garry Kasparov`, `Bobby Fischer`, `Judit Polgar`, `Jose Raul Capablanca`, `Viswanathan Anand`, and `Hikaru Nakamura`).
  - Switch seamlessly between Grandmasters and Classic Training Bots (`casual`, `balanced`, `tactical`) directly from the arena or inside an active match.
- **Learn Chess Academy (`/learn` & `src/chess/lessonsData.ts`)**:
  - 12 interactive on-board lessons across **Piece Mastery**, **Tactical Weapons** (Knight Forks, Absolute Pins, File Skewers, Discovered Checks), and **Checkmate Patterns** (Back Rank, Promotion, Supported Queen, Smothered Mate) with hints and local completion tracking.
- **Daily Challenge & Puzzle Vault (`/daily` & `src/chess/puzzlesData.ts`)**:
  - Date-seeded daily checkmate puzzles (`Mate in 1` and `Mate in 2` combinations with forced opponent replies), daily streak tracking, 2-step progressive hints, and 12 browsable bonus challenges.
- **Play vs. Human (Hotseat)**: Two-player local chess on the same board with click-to-move, drag-and-drop, board flip, move undo, and 2-tap resign confirmation.
- **Board-Only Fullscreen & Accurate Match Timer (`src/pages/GamePage.tsx`)**:
  - Focus exclusively on the 8x8 chessboard, player bars, and essential board controls without page chrome or sidebars.
  - Drift-free elapsed play timer that starts on move one and pauses cleanly on game over.
- **Full Chess Rules Engine (`src/chess/gameLogic.ts`)**:
  - Complete legal move validation, castling (with attacked-square and rook-movement checks), en passant (including horizontal pin checks), pawn promotion (`Q`, `R`, `B`, `N`), check, checkmate, and stalemate detection.
- **Preloaded Sound Effects (`src/chess/sounds.ts`)**:
  - `game-start.mp3`, `move.mp3`, `capture.mp3`, `check.mp3`, and `ui-click.mp3` with a mute/unmute toggle.
- **Social Link Share Cards**:
  - OpenGraph and Twitter Card meta tags (`public/chesskid-og.jpg` & `public/chesskid-logo.jpg`) dynamically resolved to absolute URLs by `server.ts`.
- **Admin Panel (`/admin`)**:
  - Accessible directly via `/admin` (plus `/admin/users`, `/admin/matches`, `/admin/controls`) with mobile thumb-zone navigation, live app controls (Maintenance Mode, Signup toggle, Bot/Human mode toggles, AI Difficulty, Arena Announcements), player creation/suspension/deletion, and match log moderation.

---

## 🗂️ Complete Project Structure & File Reference

```text
.
├── api/
│   └── index.ts                     # Vercel serverless entry point exporting the Express app
├── docs/
│   ├── banner.svg                   # Animated SVG header banner for README
│   └── checkmate-demo.gif           # Animated gameplay preview GIF
├── public/
│   ├── chesskid-logo.jpg            # ChessKid square icon & social emblem asset
│   ├── chesskid-og.jpg              # OpenGraph / Telegram / Twitter link preview banner
│   ├── favicon.svg                  # Vector browser tab icon
│   └── sounds/
│       ├── capture.mp3              # Audio played when capturing a piece
│       ├── check.mp3                # Audio played on check or checkmate
│       ├── game-start.mp3           # Audio played when a new match begins
│       ├── move.mp3                 # Audio played on standard moves
│       └── ui-click.mp3             # Audio played on UI button clicks
├── src/
│   ├── chess/
│   │   ├── gameAi.ts                # Alpha-beta 2-ply AI move search + Grandmaster heuristics
│   │   ├── gameLogic.ts             # Complete chess rules, FEN-like placement loader, check/mate engine
│   │   ├── lessonsData.ts           # 12 interactive Learn Chess curriculum lessons
│   │   ├── masters.ts               # 8 world-famous Grandmaster profiles, openings & AI weights
│   │   ├── puzzlesData.ts           # 12 curated Daily & Bonus tactical/checkmate challenges
│   │   └── sounds.ts                # Audio preloader and playback manager
│   ├── components/
│   │   ├── AdminLayout.tsx          # Responsive admin sidebar & mobile bottom navigation shell
│   │   ├── ChessKidLogo.tsx         # ChessKid brand mark & wordmark component
│   │   ├── ChessPiece.tsx           # Custom Staunton vector SVG chess pieces & material values
│   │   ├── MasterEmblem.tsx         # Geometric SVG monogram emblem for Grandmasters
│   │   ├── MiniBoardPreview.tsx     # Animated miniature preview board for the Arena hero
│   │   └── Navbar.tsx               # Responsive 3-zone header & 5-tab mobile bottom bar
│   ├── pages/
│   │   ├── AdminControlsPage.tsx    # Live maintenance, signups, AI difficulty & banner controls
│   │   ├── AdminDashboardPage.tsx   # Admin overview KPIs, quick toggles & recent matches
│   │   ├── AdminLoginPage.tsx       # Admin authentication screen with direct /admin redirect
│   │   ├── AdminMatchesPage.tsx     # Filterable match logs, move inspector & moderation
│   │   ├── AdminUsersPage.tsx       # Mobile-friendly player cards, add player & suspend/delete
│   │   ├── DailyChallengePage.tsx   # Date-seeded daily puzzle board, streak tracker & puzzle vault
│   │   ├── GamePage.tsx             # 8x8 chessboard, Grandmaster switcher, board-only fullscreen & timer
│   │   ├── HomePage.tsx             # Arena hub with Grandmasters, Learn, Daily, Robot & Hotseat modes
│   │   ├── LearnPage.tsx            # Interactive Chess Academy with track filters & hints
│   │   ├── LoginPage.tsx            # Optional tabbed player Sign In & Sign Up screen
│   │   ├── MastersPage.tsx          # Filterable Grandmaster roster & training bots showcase
│   │   └── ProfilePage.tsx          # Player W/L/D stats, guest state & recent match history
│   ├── App.tsx                      # Client-side router, live settings, auth & page orchestration
│   ├── index.css                    # Tailwind CSS v4 entry (@import "tailwindcss";) & animations
│   ├── main.tsx                     # React DOM mount entry point
│   └── types.ts                     # Shared TypeScript interfaces and types
├── .env.example                     # Example environment variables
├── db.ts                            # Typed in-memory store for users, admins, games & app settings
├── index.html                       # Vite HTML entry point with Font Awesome & OG/Twitter meta tags
├── metadata.json                    # Application metadata
├── package.json                     # Scripts (tsx dev, vite build, tsc lint) and dependencies
├── README.md                        # Project documentation
├── server.ts                        # Express + session API server, OG meta injector & static host
├── tsconfig.json                    # TypeScript configuration covering client, server, and api
├── vercel.json                      # Vercel build, output directory, and API/SPA rewrite rules
└── vite.config.ts                   # Vite configuration with React & Tailwind CSS plugins
```

---

## 🔌 Backend API Routes (`server.ts`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/app-config` | Public | Returns live public ChessKid app configuration |
| `GET` | `/api/auth/me` | Public | Returns active player/admin session and app settings |
| `POST` | `/api/auth/signup` | Public | Registers a new player account (`bcryptjs` hash) |
| `POST` | `/api/auth/login` | Public | Authenticates an existing player |
| `POST` | `/api/auth/logout` | Public | Clears the player session |
| `GET` | `/api/profile` | Player | Returns player stats (`win`, `loss`, `draw`) and recent games |
| `POST` | `/api/games` | Player | Saves a completed or resigned game to player history |
| `POST` | `/api/admin/login` | Public | Authenticates an admin account |
| `POST` | `/api/admin/logout` | Public | Clears the admin session |
| `GET` | `/api/admin/dashboard` | Admin | Returns player/match KPIs, recent matches, and settings |
| `GET` | `/api/admin/users` | Admin | Lists all registered players with W/L/D stats |
| `POST` | `/api/admin/users` | Admin | Creates a new player account from the Admin Panel |
| `PATCH` | `/api/admin/users/:id/status` | Admin | Suspends or reactivates a player account |
| `DELETE` | `/api/admin/users/:id` | Admin | Deletes a user and cascades removal of their games |
| `GET` | `/api/admin/matches` | Admin | Lists all recorded matches with move counts |
| `DELETE` | `/api/admin/matches/:id` | Admin | Deletes a recorded match |
| `GET` | `/api/admin/settings` | Admin | Returns current app control settings |
| `PUT` | `/api/admin/settings` | Admin | Updates maintenance, signups, modes, AI difficulty, and banners |

---

## 🚀 Getting Started Locally

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables (optional)
Copy `.env.example` to `.env` and customize values if needed:
```env
PORT=3000
SESSION_SECRET=change-this-secret-in-production
CHECKMATE_ADMIN_USERNAME=admin
CHECKMATE_ADMIN_PASSWORD=admin123
```

### 3. Run in development (`tsx` + Vite)
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Typecheck & production build
```bash
npm run lint
npm run build
NODE_ENV=production npm start
```

---

## ▲ Deploy to Vercel

This repository includes `vercel.json` and `api/index.ts` configured for Vercel:

- **Static Frontend**: Built via `npm run build` into `dist/` (including `/sounds/*.mp3` and social assets from `public/`).
- **Serverless API**: All `/api/*` requests rewrite to `/api/index` (`api/index.ts` → `server.ts`).
- **SPA Fallback**: All non-asset, non-API routes rewrite to `/index.html`.

### Deploy steps
1. Push the repository to GitHub (or deploy directly with Vercel CLI):
   ```bash
   npx vercel --prod
   ```
2. Set environment variables in the Vercel project settings:
   - `SESSION_SECRET`
   - `CHECKMATE_ADMIN_USERNAME` (default: `admin`)
   - `CHECKMATE_ADMIN_PASSWORD` (default: `admin123`)

> **Note:** User accounts, game history, and sessions currently use the in-memory store in `db.ts`. Learn Chess progress and Daily Challenge streaks persist in browser `localStorage`.
