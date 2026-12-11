'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getAllEventsAdmin, deleteEventAction, approveEventAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate } from '@/lib/format';

const APPROVAL_LABELS = {
  approved: 'Approved',
  rejected: 'Rejected',
  pending: 'Pending',
};

export default function AdminEventsPage() {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [filter, setFilter] = useState('all'); // 'all' | 'pending'
  const [message, setMessage] = useState(null);

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState(null);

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

  useEffect(() => {
    loadEvents();
  }, []);

  async function handleApproveEvent(id, status) {
    const token = getToken();
    setBusyId(`acc-${id}`);
    setMessage(null);
    try {
      await approveEventAction(token, id, status);
      setEvents((prev) => prev.map((ev) => (ev.id === id ? { ...ev, approval_status: status } : ev)));
      setMessage({
        type: 'success',
        text: status === 'approved' ? 'Event approved.' : 'Event rejected.',
      });
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to process the event.' });
    } finally {
      setBusyId(null);
    }
  }

  function handleDeleteClick(event) {
    setSelectedEvent(event);
    setDeleteModalOpen(true);
  }

  async function confirmDelete() {
    if (!selectedEvent) return;
    const token = getToken();
    setBusyId(`del-${selectedEvent.id}`);
    setMessage(null);
    try {
      await deleteEventAction(token, selectedEvent.id);
      setEvents((prev) => prev.filter((ev) => ev.id !== selectedEvent.id));
      setDeleteModalOpen(false);
      setMessage({ type: 'success', text: 'Event deleted successfully.' });
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to delete the event.' });
      setDeleteModalOpen(false);
    } finally {
      setBusyId(null);
      setSelectedEvent(null);
    }
  }

  const filteredEvents = filter === 'pending' ? events.filter((e) => e.approval_status === 'pending') : events;

  return (
    <>
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium uppercase tracking-widest text-indigo-400 neon-text-biru">Admin Panel</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Manage Events</h1>
          <p className="mt-2 text-sm text-slate-400">Approve new events or remove events from the platform.</p>
        </div>
        <Link href="/admin/dashboard/events/create" className="rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-indigo-500">
          + Add Event
        </Link>
      </div>

      <div className="flex gap-2 mb-6">
        <button onClick={() => setFilter('all')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
          All Events
        </button>
        <button onClick={() => setFilter('pending')} className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === 'pending' ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-400'}`}>
          Awaiting Approval
        </button>
      </div>

      {message && <div className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${message.type === 'error' ? 'border-red-500/20 bg-red-500/10 text-red-400' : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'}`}>{message.text}</div>}

      <div className="mt-6 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 backdrop-blur-sm">
        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading events...</div>
        ) : filteredEvents.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-500">No events in this category.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {filteredEvents.map((event) => (
              <div key={event.id} className="flex flex-col gap-4 p-5 transition hover:bg-slate-900/80 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="font-display text-lg text-white">{event.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {event.venue_name} · {formatDate(event.event_date)}
                  </p>
                  <p className="mt-1 text-xs text-indigo-400">By: {event.organizer_name || 'Anonymous'}</p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      event.approval_status === 'approved'
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : event.approval_status === 'rejected'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20'
                    }`}
                  >
                    {APPROVAL_LABELS[event.approval_status] || event.approval_status || 'Pending'}
                  </span>

                  {event.approval_status === 'pending' && (
                    <>
                      <button
                        onClick={() => handleApproveEvent(event.id, 'rejected')}
                        disabled={busyId === `acc-${event.id}`}
                        className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleApproveEvent(event.id, 'approved')}
                        disabled={busyId === `acc-${event.id}`}
                        className="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50"
                      >
                        Approve
                      </button>
                    </>
                  )}

                  <button
                    onClick={() => handleDeleteClick(event)}
                    disabled={busyId === `del-${event.id}`}
                    className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-400 hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {deleteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="font-display text-lg text-white">Delete Event?</h3>
            <p className="mt-2 text-sm text-slate-400">
              The event <strong className="text-white">&quot;{selectedEvent?.title}&quot;</strong> will be permanently deleted.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setDeleteModalOpen(false)} disabled={busyId !== null} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800">
                Cancel
              </button>
              <button onClick={confirmDelete} disabled={busyId !== null} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500">
                {busyId ? 'Deleting...' : 'Yes, Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
