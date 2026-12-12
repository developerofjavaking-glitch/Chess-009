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
  const isMasters = currentPath.startsWith('/masters');
  const isLearn = currentPath.startsWith('/learn');
  const isDaily = currentPath.startsWith('/daily');
  const isProfile = currentPath.startsWith('/profile');

  const navLinkClass = (active: boolean) =>
    `whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
      active
        ? 'text-white underline underline-offset-8 decoration-emerald-400 decoration-2'
        : 'text-slate-300 hover:text-white'
    }`;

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
              className={navLinkClass(isHome)}
            >
              Arena
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/masters');
              }}
              className={navLinkClass(isMasters)}
            >
              Masters
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/learn');
              }}
              className={navLinkClass(isLearn)}
            >
              Learn
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/daily');
              }}
              className={navLinkClass(isDaily)}
            >
              Daily
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/profile');
              }}
              className={navLinkClass(isProfile)}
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
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 h-13 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-5 items-center"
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
          <i className="fa-solid fa-house text-sm" />
          <span className="text-[10px] font-medium leading-none">Arena</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/masters');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isMasters ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-crown text-sm" />
          <span className="text-[10px] font-medium leading-none">Masters</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isGame ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-chess-knight text-sm" />
          <span className="text-[10px] font-medium leading-none">Play</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/learn');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isLearn ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-graduation-cap text-sm" />
          <span className="text-[10px] font-medium leading-none">Learn</span>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/daily');
          }}
          className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
            isDaily ? 'text-emerald-400' : 'text-slate-400'
          }`}
        >
          <i className="fa-solid fa-puzzle-piece text-sm" />
          <span className="text-[10px] font-medium leading-none">Daily</span>
        </button>
      </nav>
    </>
  );
};
