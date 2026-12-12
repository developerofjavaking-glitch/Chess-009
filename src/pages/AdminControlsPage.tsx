import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout.tsx';
import type { AIDifficulty, AppSettings } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface AdminControlsPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
  onSettingsChanged: (settings: AppSettings) => void;
}

export const AdminControlsPage: React.FC<AdminControlsPageProps> = ({
  soundMuted,
  onNavigate,
  onAdminLogout,
  onSettingsChanged,
}) => {
  const [settings, setSettings] = useState<AppSettings>({
    maintenanceMode: false,
    maintenanceMessage:
      'ChessKid is undergoing scheduled maintenance. Please check back shortly.',
    allowSignups: true,
    aiModeEnabled: true,
    hotseatModeEnabled: true,
    aiDifficulty: 'balanced',
    announcement: '',
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState('');

  useEffect(() => {
    let active = true;
    fetch('/api/admin/settings')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.settings) return;
        setSettings(data.settings);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound('ui-click', soundMuted);
    setSaving(true);
    setSavedNotice('');
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data.settings);
        onSettingsChanged(data.settings);
        setSavedNotice('App controls saved and applied live.');
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      currentPage="controls"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <form onSubmit={handleSave} className="space-y-6 max-w-3xl">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            App Controls
          </h1>
          <p className="text-sm text-slate-400">
            Control ChessKid gameplay modes, AI difficulty, player signups, and
            live announcements across all devices.
          </p>
        </div>

        {savedNotice && (
          <div className="bg-emerald-500/15 text-emerald-200 px-4 py-3 rounded-xl border border-emerald-500/40 text-sm flex items-center gap-2">
            <i className="fa-solid fa-circle-check text-emerald-400" />
            <span>{savedNotice}</span>
          </div>
        )}

        {loading ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-sm text-slate-500">
            Loading controls...
          </div>
        ) : (
          <>
            {/* Mode & Access Switches */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white">
                Access &amp; Game Modes
              </h2>
              <div className="space-y-3">
                {(
                  [
                    {
                      key: 'allowSignups',
                      label: 'Allow New Player Signups',
                      desc: 'Players can create new accounts from the login screen.',
                    },
                    {
                      key: 'aiModeEnabled',
                      label: 'Enable Play vs. Robot',
                      desc: 'Allow players to start matches against the AI bot.',
                    },
                    {
                      key: 'hotseatModeEnabled',
                      label: 'Enable Play vs. Human',
                      desc: 'Allow two-player local hotseat matches on the same device.',
                    },
                    {
                      key: 'maintenanceMode',
                      label: 'Maintenance Mode',
                      desc: 'Show the maintenance notice to players while keeping /admin active.',
                    },
                  ] as const
                ).map((item) => {
                  const active = settings[item.key];
                  return (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => {
                        playSound('ui-click', soundMuted);
                        setSettings((prev) => ({
                          ...prev,
                          [item.key]: !prev[item.key],
                        }));
                      }}
                      className="w-full min-h-[56px] flex items-center justify-between gap-4 p-4 bg-slate-950/70 hover:bg-slate-800/70 border border-slate-800 rounded-xl text-left transition-colors cursor-pointer"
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
                          active
                            ? item.key === 'maintenanceMode'
                              ? 'bg-amber-500'
                              : 'bg-emerald-500'
                            : 'bg-slate-700'
                        }`}
                      >
                        <span
                          className={`w-5 h-5 rounded-full bg-white transition-transform ${
                            active ? 'translate-x-5' : 'translate-x-0'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* AI Difficulty */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white">
                Robot AI Difficulty
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: 'casual',
                      title: 'Casual',
                      desc: 'Picks from top candidate moves with light variety.',
                    },
                    {
                      id: 'balanced',
                      title: 'Balanced',
                      desc: 'Evaluates material value and center board control.',
                    },
                    {
                      id: 'tactical',
                      title: 'Tactical',
                      desc: '2-ply lookahead protecting pieces from counterattacks.',
                    },
                  ] as { id: AIDifficulty; title: string; desc: string }[]
                ).map((level) => (
                  <button
                    key={level.id}
                    type="button"
                    onClick={() => {
                      playSound('ui-click', soundMuted);
                      setSettings((prev) => ({
                        ...prev,
                        aiDifficulty: level.id,
                      }));
                    }}
                    className={`min-h-[64px] p-4 rounded-xl border text-left transition-colors cursor-pointer ${
                      settings.aiDifficulty === level.id
                        ? 'bg-emerald-500/15 border-emerald-500/50 text-white'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <p className="text-sm font-semibold">{level.title}</p>
                    <p className="text-xs text-slate-400 mt-1">{level.desc}</p>
                  </button>
                ))}
              </div>
            </section>

            {/* Live Messaging */}
            <section className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
              <h2 className="text-base font-bold text-white">
                Arena Messaging
              </h2>
              <div>
                <label className="block mb-1.5 text-xs font-medium text-slate-300">
                  Arena Announcement Banner (leave blank to hide)
                </label>
                <input
                  type="text"
                  value={settings.announcement}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      announcement: e.target.value,
                    }))
                  }
                  placeholder="e.g., Weekend tournament mode is now open!"
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>

              <div>
                <label className="block mb-1.5 text-xs font-medium text-slate-300">
                  Maintenance Screen Message
                </label>
                <textarea
                  rows={2}
                  value={settings.maintenanceMessage}
                  onChange={(e) =>
                    setSettings((prev) => ({
                      ...prev,
                      maintenanceMessage: e.target.value,
                    }))
                  }
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                />
              </div>
            </section>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {saving ? 'Applying Controls...' : 'Save App Controls'}
              </button>
            </div>
          </>
        )}
      </form>
    </AdminLayout>
  );
};
