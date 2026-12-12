import React from 'react';
import { ChessKidLogo } from './ChessKidLogo.tsx';
import { playSound } from '../chess/sounds.ts';

export type AdminSection = 'dashboard' | 'users' | 'matches' | 'controls';

interface AdminLayoutProps {
  currentPage: AdminSection;
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AdminSection;
  label: string;
  shortLabel: string;
  icon: string;
  path: string;
}[] = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    shortLabel: 'Overview',
    icon: 'fa-chart-line',
    path: '/admin',
  },
  {
    id: 'users',
    label: 'Players',
    shortLabel: 'Players',
    icon: 'fa-users',
    path: '/admin/users',
  },
  {
    id: 'matches',
    label: 'Matches',
    shortLabel: 'Matches',
    icon: 'fa-chess-board',
    path: '/admin/matches',
  },
  {
    id: 'controls',
    label: 'App Controls',
    shortLabel: 'Controls',
    icon: 'fa-sliders',
    path: '/admin/controls',
  },
];

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPage,
  soundMuted,
  onNavigate,
  onAdminLogout,
  children,
}) => {
  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-100 flex flex-col lg:flex-row">
      {/* Mobile Top Header */}
      <header className="lg:hidden sticky top-0 z-30 h-12 bg-slate-900/95 backdrop-blur-md border-b border-slate-800 px-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            playSound('ui-click', soundMuted);
            onNavigate('/admin');
          }}
          className="min-h-[44px] flex items-center gap-2 cursor-pointer"
        >
          <ChessKidLogo size="sm" />
          <span className="text-xs font-medium text-slate-400">Admin</span>
        </button>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/');
            }}
            aria-label="Open Player Arena"
            title="Open Player Arena"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-300 hover:text-white rounded-lg cursor-pointer"
          >
            <i className="fa-solid fa-chess" />
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onAdminLogout();
            }}
            aria-label="Admin Sign Out"
            title="Admin Sign Out"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-300 hover:text-red-300 rounded-lg cursor-pointer"
          >
            <i className="fa-solid fa-right-from-bracket" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-slate-900 border-r border-slate-800 flex-shrink-0 flex-col justify-between p-5">
        <div>
          <div className="px-2 pb-6 border-b border-slate-800">
            <ChessKidLogo size="sm" />
            <p className="mt-2 text-xs text-slate-400">Admin Console</p>
          </div>
          <nav className="mt-6 space-y-1.5">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  playSound('ui-click', soundMuted);
                  onNavigate(item.path);
                }}
                className={`w-full text-left flex items-center gap-3 py-2.5 px-3 rounded-lg text-sm font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  currentPage === item.id
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white border border-transparent'
                }`}
              >
                <i className={`fa-solid ${item.icon} w-4 text-center`} />
                <span>{item.label}</span>
              </button>
            ))}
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
            <i className="fa-solid fa-chess w-4 text-center" />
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

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8 overflow-y-auto animate-page-enter">
        <div className="max-w-6xl mx-auto">{children}</div>
      </main>

      {/* Mobile Bottom Tab Bar */}
      <nav
        aria-label="Admin Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-13 bg-slate-900/95 backdrop-blur-md border-t border-slate-800 grid grid-cols-4 items-center"
      >
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate(item.path);
            }}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              currentPage === item.id ? 'text-emerald-400' : 'text-slate-400'
            }`}
          >
            <i className={`fa-solid ${item.icon} text-base`} />
            <span className="text-[10px] font-medium leading-none">
              {item.shortLabel}
            </span>
          </button>
        ))}
      </nav>
    </div>
  );
};
