import React, { useEffect, useState } from 'react';
import type { GameHistoryItem, UserStats } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface ProfilePageProps {
  username: string;
  initialMessage?: string;
  soundMuted: boolean;
  onLogout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  username,
  initialMessage = '',
  soundMuted,
  onLogout,
}) => {
  const [stats, setStats] = useState<UserStats>({ win: 0, loss: 0, draw: 0 });
  const [history, setHistory] = useState<GameHistoryItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">Profile: {username}</h1>
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onLogout();
          }}
          className="bg-[#4a5568] hover:bg-[#2d3748] text-[#e2e8f0] font-bold py-2 px-4 rounded-md transition-colors cursor-pointer"
        >
          <i className="fa-solid fa-sign-out-alt mr-2" />
          Logout
        </button>
      </div>

      {initialMessage && (
        <div className="bg-green-500/20 text-green-300 p-3 rounded-md mb-6 border border-green-500/50">
          {initialMessage}
        </div>
      )}

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#2d3748] border border-[#4a5568] p-6 rounded-lg text-center">
          <h2 className="text-4xl font-bold text-green-400">{stats.win}</h2>
          <p className="text-gray-400">Wins</p>
        </div>
        <div className="bg-[#2d3748] border border-[#4a5568] p-6 rounded-lg text-center">
          <h2 className="text-4xl font-bold text-red-400">{stats.loss}</h2>
          <p className="text-gray-400">Losses</p>
        </div>
        <div className="bg-[#2d3748] border border-[#4a5568] p-6 rounded-lg text-center">
          <h2 className="text-4xl font-bold text-yellow-400">{stats.draw}</h2>
          <p className="text-gray-400">Draws</p>
        </div>
      </div>

      {/* Game History */}
      <div className="bg-[#2d3748] border border-[#4a5568] p-6 rounded-lg">
        <h2 className="text-2xl font-bold mb-4">Recent Game History</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="border-b border-gray-600">
              <tr>
                <th className="py-2 px-4">Opponent</th>
                <th className="py-2 px-4">Result</th>
                <th className="py-2 px-4">Date</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={3} className="text-center py-6 text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : history.length > 0 ? (
                history.map((game) => (
                  <tr
                    key={game.id}
                    className="border-b border-gray-700 hover:bg-gray-800"
                  >
                    <td className="py-3 px-4 capitalize">
                      {game.opponentType === 'ai' ? 'Robot' : 'Human'}
                    </td>
                    <td
                      className={`py-3 px-4 capitalize font-semibold ${
                        game.result === 'win'
                          ? 'text-green-400'
                          : game.result === 'loss'
                            ? 'text-red-400'
                            : 'text-yellow-400'
                      }`}
                    >
                      {game.result}
                    </td>
                    <td className="py-3 px-4 text-gray-400">
                      {game.formattedDate}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={3} className="text-center py-6 text-gray-500">
                    No games played yet.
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
