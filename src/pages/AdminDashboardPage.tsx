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
      <h1 className="text-3xl font-bold mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <div className="bg-[#2d3748] p-6 rounded-lg shadow-md flex items-center">
          <div className="bg-blue-500 p-4 rounded-full mr-4">
            <i className="fa-solid fa-users text-2xl text-white" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Registered Users</p>
            <p className="text-3xl font-bold">{totalUsers}</p>
          </div>
        </div>

        <div className="bg-[#2d3748] p-6 rounded-lg shadow-md flex items-center">
          <div className="bg-green-500 p-4 rounded-full mr-4">
            <i className="fa-solid fa-chess-board text-2xl text-white" />
          </div>
          <div>
            <p className="text-gray-400 text-sm">Total Games Played</p>
            <p className="text-3xl font-bold">{totalGames}</p>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};
