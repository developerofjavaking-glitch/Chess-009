import React, { useEffect, useState } from 'react';
import { AdminLayout } from '../components/AdminLayout.tsx';
import type { AdminUserItem } from '../types.ts';
import { playSound } from '../chess/sounds.ts';

interface AdminUsersPageProps {
  soundMuted: boolean;
  onNavigate: (path: string) => void;
  onAdminLogout: () => void;
}

export const AdminUsersPage: React.FC<AdminUsersPageProps> = ({
  soundMuted,
  onNavigate,
  onAdminLogout,
}) => {
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (!res.ok) return;
      const data = await res.json();
      if (data.users) {
        setUsers(data.users);
      }
    } catch {
      // Ignore transient network errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadUsers();
  }, []);

  const handleDelete = async (userId: number) => {
    playSound('ui-click', soundMuted);
    const res = await fetch(`/api/admin/users/${userId}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      setConfirmingId(null);
    }
  };

  return (
    <AdminLayout
      currentPage="users"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <h1 className="text-3xl font-bold text-white mb-6">Manage Players</h1>
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400">
              <tr>
                <th className="py-3 px-5 font-medium">Username</th>
                <th className="py-3 px-5 font-medium">Email</th>
                <th className="py-3 px-5 font-medium">Joined</th>
                <th className="py-3 px-5 font-medium">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80">
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-500">
                    Loading players...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr
                    key={user.id}
                    className="hover:bg-slate-800/40 transition-colors"
                  >
                    <td className="py-3 px-5 font-medium text-white">
                      {user.username}
                    </td>
                    <td className="py-3 px-5 text-slate-300">{user.email}</td>
                    <td className="py-3 px-5 text-slate-400 font-notation">
                      {user.formattedDate}
                    </td>
                    <td className="py-3 px-5">
                      {confirmingId === user.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDelete(user.id)}
                            className="bg-red-600 hover:bg-red-500 text-white text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSound('ui-click', soundMuted);
                              setConfirmingId(null);
                            }}
                            className="bg-slate-700 hover:bg-slate-600 text-slate-100 text-xs font-semibold py-1.5 px-3 rounded-lg cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            playSound('ui-click', soundMuted);
                            setConfirmingId(user.id);
                          }}
                          className="bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                        >
                          <i className="fa-solid fa-trash-alt mr-1.5" />
                          Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-8 text-slate-500">
                    No players registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </AdminLayout>
  );
};
