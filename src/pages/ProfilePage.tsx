import React, { useEffect, useState } from 'react';
import type { GameHistoryItem, UserStats } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface ProfilePageProps {
  username: string | null;
  isLoggedIn: boolean;
  initialMessage?: string;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  username,
  isLoggedIn,
  initialMessage = '',
  soundMuted,
  onNavigate,
}) => {
  const [stats, setStats] = useState<UserStats>({ win: 0, loss: 0, draw: 0 });
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [loading, setLoading] = useState(isLoggedIn);

  useEffect(() => {
    if (!isLoggedIn) {
      setLoading(false);
      return;
    }
    let active = true;
    fetch('/api/profile')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (data.stats) setStats(data.stats);
        if (data.history) setHistory(data.history);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="max-w-lg mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 sm:p-8 text-center space-y-5 pb-16 md:pb-8 animate-page-enter">
        <div className="w-12 h-12 mx-auto rounded-xl bg-emerald-500/15 text-emerald-400 flex items-center justify-center text-xl">
          <i className="fa-solid fa-chess-knight" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">Playing as Guest</h1>
          <p className="text-sm text-slate-400 leading-relaxed">
            No account is needed to play against the ChessKid Bot or friends.
            Create an optional account anytime if you want to save your match
            history and W/L/D stats.
          </p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/game?mode=ai');
            }}
            className="flex-1 min-h-[44px] px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl transition-colors cursor-pointer"
          >
            Play Now
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/login');
            }}
            className="flex-1 min-h-[44px] px-5 py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium text-sm rounded-xl transition-colors cursor-pointer"
          >
            Sign In / Sign Up
          </button>
        </div>
      </div>
    );
  }

  const totalMatches = stats.win + stats.loss + stats.draw;

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-16 md:pb-0 animate-page-enter">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-white">{username}</h1>
          <p className="text-sm text-slate-400 font-notation">
            {totalMatches} {totalMatches === 1 ? 'match' : 'matches'} recorded
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/game?mode=ai');
          }}
          className="min-h-[44px] px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold rounded-xl transition-colors cursor-pointer whitespace-nowrap"
        >
          <i className="fa-solid fa-chess mr-2" />
          Start New Match
        </button>
      </div>

      {initialMessage && (
        <div className="bg-emerald-500/15 text-emerald-200 px-4 py-3 rounded-xl border border-emerald-500/40 text-sm flex items-center gap-2">
          <i className="fa-solid fa-circle-check text-emerald-400" />
          <span>{initialMessage}</span>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center">
          <p className="text-4xl font-bold text-emerald-400 font-notation">
            {stats.win}
          </p>
          <p className="mt-1 text-sm text-slate-400">Wins</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center">
          <p className="text-4xl font-bold text-red-400 font-notation">
            {stats.loss}
          </p>
          <p className="mt-1 text-sm text-slate-400">Losses</p>
        </div>
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl text-center">
          <p className="text-4xl font-bold text-amber-400 font-notation">
            {stats.draw}
          </p>
          <p className="mt-1 text-sm text-slate-400">Draws</p>
        </div>
      </div>

      {/* Recent Game History */}
      <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl">
        <h2 className="text-xl font-bold text-white mb-4">
          Recent Match History
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-2.5 px-4 font-medium">Opponent</th>
                <th className="py-2.5 px-4 font-medium">Result</th>
                <th className="py-2.5 px-4 font-medium">Played On</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={3} className="text-center py-8 text-slate-500">
                    Loading match history...
                  </td>
                </tr>
              ) : history.length > 0 ? (
                history.map((game) => (
                  <tr
                    key={game.id}
                    className="hover:bg-slate-800/50 transition-colors"
                  >
                    <td className="py-3 px-4 text-slate-200">
                      {game.opponentType === 'ai' ? 'Robot' : 'Human'}
                    </td>
                    <td
                      className={`py-3 px-4 capitalize font-semibold ${
                        game.result === 'win'
                          ? 'text-emerald-400'
                          : game.result === 'loss'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {game.result}
                    </td>
                    <td className="py-3 px-4 text-slate-400 font-notation">
                      {game.formattedDate}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center py-8 text-slate-500">
                    No matches saved yet. Play a game to record your progress.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
