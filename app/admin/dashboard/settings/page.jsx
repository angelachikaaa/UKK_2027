'use client';

import DashboardShell from '@/components/DashboardShell';

export default function AdminSettingsPage() {
  return (
    <DashboardShell role="admin" title="Settings" subtitle="Manage ChiNauTIX platform settings">
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <h2 className="font-display text-lg text-white">Platform Information</h2>

          <div className="mt-5 space-y-4">
            <div>
              <label className="text-xs text-slate-500">Platform Name</label>

              <input defaultValue="ChiNauTIX" className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500" />
            </div>

            <div>
              <label className="text-xs text-slate-500">Description</label>

              <textarea defaultValue="Concert and festival ticketing platform." rows={4} className="mt-2 w-full rounded-xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-indigo-500" />
            </div>
          </div>

          <button className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white hover:bg-indigo-500">Save Changes</button>
        </div>

        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-6">
          <h2 className="font-display text-lg text-red-400">Danger Zone</h2>

          <p className="mt-2 text-sm text-slate-500">Settings in this section require extra care.</p>

          <button className="mt-5 rounded-xl border border-red-500/30 px-5 py-3 text-sm text-red-400 hover:bg-red-500/10">Reset Settings</button>
        </div>
      </div>
    </DashboardShell>
  );
}
