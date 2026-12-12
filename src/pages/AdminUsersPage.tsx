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
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newUsername, setNewUsername] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [createError, setCreateError] = useState('');
  const [creating, setCreating] = useState(false);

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

  const handleToggleSuspend = async (user: AdminUserItem) => {
    playSound('ui-click', soundMuted);
    const res = await fetch(`/api/admin/users/${user.id}/status`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ suspended: !user.suspended }),
    });
    if (res.ok) {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === user.id ? { ...u, suspended: !user.suspended } : u
        )
      );
    }
  };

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

  const handleCreatePlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    playSound('ui-click', soundMuted);
    setCreateError('');
    setCreating(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: newUsername,
          email: newEmail,
          password: newPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || 'Could not create player.');
        return;
      }
      setUsers((prev) => [data.user, ...prev]);
      setNewUsername('');
      setNewEmail('');
      setNewPassword('');
      setShowCreateModal(false);
    } catch {
      setCreateError('Unable to reach server.');
    } finally {
      setCreating(false);
    }
  };

  const filtered = users.filter((u) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      u.username.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  return (
    <AdminLayout
      currentPage="users"
      soundMuted={soundMuted}
      onNavigate={onNavigate}
      onAdminLogout={onAdminLogout}
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-white">
              Manage Players
            </h1>
            <p className="text-sm text-slate-400 font-notation">
              {users.length} total accounts
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              playSound('ui-click', soundMuted);
              setCreateError('');
              setShowCreateModal(true);
            }}
            className="min-h-[44px] px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-xl transition-colors cursor-pointer whitespace-nowrap"
          >
            <i className="fa-solid fa-user-plus mr-2" />
            Add Player
          </button>
        </div>

        {/* Search bar */}
        <div>
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by username or email..."
            className="w-full sm:max-w-sm px-4 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-400"
          />
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {loading ? (
            <p className="text-center py-8 text-slate-500 text-sm">
              Loading players...
            </p>
          ) : filtered.length === 0 ? (
            <p className="text-center py-8 text-slate-500 text-sm">
              No matching players found.
            </p>
          ) : (
            filtered.map((user) => (
              <div
                key={user.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-white">{user.username}</p>
                    <p className="text-xs text-slate-400">{user.email}</p>
                  </div>
                  <span
                    className={`text-xs font-semibold ${
                      user.suspended ? 'text-amber-400' : 'text-emerald-400'
                    }`}
                  >
                    {user.suspended ? 'Suspended' : 'Active'}
                  </span>
                </div>

                <div className="text-xs text-slate-400 font-notation">
                  {user.stats.win}W / {user.stats.loss}L / {user.stats.draw}D · Joined{' '}
                  {user.formattedDate}
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => handleToggleSuspend(user)}
                    className="min-h-[40px] flex-1 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-slate-200 cursor-pointer"
                  >
                    {user.suspended ? 'Activate' : 'Suspend'}
                  </button>
                  {confirmingId === user.id ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleDelete(user.id)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirm
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmingId(null)}
                        className="min-h-[40px] px-3 py-1.5 rounded-xl bg-slate-700 text-slate-100 text-xs font-semibold cursor-pointer"
                      >
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        playSound('ui-click', soundMuted);
                        setConfirmingId(user.id);
                      }}
                      className="min-h-[40px] px-3 py-1.5 rounded-xl bg-red-500/15 text-red-300 border border-red-500/30 text-xs font-semibold cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Desktop Table */}
        <div className="hidden md:block bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-950/60 border-b border-slate-800 text-slate-400">
                <tr>
                  <th className="py-3 px-5 font-medium">Player</th>
                  <th className="py-3 px-5 font-medium">Email</th>
                  <th className="py-3 px-5 font-medium">Record</th>
                  <th className="py-3 px-5 font-medium">Status</th>
                  <th className="py-3 px-5 font-medium">Joined</th>
                  <th className="py-3 px-5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-500">
                      Loading players...
                    </td>
                  </tr>
                ) : filtered.length > 0 ? (
                  filtered.map((user) => (
                    <tr
                      key={user.id}
                      className="hover:bg-slate-800/40 transition-colors"
                    >
                      <td className="py-3 px-5 font-medium text-white">
                        {user.username}
                      </td>
                      <td className="py-3 px-5 text-slate-300">{user.email}</td>
                      <td className="py-3 px-5 text-slate-300 font-notation">
                        {user.stats.win}W · {user.stats.loss}L · {user.stats.draw}D
                      </td>
                      <td className="py-3 px-5">
                        <span
                          className={`text-xs font-semibold ${
                            user.suspended ? 'text-amber-400' : 'text-emerald-400'
                          }`}
                        >
                          {user.suspended ? 'Suspended' : 'Active'}
                        </span>
                      </td>
                      <td className="py-3 px-5 text-slate-400 font-notation">
                        {user.formattedDate}
                      </td>
                      <td className="py-3 px-5 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleToggleSuspend(user)}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                          >
                            {user.suspended ? 'Activate' : 'Suspend'}
                          </button>
                          {confirmingId === user.id ? (
                            <>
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
                            </>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                playSound('ui-click', soundMuted);
                                setConfirmingId(user.id);
                              }}
                              className="bg-red-500/15 hover:bg-red-500/25 text-red-300 border border-red-500/30 text-xs font-semibold py-1.5 px-3 rounded-lg transition-colors cursor-pointer"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-500">
                      No matching players found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Player Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl animate-modal-pop">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">Create Player</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="min-h-[40px] min-w-[40px] text-slate-400 hover:text-white cursor-pointer"
              >
                <i className="fa-solid fa-xmark" />
              </button>
            </div>

            {createError && (
              <div className="bg-red-500/15 text-red-200 px-3 py-2.5 rounded-xl border border-red-500/40 text-xs">
                {createError}
              </div>
            )}

            <form onSubmit={handleCreatePlayer} className="space-y-4">
              <div>
                <label className="block mb-1 text-xs font-medium text-slate-300">
                  Username
                </label>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 text-xs font-medium text-slate-300">
                  Email
                </label>
                <input
                  type="email"
                  value={newEmail}
                  onChange={(e) => setNewEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  required
                />
              </div>
              <div>
                <label className="block mb-1 text-xs font-medium text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-400"
                  required
                />
              </div>
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 min-h-[44px] bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="flex-1 min-h-[44px] bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-sm font-semibold rounded-xl cursor-pointer disabled:opacity-60"
                >
                  {creating ? 'Saving...' : 'Create Player'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};
