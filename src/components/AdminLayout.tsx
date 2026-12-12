import React from 'react';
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
    <div className="flex h-screen bg-[#1a202c] text-[#e2e8f0]">
      <aside className="w-64 bg-[#2d3748] shadow-lg flex-shrink-0">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-white">
            <i className="fa-solid fa-shield-halved mr-2" />
            Admin
          </h1>
        </div>
        <nav className="mt-6">
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/admin');
            }}
            className={`w-full text-left block py-3 px-6 transition duration-200 border-l-[3px] cursor-pointer ${
              currentPage === 'dashboard'
                ? 'border-[#63b3ed] text-white bg-[#4a5568]'
                : 'border-transparent text-[#a0aec0] hover:bg-[#4a5568] hover:text-white'
            }`}
          >
            <i className="fa-solid fa-tachometer-alt w-6 mr-2" />
            Dashboard
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onNavigate('/admin/users');
            }}
            className={`w-full text-left block py-3 px-6 transition duration-200 border-l-[3px] cursor-pointer ${
              currentPage === 'users'
                ? 'border-[#63b3ed] text-white bg-[#4a5568]'
                : 'border-transparent text-[#a0aec0] hover:bg-[#4a5568] hover:text-white'
            }`}
          >
            <i className="fa-solid fa-users w-6 mr-2" />
            Users
          </button>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              onAdminLogout();
            }}
            className="w-full text-left block py-3 px-6 transition duration-200 border-l-[3px] border-transparent text-[#a0aec0] hover:bg-[#4a5568] hover:text-white cursor-pointer"
          >
            <i className="fa-solid fa-sign-out-alt w-6 mr-2" />
            Logout
          </button>
        </nav>
      </aside>
      <main className="flex-1 p-8 overflow-y-auto">{children}</main>
    </div>
  );
};
