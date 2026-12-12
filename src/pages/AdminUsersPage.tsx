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
      <h1 className="text-3xl font-bold mb-6">Manage Users</h1>
      <div className="bg-[#2d3748] rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-800">
              <tr>
                <th className="py-3 px-5 font-semibold">Username</th>
                <th className="py-3 px-5 font-semibold">Email</th>
                <th className="py-3 px-5 font-semibold">Joined At</th>
                <th className="py-3 px-5 font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-700">
              {loading ? (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">
                    Loading...
                  </td>
                </tr>
              ) : users.length > 0 ? (
                users.map((user) => (
                  <tr key={user.id}>
                    <td className="py-3 px-5">{user.username}</td>
                    <td className="py-3 px-5">{user.email}</td>
                    <td className="py-3 px-5 text-gray-400">
                      {user.formattedDate}
                    </td>
                    <td className="py-3 px-5">
                      {confirmingId === user.id ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleDelete(user.id)}
                            className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-1 px-3 rounded-md cursor-pointer"
                          >
                            Confirm
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              playSound('ui-click', soundMuted);
                              setConfirmingId(null);
                            }}
                            className="bg-gray-600 hover:bg-gray-700 text-white text-sm font-bold py-1 px-3 rounded-md cursor-pointer"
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
                          className="bg-red-600 hover:bg-red-700 text-white text-sm font-bold py-1 px-3 rounded-md cursor-pointer"
                        >
                          <i className="fa-solid fa-trash-alt mr-1" /> Delete
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={4} className="text-center py-6 text-gray-500">
                    No users found.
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
