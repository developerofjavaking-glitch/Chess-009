import React, { useState } from 'react';
import { CHESS_MASTERS } from '../chess/masters.ts';
import { MasterEmblem } from '../components/MasterEmblem.tsx';
import { playSound } from '../chess/sounds.ts';
import type { AIDifficulty, MasterStyleCategory } from '../types.ts';

interface MastersPageProps {
  aiModeEnabled: boolean;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

type StyleFilter = 'all' | MasterStyleCategory;

export const MastersPage: React.FC<MastersPageProps> = ({
  aiModeEnabled,
  soundMuted,
  onNavigate,
}) => {
  const [filter, setFilter] = useState<StyleFilter>('all');

  const filteredMasters =
    filter === 'all'
      ? CHESS_MASTERS
      : CHESS_MASTERS.filter((m) => m.category === filter);

  const tabs: { id: StyleFilter; label: string }[] = [
    { id: 'all', label: 'All Legends' },
    { id: 'aggressive', label: 'Aggressive' },
    { id: 'tactical', label: 'Tactical' },
    { id: 'positional', label: 'Positional' },
  ];

  const classicBots: {
    id: AIDifficulty;
    name: string;
    subtitle: string;
    detail: string;
  }[] = [
    {
      id: 'casual',
      name: 'ChessKid Coach (Casual)',
      subtitle: 'Depth 1 · Friendly Practice',
      detail: 'Relaxed pace ideal for warming up and testing new openings.',
    },
    {
      id: 'balanced',
      name: 'ChessKid Club (Balanced)',
      subtitle: 'Depth 1 · Solid Fundamentals',
      detail: 'Fights for the center and captures hanging pieces cleanly.',
    },
    {
      id: 'tactical',
      name: 'ChessKid Pro (Tactical)',
      subtitle: 'Depth 2 · Sharp Calculation',
      detail: 'Looks ahead to spot counterattacks and punish mistakes.',
    },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8 pb-20 md:pb-8 animate-page-enter">
      {/* Header & Style Filter */}
      <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-7 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-emerald-400">
            World-Famous AI Opponents
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-white [text-wrap:balance]">
            Challenge the Grandmasters
          </h1>
          <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
            Face AI personalities inspired by chess history’s greatest
            champions—each tuned with their real opening preferences, tactical
            aggression, and endgame priorities.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-950 border border-slate-800 rounded-xl self-start md:self-auto overflow-x-auto max-w-full">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                setFilter(tab.id);
              }}
              className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-emerald-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </section>

      {!aiModeEnabled && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-3 text-sm text-amber-200 flex items-center gap-3">
          <i className="fa-solid fa-pause text-amber-400 shrink-0" />
          <span>
            AI matches are currently paused by the administrator.
          </span>
        </div>
      )}

      {/* Grandmaster Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {filteredMasters.map((master) => {
          const firstName = master.name.split(' ')[0];
          return (
            <article
              key={master.id}
              className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between gap-4 transition-transform duration-200 hover:-translate-y-0.5"
            >
              <div className="space-y-3.5">
                <div className="flex items-start gap-3">
                  <MasterEmblem master={master} size="md" />
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-white truncate">
                      {master.name}
                    </h2>
                    <p className="text-xs text-slate-400 truncate">
                      <span className="font-notation text-emerald-400 font-semibold">
                        {master.rating}
                      </span>{' '}
                      · {master.country}
                    </p>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-200">
                    {master.nickname} · {master.styleLabel}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed">
                    {master.description}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800/80 space-y-1.5 text-xs">
                  <p className="text-slate-400 truncate">
                    <span className="text-slate-500">Opening:</span>{' '}
                    <span className="text-slate-200">
                      {master.signatureOpening}
                    </span>
                  </p>
                  <p className="text-slate-400 truncate">
                    <span className="text-slate-500">Traits:</span>{' '}
                    <span className="text-slate-300">
                      {master.strengths.join(' · ')}
                    </span>
                  </p>
                </div>
              </div>

              <button
                type="button"
                disabled={!aiModeEnabled}
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate(`/game?mode=ai&master=${master.id}`);
                }}
                className="w-full min-h-[44px] px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-semibold text-xs rounded-xl transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-chess-knight" />
                <span>Play vs. {firstName}</span>
              </button>
            </article>
          );
        })}
      </section>

      {/* Classic Standard Bots */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">
            Standard Training Bots
          </h2>
          <span className="text-xs text-slate-400">
            Classic difficulty tiers
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {classicBots.map((bot) => (
            <div
              key={bot.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-1.5">
                <p className="text-xs text-emerald-400 font-medium">
                  {bot.subtitle}
                </p>
                <h3 className="text-base font-bold text-white">{bot.name}</h3>
                <p className="text-xs text-slate-400 leading-relaxed">
                  {bot.detail}
                </p>
              </div>
              <button
                type="button"
                disabled={!aiModeEnabled}
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate(`/game?mode=ai&difficulty=${bot.id}`);
                }}
                className="w-full min-h-[42px] px-4 py-2 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 border border-slate-700 text-slate-100 text-xs font-medium rounded-xl transition-colors cursor-pointer whitespace-nowrap"
              >
                Start Training Match
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
