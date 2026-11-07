'use client';

import DashboardShell from '@/components/DashboardShell';

export default function AdminSettingsPage() {
  return (
    <DashboardShell role="admin" title="Pengaturan" subtitle="Kelola pengaturan platform ConcertGo">
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="font-display text-lg text-white">Informasi Platform</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs text-slate-500">Nama Platform</label>

              <input defaultValue="ConcertGo" className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500" />
            </div>

            <div>
              <label className="text-xs text-slate-500">Deskripsi</label>

              <textarea defaultValue="Platform tiket konser dan festival." rows={4} className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500" />
            </div>
          </div>

          <button className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500">Simpan Perubahan</button>
        </div>

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <h2 className="font-display text-lg text-red-400">Zona Berbahaya</h2>

          <p className="mt-2 text-sm text-slate-500">Pengaturan di bagian ini membutuhkan perhatian khusus.</p>

          <button className="mt-5 rounded-xl border border-red-500/30 px-5 py-3 text-sm text-red-400 hover:bg-red-500/10">Reset Pengaturan</button>
        </div>
      </div>
    </DashboardShell>
  );
}
