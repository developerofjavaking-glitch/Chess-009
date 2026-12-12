import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout.tsx';
import type { AdminMatchItem } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface AdminMatchesPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
}

export const AdminMatchesPage: React.FC<AdminMatchesPageProps> = ({
  soundMuted,
  onNavigate,
  onAdminLogout,
}) => {
  const [matches, setMatches] = useState<AdminMatchItem[]>([]);
  const [modeFilter, setModeFilter] = useState<'all' | 'ai' | 'human'>('all');
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/matches')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.matches) setMatches(data.matches);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDeleteMatch = async (id: number) => {
    playSound('ui-click', soundMuted);
    const res = await fetch(`/api/admin/matches/${id}`, { method: 'DELETE' });
    if (res.ok) {
      setMatches((prev) => prev.filter((m) => m.id !== id));
    }
  };

  const visibleMatches = matches.filter((m) =>
    modeFilter === 'all' ? true : m.opponentType === modeFilter
  );

  return (
    <AdminLayout
      currentPage="matches"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Match Logs
            </h1>
            <p className="text-sm text-slate-400 font-notation">
              {matches.length} saved matches
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-900 border border-slate-800 rounded-xl">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'ai', label: 'Robot' },
                { id: 'human', label: 'Human' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  setModeFilter(tab.id);
                }}
                className={`min-h-[38px] px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                  modeFilter === tab.id
                    ? 'bg-emerald-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
            Loading matches...
          </div>
        ) : visibleMatches.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
            No matches found for this filter.
          </div>
        ) : (
          <div className="space-y-3">
            {visibleMatches.map((match) => {
              const isExpanded = expandedId === match.id;
              return (
                <div
                  key={match.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-0.5">
                      <p className="text-sm font-semibold text-white">
                        {match.username}{' '}
                        <span className="font-normal text-slate-400">
                          vs. {match.opponentType === 'ai' ? 'Robot' : 'Human'}
                        </span>
                      </p>
                      <p className="text-xs text-slate-400 font-notation">
                        {match.moveCount} moves · {match.formattedDate}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span
                        className={`text-xs font-semibold capitalize px-2 ${
                          match.result === 'win'
                            ? 'text-emerald-400'
                            : match.result === 'loss'
                              ? 'text-red-400'
                              : 'text-amber-400'
                        }`}
                      >
                        {match.result}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playSound('ui-click', soundMuted);
                          setExpandedId(isExpanded ? null : match.id);
                        }}
                        className="min-h-[40px] px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs font-medium text-slate-200 cursor-pointer"
                      >
                        {isExpanded ? 'Hide Moves' : 'View Moves'}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteMatch(match.id)}
                        aria-label="Delete match"
                        className="min-h-[40px] min-w-[40px] flex items-center justify-center bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 rounded-lg text-xs cursor-pointer"
                      >
                        <i className="fa-solid fa-trash-alt" />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-notation text-slate-300 break-words">
                      {match.movesHistory.trim() || 'No moves recorded.'}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};
