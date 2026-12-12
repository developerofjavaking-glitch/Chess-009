import React from 'react';
import { ChessKidLogo } from './ChessKidLogo.tsx';
import { playSound } from '../chess/sounds.ts';

interface NavbarProps {
  isLoggedIn: boolean;
  currentPath: string;
  currentMode: 'ai' | 'hotseat';
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  isLoggedIn,
  currentPath,
  currentMode,
  soundMuted,
  onNavigate,
  onLogout,
}) => {
  const isHome = currentPath === '/' || currentPath === '/index.php';
  const isGame = currentPath.startsWith('/game');
  const isProfile = currentPath.startsWith('/profile');

  return (
    <>
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-12 md:h-16 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand wordmark */}
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/');
            }}
            className="min-h-[44px] flex items-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 rounded-lg whitespace-nowrap shrink-0"
          >
            <ChessKidLogo size="sm" />
          </button>

          {/* Zone 2: Desktop single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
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

          {/* Zone 3: Single primary action */}
          <div className="flex items-center shrink-0">
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onLogout();
                }}
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-slate-100 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign Out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate('/login');
                }}
                className="min-h-[40px] px-3.5 py-1.5 text-xs font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Sign In
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Thumb-Zone Bottom Tab Bar */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-13 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-4 items-center"
      >
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isHome ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-house text-base" />
          <span className="text-[10px] font-medium leading-none">Arena</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isGame && currentMode === 'ai'
              ? 'text-emerald-400'
              : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-robot text-base" />
          <span className="text-[10px] font-medium leading-none">Bot</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=hotseat');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isGame && currentMode === 'hotseat'
              ? 'text-emerald-400'
              : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-user-friends text-base" />
          <span className="text-[10px] font-medium leading-none">Human</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate(isLoggedIn ? '/profile' : '/login');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isProfile ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i
            className={`fa-solid ${
              isLoggedIn ? 'fa-chart-simple' : 'fa-right-to-bracket'
            } text-base`}
          />
          <span className="text-[10px] font-medium leading-none">
            {isLoggedIn ? 'Profile' : 'Sign In'}
          </span>
        </button>
      </nav>
    </>
  );
};
