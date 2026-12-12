import React, { useState } from 'react';
import type { AuthUser } from '../types.ts';
import { ChessKidLogo } from '../components/ChessKidLogo.tsx';
import { MiniBoardPreview } from '../components/MiniBoardPreview.tsx';
import { playSound } from '../chess/sounds.ts';

interface LoginPageProps {
  soundMuted: boolean;
  allowSignups?: boolean;
  onAuthSuccess: (user: AuthUser) => void;
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  soundMuted,
  allowSignups = true,
  onAuthSuccess,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'login' | 'signup'>('login');
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [signupUsername, setSignupUsername] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const effectiveTab = allowSignups ? activeTab : 'login';

  const handleTabChange = (tab: 'login' | 'signup') => {
    if (tab === 'signup' && !allowSignups) return;
    playSound('ui-click', soundMuted);
    setActiveTab(tab);
    setError('');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound('ui-click', soundMuted);
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: loginUsername,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Invalid username or password.');
        return;
      }
      onAuthSuccess(data.user);
      onNavigate('/');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!allowSignups) return;
    playSound('ui-click', soundMuted);
    setError('');
    setSubmitting(true);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: signupUsername,
          email: signupEmail,
          password: signupPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Registration failed. Please try again.');
        return;
      }
      onAuthSuccess(data.user);
      onNavigate('/');
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f172a] flex items-center justify-center p-4 sm:p-8">
      <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-2 bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl animate-page-enter">
        {/* Left showcase panel */}
        <div className="relative flex flex-col justify-between p-6 sm:p-8 bg-slate-950 border-b lg:border-b-0 lg:border-r border-slate-800">
          <div className="space-y-5">
            <ChessKidLogo size="lg" />
            <div className="space-y-3">
              <h1 className="text-2xl sm:text-3xl font-bold text-white leading-tight [text-wrap:balance]">
                Master the board, one move at a time.
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed">
                Challenge our built-in chess bot or play a friend on the same
                screen with legal move highlights, sound cues, and saved match
                history.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-center">
            <MiniBoardPreview className="w-full max-w-[260px]" />
          </div>

          <div className="mt-5 flex items-center gap-2 text-xs text-slate-400">
            <span>AI Opponent</span>
            <span aria-hidden="true">·</span>
            <span>Local Hotseat</span>
            <span aria-hidden="true">·</span>
            <span>Match History</span>
          </div>
        </div>

        {/* Right authentication form */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex p-1 bg-slate-800/80 rounded-xl mb-6">
            <button
              id="login-tab-btn"
              type="button"
              onClick={() => handleTabChange('login')}
              className={`flex-1 min-h-[44px] py-2 text-sm font-semibold rounded-lg transition-all duration-150 cursor-pointer whitespace-nowrap ${
                effectiveTab === 'login'
                  ? 'bg-emerald-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              id="signup-tab-btn"
              type="button"
              disabled={!allowSignups}
              onClick={() => handleTabChange('signup')}
              className={`flex-1 min-h-[44px] py-2 text-sm font-semibold rounded-lg transition-all duration-150 whitespace-nowrap ${
                !allowSignups
                  ? 'text-slate-500 cursor-not-allowed'
                  : effectiveTab === 'signup'
                    ? 'bg-emerald-500 text-slate-950 shadow-sm cursor-pointer'
                    : 'text-slate-300 hover:text-white cursor-pointer'
              }`}
            >
              Create Account
            </button>
          </div>

          {!allowSignups && (
            <div className="mb-5 bg-amber-500/10 text-amber-200 px-4 py-3 rounded-xl border border-amber-500/30 text-xs">
              New player registration is currently paused by an administrator.
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mb-5 bg-red-500/15 text-red-200 px-4 py-3 rounded-xl border border-red-500/40 text-sm flex items-center gap-2.5"
            >
              <i className="fa-solid fa-circle-exclamation text-red-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {effectiveTab === 'login' ? (
            <form
              id="login-form"
              onSubmit={handleLoginSubmit}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="login-username"
                  className="block mb-1.5 text-sm font-medium text-slate-300"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="login-username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter your username"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-shadow"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="login-password"
                  className="block mb-1.5 text-sm font-medium text-slate-300"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="login-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-shadow"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] mt-2 px-4 py-2.5 font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Signing In...' : 'Sign In'}
              </button>
            </form>
          ) : (
            <form
              id="signup-form"
              onSubmit={handleSignupSubmit}
              className="space-y-4"
              noValidate
            >
              <div>
                <label
                  htmlFor="signup-username"
                  className="block mb-1.5 text-sm font-medium text-slate-300"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="signup-username"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  placeholder="Choose a player name"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-shadow"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="signup-email"
                  className="block mb-1.5 text-sm font-medium text-slate-300"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="signup-email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-shadow"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="signup-password"
                  className="block mb-1.5 text-sm font-medium text-slate-300"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="signup-password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  placeholder="Create a password"
                  className="w-full min-h-[44px] px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400 transition-shadow"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[44px] mt-2 px-4 py-2.5 font-semibold text-slate-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? 'Creating Account...' : 'Create Account'}
              </button>
            </form>
          )}

          <div className="mt-8 pt-6 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/');
              }}
              className="min-h-[44px] px-3 bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap"
            >
              Play as Guest
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/admin');
              }}
              className="min-h-[44px] px-2 text-slate-300 hover:text-emerald-400 transition-colors cursor-pointer whitespace-nowrap"
            >
              Admin Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
