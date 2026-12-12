import React, { useState } from 'react';
import { ChessKidLogo } from '../components/ChessKidLogo.tsx';
import { playSound } from '../chess/sounds.ts';

interface AdminLoginPageProps {
  soundMuted: boolean;
  redirectPath?: string;
  onAdminAuthSuccess: () => void;
  onNavigate: (path: string) => void;
}

export const AdminLoginPage: React.FC<AdminLoginPageProps> = ({
  soundMuted,
  redirectPath = '/admin',
  onAdminAuthSuccess,
  onNavigate,
}) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound('ui-click', soundMuted);
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid username or password.');
        return;
      }
      onAdminAuthSuccess();
      onNavigate(redirectPath);
    } catch {
      setError('Unable to reach server.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen px-4 bg-[#0f172a]">
      <div className="w-full max-w-sm p-6 sm:p-8 space-y-6 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl animate-page-enter">
        <div className="flex flex-col items-center gap-3 text-center">
          <ChessKidLogo size="md" />
          <h1 className="text-xl font-bold text-white">Admin Console Sign In</h1>
        </div>
        {error && (
          <div
            role="alert"
            className="bg-red-500/15 text-red-200 px-4 py-3 rounded-xl border border-red-500/40 text-sm flex items-center gap-2"
          >
            <i className="fa-solid fa-circle-exclamation text-red-400" />
            <span>{error}</span>
          </div>
        )}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-username"
              className="block mb-1.5 text-sm font-medium text-slate-300"
            >
              Username
            </label>
            <input
              type="text"
              id="admin-username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              required
            />
          </div>
          <div>
            <label
              htmlFor="admin-password"
              className="block mb-1.5 text-sm font-medium text-slate-300"
            >
              Password
            </label>
            <input
              type="password"
              id="admin-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full min-h-[44px] px-4 py-2.5 font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
          >
            {submitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-slate-800 text-center">
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/login');
            }}
            className="min-h-[44px] px-3 text-xs text-slate-400 hover:text-white cursor-pointer"
          >
            Back to Player Sign In
          </button>
        </div>
      </div>
    </div>
  );
};
