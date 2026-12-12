import React from 'react';
import { playSound } from '../chess/sounds.ts';

interface HomePageProps {
  username: string;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  username,
  soundMuted,
  onNavigate,
}) => {
  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-page-enter">
      {/* Hero Banner */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden p-6 sm:p-8">
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <p className="text-sm font-medium text-emerald-400">
              Welcome back, {username}
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold text-white leading-tight [text-wrap:balance]">
              Step into the ChessKid Arena
            </h1>
            <p className="text-slate-300 text-base leading-relaxed max-w-xl">
              Sharpen your tactics against our automated bot or challenge a
              friend side-by-side. Every move includes legal path hints, audio
              feedback, and match tracking.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/game?mode=ai');
              }}
              className="px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl transition-transform duration-150 hover:-translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <i className="fa-solid fa-robot mr-2" />
              Play vs. Robot
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/profile');
              }}
              className="px-5 py-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              View Match History
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-800 bg-slate-950">
          <img
            src="/chesskid-og.jpg"
            alt="ChessKid emerald tournament board"
            referrerPolicy="no-referrer"
            className="w-full h-56 lg:h-full object-cover"
          />
        </div>
      </section>

      {/* Mode Selection */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className="group text-left bg-slate-900 border border-slate-800 hover:border-emerald-500/60 p-7 rounded-2xl transition-all duration-200 hover:-translate-y-1 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-robot" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-emerald-300 transition-colors">
              Single Player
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
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=hotseat');
          }}
          className="group text-left bg-slate-900 border border-slate-800 hover:border-sky-500/60 p-7 rounded-2xl transition-all duration-200 hover:-translate-y-1 cursor-pointer"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="w-12 h-12 rounded-xl bg-sky-500/15 text-sky-400 flex items-center justify-center text-2xl transition-transform duration-200 group-hover:scale-105">
              <i className="fa-solid fa-user-friends" />
            </div>
            <span className="text-xs text-slate-400 group-hover:text-sky-300 transition-colors">
              Two Players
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
