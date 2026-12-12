import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout.tsx';

interface AdminDashboardPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
}

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  soundMuted,
  onNavigate,
  onAdminLogout,
}) => {
  const [totalUsers, setTotalUsers] = useState(0);
  const [totalGames, setTotalGames] = useState(0);

  useEffect(() => {
    let active = true;
    fetch('/api/admin/dashboard')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data) return;
        if (typeof data.totalUsers === 'number') setTotalUsers(data.totalUsers);
        if (typeof data.totalGames === 'number') setTotalGames(data.totalGames);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <AdminLayout
      currentPage="dashboard"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <h1 className="text-3xl font-bold text-white mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-sky-500/15 text-sky-400 w-14 h-14 rounded-xl flex items-center justify-center text-2xl">
            <i className="fa-solid fa-users" />
          </div>
          <div>
            <p className="text-slate-400 text-sm">Registered Players</p>
            <p className="text-3xl font-bold text-white font-notation">
              {totalUsers}
            </p>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center gap-4">
          <div className="bg-emerald-500/15 text-emerald-400 w-14 h-14 rounded-xl flex items-center justify-center text-2xl">
            <i className="fa-solid fa-chess-board" />
          </div>
          <div>
            <p className="text-slate-400 text-sm">Completed Matches</p>
            <p className="text-3xl font-bold text-white font-notation">
              {totalGames}
            </p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
