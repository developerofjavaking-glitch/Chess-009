<div align="center">

![CheckMate Web Animated Banner](./docs/banner.svg)

# ♟️ CheckMate Web

**A full-stack TypeScript chess application built with React TSX, Vite, Tailwind CSS, and an Express (`tsx`) backend — featuring an AI opponent, hotseat mode, preloaded sound effects, player accounts, and an admin panel.**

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

![CheckMate Web Gameplay Demo](./docs/checkmate-demo.gif)

*Live chessboard interaction: legal move highlights, piece captures, check detection, and checkmate flow.*

</div>

---

## ✨ Features

- **Play vs. Robot (AI)**: Single-player mode against an automated Black opponent (`src/chess/gameAi.ts`) with piece-value board evaluation and simulated thinking delay.
- **Play vs. Human (Hotseat)**: Two-player local chess on the same board with click-to-move and drag-and-drop support.
- **Full Chess Rules Engine (`src/chess/gameLogic.ts`)**:
  - Legal move validation for Pawn, Rook, Knight, Bishop, Queen, and King
  - Castling (kingside & queenside with attacked-square and rook-movement checks)
  - En passant captures (including horizontal pin safety checks)
  - Pawn promotion modal (`Q`, `R`, `B`, `N`)
  - Check, Checkmate, and Stalemate detection
- **Preloaded Sound Effects (`src/chess/sounds.ts`)**:
  - `game-start.mp3` on match start / restart
  - `move.mp3` on standard moves & castling
  - `capture.mp3` on captures & en passant
  - `check.mp3` on check & checkmate
  - `ui-click.mp3` on button & navigation interactions
  - Mute/unmute toggle in the navigation bar
- **Player Accounts & Profile History**: Sign up, log in, save completed/resigned games, view Win/Loss/Draw stats, and review recent match history.
- **Admin Panel**: Separate admin login (`admin` / `admin123` by default), dashboard totals, and user management with cascade deletion.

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
│   └── sounds/
│       ├── capture.mp3              # Audio played when capturing a piece
│       ├── check.mp3                # Audio played on check or checkmate
│       ├── game-start.mp3           # Audio played when a new match begins
│       ├── move.mp3                 # Audio played on standard moves
│       └── ui-click.mp3             # Audio played on UI button clicks
├── src/
│   ├── chess/
│   │   ├── gameAi.ts                # AI move search and piece-value board evaluation
│   │   ├── gameLogic.ts             # Complete chess rules, move validation, check/mate detection
│   │   └── sounds.ts                # Audio preloader and playback manager
│   ├── components/
│   │   ├── AdminLayout.tsx          # Admin sidebar shell and navigation layout
│   │   └── Navbar.tsx               # Top bar with brand link, sound mute toggle, profile, logout
│   ├── pages/
│   │   ├── AdminDashboardPage.tsx   # Admin overview showing total users and total games
│   │   ├── AdminLoginPage.tsx       # Admin authentication screen
│   │   ├── AdminUsersPage.tsx       # Admin user table with two-step delete confirmation
│   │   ├── GamePage.tsx             # Interactive 8x8 chessboard, drag/drop, promotion modal, AI turn
│   │   ├── HomePage.tsx             # Mode selection screen (Play vs. Robot / Play vs. Human)
│   │   ├── LoginPage.tsx            # Tabbed player Login & Sign Up screen
│   │   └── ProfilePage.tsx          # Player W/L/D stats and recent game history table
│   ├── App.tsx                      # Client-side router, auth state, and page orchestration
│   ├── index.css                    # Tailwind CSS v4 entry (@import "tailwindcss";) and base theme
│   ├── main.tsx                     # React DOM mount entry point
│   └── types.ts                     # Shared TypeScript interfaces and types
├── .env.example                     # Example environment variables
├── db.ts                            # Typed in-memory store for users, admins, and games
├── index.html                       # Vite HTML entry point with Font Awesome & meta tags
├── metadata.json                    # Application metadata
├── package.json                     # Scripts (tsx dev, vite build, tsc lint) and dependencies
├── README.md                        # Project documentation
├── server.ts                        # Express + session API server & Vite dev/prod static host
├── tsconfig.json                    # TypeScript configuration covering client, server, and api
├── vercel.json                      # Vercel build, output directory, and API/SPA rewrite rules
└── vite.config.ts                   # Vite configuration with React & Tailwind CSS plugins
```

---

## 🔌 Backend API Routes (`server.ts`)

| Method | Endpoint | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/auth/me` | Public | Returns active player and/or admin session |
| `POST` | `/api/auth/signup` | Public | Registers a new player account (`bcryptjs` hash) |
| `POST` | `/api/auth/login` | Public | Authenticates an existing player |
| `POST` | `/api/auth/logout` | Public | Clears the player session |
| `GET` | `/api/profile` | Player | Returns player stats (`win`, `loss`, `draw`) and recent games |
| `POST` | `/api/games` | Player | Saves a completed or resigned game to player history |
| `POST` | `/api/admin/login` | Public | Authenticates an admin account |
| `POST` | `/api/admin/logout` | Public | Clears the admin session |
| `GET` | `/api/admin/dashboard` | Admin | Returns total user and total game counts |
| `GET` | `/api/admin/users` | Admin | Lists all registered users |
| `DELETE` | `/api/admin/users/:id` | Admin | Deletes a user and cascades removal of their games |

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

- **Static Frontend**: Built via `npm run build` into `dist/` (including `/sounds/*.mp3` from `public/sounds/`).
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

> **Note:** User accounts, game history, and sessions currently use the in-memory store in `db.ts`. In serverless environments, data resets across cold starts unless connected to a persistent database.
