'use client';

import { useEffect, useMemo, useState } from 'react';
import { getAdminUsers } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice, formatNumber } from '@/lib/format';

const ROLE_BADGES = {
  admin: 'border-indigo-500/30 bg-indigo-500/10 text-indigo-300',
  organizer: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
  user: 'border-slate-600/30 bg-slate-500/10 text-slate-300',
};

const STATUS_BADGES = {
  active: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  pending: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  suspended: 'border-red-500/20 bg-red-500/10 text-red-400',
};

const ROLE_FILTERS = [
  { key: '', label: 'All Users' },
  { key: 'user', label: 'Users' },
  { key: 'organizer', label: 'Organizers' },
  { key: 'admin', label: 'Admins' },
];

function initials(name) {
  return String(name || '?')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('');
}

function roleLabel(role) {
  if (role === 'organizer') return 'Organizer';
  if (role === 'admin') return 'Admin';
  return 'User';
}

function statusLabel(status) {
  if (status === 'suspended') return 'Suspended';
  if (status === 'pending') return 'Pending';
  return 'Active';
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('');

  useEffect(() => {
    let cancelled = false;
    const token = getToken();
    if (!token) return undefined;

    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const res = await getAdminUsers(token, { search: search.trim(), role });
        if (!cancelled) {
          setUsers(res.data || []);
          setError('');
        }
      } catch (err) {
        if (!cancelled) setError(err.message || 'Gagal mengambil data user.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [search, role]);

  const summary = useMemo(
    () => ({
      total: users.length,
      users: users.filter((u) => u.role === 'user').length,
      organizers: users.filter((u) => u.role === 'organizer').length,
      admins: users.filter((u) => u.role === 'admin').length,
    }),
    [users],
  );

  return (
    <>
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-indigo-400 neon-text-biru">Admin Panel</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Users</h1>
          <p className="mt-2 text-sm text-slate-400">Manage user accounts registered on ChiNauTIX.</p>
        </div>
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-slate-500">Total Accounts</p>
          <p className="mt-2 font-display text-2xl text-white">{formatNumber(summary.total)}</p>
        </div>
        <div className="rounded-2xl border border-slate-700/40 bg-slate-500/5 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-slate-400">Users</p>
          <p className="mt-2 font-display text-2xl text-slate-200">{formatNumber(summary.users)}</p>
        </div>
        <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-cyan-400/80">Organizers</p>
          <p className="mt-2 font-display text-2xl text-cyan-300">{formatNumber(summary.organizers)}</p>
        </div>
        <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5 backdrop-blur-sm">
          <p className="text-xs uppercase tracking-wider text-indigo-400/80">Admins</p>
          <p className="mt-2 font-display text-2xl text-indigo-300">{formatNumber(summary.admins)}</p>
        </div>
      </div>

      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex w-full max-w-md items-center rounded-2xl border border-indigo-500/30 bg-slate-900/50 p-2 backdrop-blur-md">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
          </div>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or phone..."
            className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-slate-500"
          />
          {search && (
            <button onClick={() => setSearch('')} className="px-3 text-xs text-indigo-400 transition hover:text-white">
              Clear
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2">
          {ROLE_FILTERS.map((item) => (
            <button
              key={item.key || 'all'}
              onClick={() => setRole(item.key)}
              className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                role === item.key ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-indigo-500/40 hover:text-indigo-300'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">{search || role ? 'No accounts match your search or filter.' : 'No registered accounts yet.'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-left text-sm">
              <thead className="bg-slate-950/50 text-[10px] uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Account</th>
                  <th className="px-5 py-3 font-medium">Phone</th>
                  <th className="px-5 py-3 font-medium">Role</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Orders</th>
                  <th className="px-5 py-3 text-right font-medium">Total Spent</th>
                  <th className="px-5 py-3 font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {users.map((user) => (
                  <tr key={user.id} className="transition hover:bg-slate-900/80">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {user.avatar_url ? (
                          <img src={user.avatar_url} alt={user.name} className="h-9 w-9 rounded-full object-cover" />
                        ) : (
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-indigo-500/20 bg-indigo-500/10 text-xs font-bold text-indigo-300">{initials(user.name)}</span>
                        )}
                        <div className="min-w-0">
                          <p className="truncate font-medium text-white">{user.name}</p>
                          <p className="truncate text-xs text-slate-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-xs text-slate-400">{user.phone || '-'}</td>
                    <td className="px-5 py-4">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${ROLE_BADGES[user.role] || ROLE_BADGES.user}`}>{roleLabel(user.role)}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_BADGES[user.status] || STATUS_BADGES.active}`}>{statusLabel(user.status)}</span>
                    </td>
                    <td className="px-5 py-4 text-right text-xs text-slate-300">{formatNumber(Number(user.orders_count || 0))}</td>
                    <td className="px-5 py-4 text-right text-xs font-medium text-emerald-300">{formatPrice(Number(user.total_spent || 0))}</td>
                    <td className="px-5 py-4 text-xs text-slate-500">{formatDate(user.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }
      `,
        }}
      />
    </>
  );
}
