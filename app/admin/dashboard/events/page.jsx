'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/DashboardShell';
import { getAllEventsAdmin } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadEvents() {
      try {
        const token = getToken();
        const res = await getAllEventsAdmin(token);
        setEvents(res.data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  return (
    <DashboardShell role="admin" title="Kelola Event" subtitle="Kelola seluruh event yang terdaftar di ConcertGo">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-slate-500">{events.length} event terdaftar</p>
        </div>

        <Link href="/admin/events/create" className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-500">
          + Tambah Event
        </Link>
      </div>

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Memuat event...</div>
        ) : events.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">Belum ada event.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {events.map((event) => (
              <div key={event.id} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-lg text-white">{event.title}</h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {event.venue_name || 'Venue belum tersedia'}
                    {' · '}
                    {event.city || 'Lokasi belum tersedia'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-medium ${
                      event.approval_status === 'approved' ? 'bg-emerald-500/10 text-emerald-400' : event.approval_status === 'rejected' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                    }`}
                  >
                    {event.approval_status || 'pending'}
                  </span>

                  <Link href={`/events/${event.id}`} className="rounded-lg border border-slate-700 px-3 py-2 text-xs text-slate-300 transition hover:border-indigo-500/40 hover:text-white">
                    Detail
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
