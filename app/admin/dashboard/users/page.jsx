'use client';

import DashboardShell from '@/components/DashboardShell';

const users = [
  {
    name: 'User Example',
    email: 'user@example.com',
    role: 'user',
  },
  {
    name: 'Organizer Example',
    email: 'organizer@example.com',
    role: 'organizer',
  },
];

export default function AdminUsersPage() {
  return (
    <DashboardShell role="admin" title="Pengguna" subtitle="Kelola akun pengguna yang terdaftar di ConcertGo">
      <div className="flex justify-between">
        <p className="text-sm text-slate-500">Daftar pengguna</p>

        <button className="rounded-xl bg-indigo-600 px-5 py-3 text-sm text-white">+ Tambah Pengguna</button>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
        {users.map((user) => (
          <div key={user.email} className="flex flex-col gap-3 border-b border-slate-800 p-5 last:border-0 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-sm font-medium text-white">{user.name}</h3>

              <p className="mt-1 text-xs text-slate-500">{user.email}</p>
            </div>

            <span className="w-fit rounded-full bg-indigo-500/10 px-3 py-1 text-[10px] uppercase text-indigo-400">{user.role}</span>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
