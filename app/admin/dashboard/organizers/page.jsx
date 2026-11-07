'use client';

import DashboardShell from '@/components/DashboardShell';

const organizers = [
  {
    name: 'ConcertGo Organizer',
    email: 'organizer@concertgo.com',
    events: 4,
    status: 'aktif',
  },
  {
    name: 'Music Event ID',
    email: 'music@example.com',
    events: 2,
    status: 'aktif',
  },
];

export default function AdminOrganizersPage() {
  return (
    <DashboardShell role="admin" title="Organizer" subtitle="Kelola organizer yang mengadakan event di ConcertGo">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {organizers.map((organizer) => (
          <div key={organizer.email} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">◇</div>

            <h3 className="mt-5 font-display text-lg text-white">{organizer.name}</h3>

            <p className="mt-1 text-xs text-slate-500">{organizer.email}</p>

            <div className="mt-5 flex items-center justify-between border-t border-slate-800 pt-4">
              <span className="text-xs text-slate-500">{organizer.events} event</span>

              <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] text-emerald-400">{organizer.status}</span>
            </div>
          </div>
        ))}
      </div>
    </DashboardShell>
  );
}
