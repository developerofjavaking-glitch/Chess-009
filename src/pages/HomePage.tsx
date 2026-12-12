import React, { useEffect, useState } from 'react';
import { playSound } from '../chess/sounds.ts';
import { CHESS_MASTERS } from '../chess/masters.ts';
import { CHESS_LESSONS } from '../chess/lessonsData.ts';
import { DAILY_PUZZLES, getDailyPuzzleIndex } from '../chess/puzzlesData.ts';
import { MasterEmblem } from '../components/MasterEmblem.tsx';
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
  const featuredMasters = CHESS_MASTERS.slice(0, 4);
  const todaysPuzzle = DAILY_PUZZLES[getDailyPuzzleIndex()];

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 pb-20 md:pb-8 animate-page-enter">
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
              Play ChessKid against Legends, Bots & Friends
            </h1>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed max-w-xl">
              Challenge AI personalities inspired by world champions, sharpen
              your vision with interactive lessons, and keep your Daily
              Challenge streak alive.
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
                onNavigate('/masters');
              }}
              className="min-h-[44px] px-6 py-3 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold rounded-xl transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
            >
              <i className="fa-solid fa-crown mr-2" />
              {appSettings.aiModeEnabled
                ? 'Challenge Grandmasters'
                : 'AI Mode Paused'}
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/daily');
              }}
              className="min-h-[44px] px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <i className="fa-solid fa-puzzle-piece text-amber-400 mr-2" />
              Daily Challenge
            </button>
          </div>
        </div>

        <div className="hidden lg:flex lg:col-span-5 justify-end">
          <MiniBoardPreview className="w-full max-w-[280px]" />
        </div>
      </section>

      {/* Famous Grandmasters AI Showcase */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-white">
              Play vs. World-Famous Masters
            </h2>
            <p className="text-xs sm:text-sm text-slate-400">
              Each legend plays with their authentic opening choices and
              tactical signature.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/masters');
            }}
            className="min-h-[40px] px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-xl text-xs font-medium text-emerald-400 cursor-pointer whitespace-nowrap shrink-0"
          >
            View All {CHESS_MASTERS.length}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {featuredMasters.map((master) => (
            <button
              key={master.id}
              type="button"
              disabled={!appSettings.aiModeEnabled}
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate(`/game?mode=ai&master=${master.id}`);
              }}
              className="text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/50 disabled:opacity-50 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5 cursor-pointer disabled:cursor-not-allowed"
            >
              <div className="flex items-start gap-3">
                <MasterEmblem master={master} size="md" />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-white truncate">
                    {master.name}
                  </p>
                  <p className="text-xs text-slate-400 truncate">
                    <span className="font-notation text-emerald-400">
                      {master.rating}
                    </span>{' '}
                    · {master.styleLabel}
                  </p>
                </div>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
                {master.description}
              </p>
              <span className="text-xs font-semibold text-emerald-400">
                Play vs. {master.name.split(' ')[0]} →
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Fun Training: Learn Chess & Daily Challenge */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/learn');
          }}
          className="group text-left bg-slate-900 border border-slate-800 hover:border-amber-500/50 p-6 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-500/15 text-amber-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-graduation-cap" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-amber-300 transition-colors">
              {CHESS_LESSONS.length} Interactive Lessons
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">Learn Chess</h2>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Practice castling, en passant, knight forks, pins, skewers, and
            checkmate patterns directly on the board.
          </p>
        </button>

        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/daily');
          }}
          className="group text-left bg-slate-900 border border-slate-800 hover:border-violet-500/50 p-6 rounded-2xl transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-violet-500/15 text-violet-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-puzzle-piece" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-violet-300 transition-colors">
              {todaysPuzzle.difficulty} · {todaysPuzzle.title}
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">Daily Challenge</h2>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Solve today’s checkmate combination, build your daily streak, and
            unlock {DAILY_PUZZLES.length} bonus tactical challenges.
          </p>
        </button>
      </section>

      {/* Classic Modes: Quick Bot & Hotseat */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-5 sm:gap-6">
        <button
          type="button"
          disabled={!appSettings.aiModeEnabled}
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className={`group text-left bg-slate-900 border p-6 rounded-2xl transition-all duration-200 ${
            appSettings.aiModeEnabled
              ? 'border-slate-800 hover:border-emerald-500/60 hover:-translate-y-0.5 cursor-pointer'
              : 'border-slate-800/60 opacity-60 cursor-not-allowed'
          }`}
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-robot" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-emerald-300 transition-colors capitalize">
              {appSettings.aiModeEnabled
                ? `Quick Match · ${appSettings.aiDifficulty}`
                : 'Paused by Admin'}
            </span>
          </div>
          <h2 className="mt-4 text-xl font-bold text-white">Play vs. Robot</h2>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Jump straight into a match against the standard ChessKid Bot or
            switch opponents anytime inside the arena.
          </p>
        </button>

        <button
          type="button"
          disabled={!appSettings.hotseatModeEnabled}
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=hotseat');
          }}
          className={`group text-left bg-slate-900 border p-6 rounded-2xl transition-all duration-200 ${
            appSettings.hotseatModeEnabled
              ? 'border-slate-800 hover:border-sky-500/60 hover:-translate-y-0.5 cursor-pointer'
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
          <h2 className="mt-4 text-xl font-bold text-white">Play vs. Human</h2>
          <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">
            Share one device for classic over-the-board play with full legal
            move enforcement, castling, and promotion.
          </p>
        </button>
      </section>
    </div>
  );
};
