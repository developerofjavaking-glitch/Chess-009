import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout.tsx';
import type { AdminMatchItem, AppSettings } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface AdminDashboardPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
  onSettingsChanged: (settings: AppSettings) => void;
}

interface DashboardPayload {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  totalGames: number;
  aiGames: number;
  humanGames: number;
  recentMatches: AdminMatchItem[];
  settings: AppSettings;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  soundMuted,
  onNavigate,
  onAdminLogout,
  onSettingsChanged,
}) => {
  const [data, setData] = useState<DashboardPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [savingToggle, setSavingToggle] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/dashboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (!active || !payload) return;
        setData(payload);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const toggleSetting = async (
    key: 'maintenanceMode' | 'allowSignups' | 'aiModeEnabled' | 'hotseatModeEnabled'
  ) => {
    if (!data) return;
    playSound('ui-click', soundMuted);
    setSavingToggle(key);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ [key]: !data.settings[key] }),
      });
      if (res.ok) {
        const result = await res.json();
        setData((prev) =>
          prev ? { ...prev, settings: result.settings } : prev
        );
        onSettingsChanged(result.settings);
      }
    } finally {
      setSavingToggle(null);
    }
  };

  return (
    <AdminLayout
      currentPage="dashboard"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Admin Overview
            </h1>
            <p className="text-sm text-slate-400">
              Monitor players, match activity, and live ChessKid controls.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/admin/controls');
            }}
            className="min-h-[44px] px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="fa-solid fa-sliders mr-2" />
            All Controls
          </button>
        </div>

        {/* KPI Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Total Players</p>
            <p className="mt-2 text-3xl font-bold text-white font-notation">
              {loading ? '—' : (data?.totalUsers ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400 font-notation">
              {data?.activeUsers ?? 0} active · {data?.suspendedUsers ?? 0} suspended
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Total Matches</p>
            <p className="mt-2 text-3xl font-bold text-emerald-400 font-notation">
              {loading ? '—' : (data?.totalGames ?? 0)}
            </p>
            <p className="mt-1 text-xs text-slate-400 font-notation">
              {data?.aiGames ?? 0} bot · {data?.humanGames ?? 0} human
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Bot Difficulty</p>
            <p className="mt-2 text-2xl font-bold text-sky-400 capitalize">
              {loading ? '—' : (data?.settings.aiDifficulty ?? 'balanced')}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {data?.settings.aiModeEnabled ? 'Bot mode open' : 'Bot mode paused'}
            </p>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl">
            <p className="text-xs text-slate-400">Arena Status</p>
            <p
              className={`mt-2 text-2xl font-bold ${
                data?.settings.maintenanceMode
                  ? 'text-amber-400'
                  : 'text-emerald-400'
              }`}
            >
              {loading
                ? '—'
                : data?.settings.maintenanceMode
                  ? 'Maintenance'
                  : 'Live'}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {data?.settings.allowSignups
                ? 'Signups enabled'
                : 'Signups closed'}
            </p>
          </div>
        </div>

        {/* Quick App Controls */}
        {data && (
          <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <h2 className="text-lg font-bold text-white">Quick App Controls</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    key: 'maintenanceMode',
                    label: 'Maintenance Mode',
                    desc: 'Pause player access while keeping admin access open',
                    activeColor: 'bg-amber-500',
                  },
                  {
                    key: 'allowSignups',
                    label: 'Allow New Signups',
                    desc: 'Let new players register accounts on the login screen',
                    activeColor: 'bg-emerald-500',
                  },
                  {
                    key: 'aiModeEnabled',
                    label: 'Play vs. Robot Mode',
                    desc: 'Enable single-player matches against the AI bot',
                    activeColor: 'bg-emerald-500',
                  },
                  {
                    key: 'hotseatModeEnabled',
                    label: 'Play vs. Human Mode',
                    desc: 'Enable two-player local hotseat matches',
                    activeColor: 'bg-emerald-500',
                  },
                ] as const
              ).map((item) => {
                const enabled = data.settings[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    disabled={savingToggle === item.key}
                    onClick={() => toggleSetting(item.key)}
                    className="min-h-[60px] flex items-center justify-between gap-4 p-4 bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-xl text-left transition-colors cursor-pointer"
                  >
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {item.label}
                      </p>
                      <p className="text-xs text-slate-400 mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                    <span
                      className={`w-12 h-7 rounded-full p-1 transition-colors shrink-0 flex items-center ${
                        enabled ? item.activeColor : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {/* Recent Matches */}
        <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-bold text-white">Recent Matches</h2>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/admin/matches');
              }}
              className="min-h-[40px] px-3 text-xs font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
            >
              View All
            </button>
          </div>
          {!data || data.recentMatches.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">
              No matches recorded yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-800">
              {data.recentMatches.map((match) => (
                <div
                  key={match.id}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 text-sm"
                >
                  <div>
                    <span className="font-semibold text-white">
                      {match.username}
                    </span>
                    <span className="text-slate-400 mx-2">·</span>
                    <span className="text-slate-300">
                      vs. {match.opponentType === 'ai' ? 'Robot' : 'Human'}
                    </span>
                    <span className="text-slate-500 mx-2">·</span>
                    <span className="text-xs text-slate-400 font-notation">
                      {match.moveCount} moves
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`capitalize font-semibold ${
                        match.result === 'win'
                          ? 'text-emerald-400'
                          : match.result === 'loss'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {match.result}
                    </span>
                    <span className="text-xs text-slate-400 font-notation">
                      {match.formattedDate}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  );
};
