import React from 'react';
import { ChessKidLogo } from './ChessKidLogo.tsx';
import { playSound } from '../chess/sounds.ts';

interface NavbarProps {
  isLoggedIn: boolean;
  currentPath: string;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isLoggedIn,
  currentPath,
  soundMuted,
  onNavigate,
  onLogout,
}) => {
  const isHome = currentPath === '/' || currentPath === '/index.php';
  const isGame = currentPath.startsWith('/game');
  const isProfile = currentPath.startsWith('/profile');

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/');
          }}
          className="cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg whitespace-nowrap shrink-0"
        >
          <ChessKidLogo size="sm" />
        </button>

        {/* Zone 2: Clean single-line navigation links */}
        {isLoggedIn ? (
          <nav className="flex items-center gap-6 text-sm font-medium">
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                isHome
                  ? 'text-white underline underline-offset-8 decoration-emerald-400 decoration-2'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Arena
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/game?mode=ai');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                isGame
                  ? 'text-white underline underline-offset-8 decoration-emerald-400 decoration-2'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Play Match
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/profile');
              }}
              className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                isProfile
                  ? 'text-white underline underline-offset-8 decoration-emerald-400 decoration-2'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Profile
            </button>
          </nav>
        ) : (
          <div />
        )}

        {/* Zone 3: Single primary action */}
        <div className="flex items-center shrink-0">
          {isLoggedIn && (
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onLogout();
              }}
              className="px-4 py-2 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Sign Out
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
