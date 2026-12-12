import React, { useState } from 'react';
import type { AuthUser } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface LoginPageProps {
  soundMuted: boolean;
  onAuthSuccess: (user: AuthUser) => void;
  onNavigate: (path: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  soundMuted,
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

  const handleTabChange = (tab: 'login' | 'signup') => {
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
    <div className="flex items-center justify-center min-h-screen px-4 bg-[#1a202c]">
      <div className="w-full max-w-md p-8 space-y-8 bg-gray-900 rounded-lg shadow-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white tracking-wider">
            <i className="fa-solid fa-chess mr-2" />
            CheckMate Web
          </h1>
        </div>

        <div className="flex border-b border-gray-700">
          <button
            id="login-tab-btn"
            type="button"
            onClick={() => handleTabChange('login')}
            className={`flex-1 py-2 text-center font-semibold border-b-2 transition-colors duration-300 cursor-pointer ${
              activeTab === 'login'
                ? 'border-[#48bb78] text-[#48bb78]'
                : 'border-transparent text-gray-400'
            }`}
          >
            Login
          </button>
          <button
            id="signup-tab-btn"
            type="button"
            onClick={() => handleTabChange('signup')}
            className={`flex-1 py-2 text-center font-semibold border-b-2 transition-colors duration-300 cursor-pointer ${
              activeTab === 'signup'
                ? 'border-[#48bb78] text-[#48bb78]'
                : 'border-transparent text-gray-400'
            }`}
          >
            Sign Up
          </button>
        </div>

        {error && (
          <div className="bg-red-500/20 text-red-300 p-3 rounded-md border border-red-500/50">
            <p>{error}</p>
          </div>
        )}

        {activeTab === 'login' ? (
          <form id="login-form" onSubmit={handleLoginSubmit} noValidate>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="login-username"
                  className="block mb-2 text-sm font-medium text-gray-400"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="login-username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="login-password"
                  className="block mb-2 text-sm font-medium text-gray-400"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="login-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 px-4 py-2 font-bold text-gray-900 bg-green-500 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transition-colors disabled:opacity-60 cursor-pointer"
            >
              Login
            </button>
          </form>
        ) : (
          <form id="signup-form" onSubmit={handleSignupSubmit} noValidate>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="signup-username"
                  className="block mb-2 text-sm font-medium text-gray-400"
                >
                  Username
                </label>
                <input
                  type="text"
                  id="signup-username"
                  value={signupUsername}
                  onChange={(e) => setSignupUsername(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="signup-email"
                  className="block mb-2 text-sm font-medium text-gray-400"
                >
                  Email
                </label>
                <input
                  type="email"
                  id="signup-email"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
              <div>
                <label
                  htmlFor="signup-password"
                  className="block mb-2 text-sm font-medium text-gray-400"
                >
                  Password
                </label>
                <input
                  type="password"
                  id="signup-password"
                  value={signupPassword}
                  onChange={(e) => setSignupPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full mt-6 px-4 py-2 font-bold text-gray-900 bg-green-500 rounded-md hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-green-500 transition-colors disabled:opacity-60 cursor-pointer"
            >
              Create Account
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
