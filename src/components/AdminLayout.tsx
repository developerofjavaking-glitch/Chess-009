import React from 'react';
import { ChessKidLogo } from './ChessKidLogo.tsx';
import { playSound } from '../chess/sounds.ts';

interface AdminLayoutProps {
  currentPage: 'dashboard' | 'users';
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPage,
  soundMuted,
  onNavigate,
  onAdminLogout,
  children,
}) => {
  return (
    <div className="flex min-h-screen bg-[#0f172a] text-slate-100">
      <aside className="w-64 bg-slate-900 border-r border-slate-800 flex-shrink-0 flex flex-col justify-between p-5">
        <div>
          <div className="px-2 pb-6 border-b border-slate-800">
            <ChessKidLogo size="sm" />
            <p className="mt-2 text-xs text-slate-400">Admin Console</p>
          </div>
          <nav className="mt-6 space-y-1.5">
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/admin');
              }}
              className={`w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                currentPage === 'dashboard'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
              }`}
            >
              <i className="fa-solid fa-chart-line w-4 text-center" />
              <span>Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound('ui-click', soundMuted);
                onNavigate('/admin/users');
              }}
              className={`w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                currentPage === 'users'
                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
              }`}
            >
              <i className="fa-solid fa-users w-4 text-center" />
              <span>Players</span>
            </button>
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800 space-y-1.5">
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/');
            }}
            className="w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-chess-board w-4 text-center" />
            <span>Player Arena</span>
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onAdminLogout();
            }}
            className="w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium text-slate-400 hover:bg-slate-800 hover:text-red-300 transition-colors cursor-pointer"
          >
            <i className="fa-solid fa-sign-out-alt w-4 text-center" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto animate-page-enter">
        {children}
      </main>
    </div>
  );
};
