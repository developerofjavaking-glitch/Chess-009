import React, { useEffect, useState } from 'react';
import { playSound } from '../chess/sounds.ts';
import { MiniBoardPreview } from '../components/MiniBoardPreview.tsx';
import type { AppSettings, UserStats } from '../types.ts';

interface HomePageProps {
  username: string | null;
  isLoggedIn: boolean;
  soundMuted: boolean;
  appSettings: AppSettings;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  username,
  isLoggedIn,
  soundMuted,
  appSettings,
  onNavigate,
}) => {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    if (!isLoggedIn) {
      setStats(null);
      return;
    }
    let active = true;
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.stats) {
          setStats(data.stats);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  const totalMatches = stats ? stats.win + stats.loss + stats.draw : 0;

  return (
    <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8 pb-16 md:pb-0 animate-page-enter">
      {/* Live Admin Announcement Banner */}
      {appSettings.announcement.trim() && (
        <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl px-4 py-3 flex items-center gap-3 text-sm text-emerald-200">
          <i className="fa-solid fa-bullhorn text-emerald-400 shrink-0" />
          <span>{appSettings.announcement}</span>
        </div>
      )}

      {/* Arena Hero */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-center bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-5 sm:p-8">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
          <div className="space-y-2.5">
            <p className="text-sm font-medium text-emerald-400">
              {isLoggedIn && username
                ? `Welcome back, ${username}`
                : 'Play instantly · No signup required'}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
              Ready for your next match
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Jump straight into a game against our ChessKid Bot or play
              side-by-side in Hotseat mode with full legal move hints, board
              flipping, undo support, and tournament audio cues.
            </p>
          </div>

          {stats && (
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-300 font-notation">
              <span>
                <strong className="text-emerald-400">{stats.win}</strong> Wins
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                <strong className="text-red-400">{stats.loss}</strong> Losses
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span>
                <strong className="text-amber-400">{stats.draw}</strong> Draws
              </span>
              <span className="text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="text-slate-400">{totalMatches} Played</span>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              disabled={!appSettings.aiModeEnabled}
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/game?mode=ai');
              }}
              className="min-h-[44px] px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold rounded-xl transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <i className="fa-solid fa-robot mr-2" />
              {appSettings.aiModeEnabled ? 'Play vs. Robot' : 'Robot Mode Paused'}
            </button>
            {isLoggedIn ? (
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate('/profile');
                }}
                className="min-h-[44px] px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Match History
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate('/login');
                }}
                className="min-h-[44px] px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Sign In (Optional)
              </button>
            )}
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-5 justify-end">
          <MiniBoardPreview className="w-full max-w-[280px]" />
        </div>
      </section>

      {/* Mode Selection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        <button
          type="button"
          disabled={!appSettings.aiModeEnabled}
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className={`group text-left bg-slate-900 border p-6 sm:p-7 rounded-2xl transition-all duration-200 ${
            appSettings.aiModeEnabled
              ? 'border-slate-800 hover:border-emerald-500/60 hover:-translate-y-1 cursor-pointer'
              : 'border-slate-800/60 opacity-60 cursor-not-allowed'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-robot" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-emerald-300 transition-colors capitalize">
              {appSettings.aiModeEnabled
                ? `Single Player · ${appSettings.aiDifficulty}`
                : 'Paused by Admin'}
            </span>
          </div>
          <h2 className="mt-5 text-2xl font-bold text-white">Play vs. Robot</h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Play as White against the ChessKid AI evaluator. Great for opening
            practice and quick tactical games.
          </p>
        </button>

        <button
          type="button"
          disabled={!appSettings.hotseatModeEnabled}
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=hotseat');
          }}
          className={`group text-left bg-slate-900 border p-6 sm:p-7 rounded-2xl transition-all duration-200 ${
            appSettings.hotseatModeEnabled
              ? 'border-slate-800 hover:border-sky-500/60 hover:-translate-y-1 cursor-pointer'
              : 'border-slate-800/60 opacity-60 cursor-not-allowed'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-user-friends" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-sky-300 transition-colors">
              {appSettings.hotseatModeEnabled
                ? 'Two Players'
                : 'Paused by Admin'}
            </span>
          </div>
          <h2 className="mt-5 text-2xl font-bold text-white">
            Play vs. Human
          </h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            Share one device for classic over-the-board play with full legal
            move enforcement, castling, and promotion.
          </p>
        </button>
      </section>
    </div>
  );
};
