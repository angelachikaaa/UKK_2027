'use client';

import { useEffect, useState } from 'react';
import { getPendingOrganizers, verifyOrganizerAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDateTime } from '@/lib/format';

export default function AdminOrganizersPage() {
  const [organizers, setOrganizers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState(null);

  async function loadData() {
    try {
      const token = getToken();
      const res = await getPendingOrganizers(token);
      setOrganizers(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleVerify(id, action) {
    const token = getToken();
    setBusyId(id);
    setMessage(null);
    try {
      await verifyOrganizerAction(token, id, action);
      setOrganizers((prev) => prev.filter((org) => org.id !== id));
      setMessage({
        type: 'success',
        text: action === 'active' ? 'Organizer approved.' : 'Organizer rejected.',
      });
    } catch (err) {
      setMessage({ type: 'error', text: err?.message || 'Failed to process the organizer.' });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="mb-10">
        <p className="text-sm font-medium uppercase tracking-widest text-indigo-400 neon-text-biru">Admin Panel</p>
        <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Manage Organizers</h1>
        <p className="mt-2 text-sm text-slate-400">Approve new organizer registrations so they can start creating events.</p>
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
        <p className="text-sm text-slate-500">Loading organizer data...</p>
      ) : organizers.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
          <p className="text-sm text-slate-500">No organizers are awaiting verification.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {organizers.map((org) => {
            const busy = busyId === org.id;
            return (
              <div key={org.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm sm:flex sm:flex-col sm:justify-between">
                <div className="flex items-start gap-4 mb-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 font-display text-xl text-indigo-300">{org.name?.charAt(0)?.toUpperCase() || '?'}</div>
                  <div>
                    <h3 className="font-display text-lg tracking-wide text-white">{org.name}</h3>
                    <p className="text-xs text-slate-500">
                      {org.email} &middot; {org.phone || 'No phone number'}
                    </p>
                    <p className="mt-2 text-sm font-medium text-indigo-400">{org.company_name || 'Company name not provided'}</p>
                    <p className="mt-1 text-[10px] text-slate-600">Registered: {formatDateTime(org.created_at)}</p>
                  </div>
                </div>

                <div className="flex gap-2 w-full mt-auto">
                  <button onClick={() => handleVerify(org.id, 'suspended')} disabled={busy} className="w-1/2 rounded-xl border border-red-500/30 bg-red-500/10 py-2.5 text-xs font-bold text-red-400 hover:bg-red-500/20 disabled:opacity-50">
                    Reject
                  </button>
                  <button onClick={() => handleVerify(org.id, 'active')} disabled={busy} className="w-1/2 rounded-xl bg-indigo-600 py-2.5 text-xs font-bold text-white hover:bg-indigo-500 disabled:opacity-50">
                    {busy ? 'Processing...' : 'Approve'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
