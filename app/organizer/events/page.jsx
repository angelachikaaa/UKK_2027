'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMyEvents, deleteEventAction, updateSalesStatus } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, statusBadge } from '@/lib/format';
import ConfirmModal from '@/components/ConfirmModal';

function getArtistNames(event) {
  if (Array.isArray(event.artists)) return event.artists.map((a) => a.name).filter(Boolean);
  if (event.artist_names) return event.artist_names.split(', ').filter(Boolean);
  return [];
}

export default function OrganizerEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [busySales, setBusySales] = useState(null);
  const [message, setMessage] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  async function loadEvents() {
    const token = getToken();
    if (!token) return;
    try {
      const res = await getMyEvents(token);
      setEvents(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleToggleSales(eventId, currentStatus) {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    const token = getToken();
    setBusySales(eventId);
    setMessage(null);
    try {
      await updateSalesStatus(token, eventId, newStatus);
      setEvents((prev) => prev.map((ev) => (ev.id === eventId ? { ...ev, sales_status: newStatus } : ev)));
      setMessage({
        type: 'success',
        text: newStatus === 'open' ? 'Ticket sales opened.' : 'Ticket sales closed.',
      });
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to change the sales status.' });
    } finally {
      setBusySales(null);
    }
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    const token = getToken();
    setBusyId(deleteTarget);
    setMessage(null);
    try {
      await deleteEventAction(token, deleteTarget);
      setEvents((prev) => prev.filter((event) => event.id !== deleteTarget));
      setMessage({ type: 'success', text: 'Event deleted successfully.' });
      setDeleteTarget(null);
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to delete the event.' });
      setDeleteTarget(null);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-indigo-400 neon-text-biru">Organizer Panel</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">My Events</h1>
          <p className="mt-2 text-sm text-slate-400">Manage all the events you have created.</p>
        </div>
        {/* THE CREATE NEW EVENT BUTTON HAS BEEN REMOVED HERE */}
      </div>

      {message && (
        <div
          className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${
            message.type === 'error'
              ? 'border-red-500/20 bg-red-500/10 text-red-400'
              : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'
          }`}
        >
          {message.text}
        </div>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading events...</p>
      ) : events.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => {
            const salesBadge = statusBadge(event.sales_status);
            const approvalBadge = statusBadge(event.approval_status);
            const artistNames = getArtistNames(event);

            return (
              <div key={event.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm transition hover:border-slate-700 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                <div>
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${salesBadge.className}`}>Sales: {salesBadge.label}</span>
                    <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${approvalBadge.className}`}>{approvalBadge.label}</span>
                  </div>
                  <h3 className="font-display text-lg tracking-wide text-white line-clamp-2">{event.title}</h3>
                  <div className="mt-3">
                    {artistNames.length > 0 ? (
                      <div className="flex flex-wrap items-center gap-1.5">
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-indigo-400">
                          <rect x="9" y="2" width="6" height="12" rx="3" />
                          <path d="M5 11a7 7 0 0 0 14 0" />
                          <path d="M12 18v4" />
                        </svg>
                        {artistNames.slice(0, 3).map((name) => (
                          <span key={name} className="rounded-md border border-indigo-500/20 bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300">
                            {name}
                          </span>
                        ))}
                        {artistNames.length > 3 && <span className="text-[11px] text-slate-500">+{artistNames.length - 3} more</span>}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-600">No artists added yet</p>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-slate-500">
                    {event.venue_name} &middot; {formatDate(event.event_date)}
                  </p>
                </div>
                <div className="mt-5 space-y-2 border-t border-slate-800 pt-4">
                  <button
                    onClick={() => handleToggleSales(event.id, event.sales_status)}
                    disabled={busySales === event.id || event.approval_status !== 'approved'}
                    className={`w-full rounded-lg py-2 text-xs font-semibold transition disabled:opacity-50 ${event.sales_status === 'open' ? 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}
                  >
                    {busySales === event.id ? 'Processing...' : event.approval_status !== 'approved' ? 'Awaiting Admin Approval' : event.sales_status === 'open' ? 'Close Sales' : 'Open Sales'}
                  </button>
                  <div className="flex items-center justify-between gap-2">
                    <button onClick={() => setDeleteTarget(event.id)} disabled={busyId === event.id} className="w-1/2 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50">
                      {busyId === event.id ? 'Deleting...' : 'Delete'}
                    </button>
                    <Link href={`/organizer/events/edit/${event.id}`} className="w-1/2 rounded-lg bg-slate-800 px-3 py-2 text-center text-xs font-medium text-white transition hover:bg-slate-700">
                      Edit
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
          <p className="text-sm text-slate-500">You don&apos;t have any events yet. Create your first event to start selling tickets.</p>
        </div>
      )}

      <ConfirmModal
        open={deleteTarget !== null}
        title="Delete this event?"
        message="The event and its ticket categories will be permanently deleted. This action cannot be undone."
        confirmLabel="Yes, Delete Event"
        cancelLabel="Keep Event"
        processingLabel="Deleting..."
        processing={busyId !== null}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
