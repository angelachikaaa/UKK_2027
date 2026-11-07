'use client';

import { useEffect, useMemo, useState } from 'react';
import StatCard from '@/components/StatCard';
import { getDashboardSummary, getAllEventsAdmin, getPayments, approveEventAction, verifyPaymentAction, getPendingOrganizers, verifyOrganizerAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDateTime, formatPrice } from '@/lib/format';

export default function AdminDashboard() {
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);
  const [payments, setPayments] = useState([]);
  const [organizers, setOrganizers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState(null);

  const [search, setSearch] = useState('');
  const [eventFilter, setEventFilter] = useState('all');

  async function loadData(showRefresh = false) {
    const token = getToken();
    if (!token) {
      setError('Session login tidak ditemukan.');
      setLoading(false);
      return;
    }

    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    setError('');

    try {
      const [summaryRes, eventsRes, paymentsRes, organizersRes] = await Promise.all([getDashboardSummary(token), getAllEventsAdmin(token), getPayments(token, { status: 'pending' }), getPendingOrganizers(token)]);

      setSummary(summaryRes.data);
      setEvents(eventsRes.data || []);
      setPayments(paymentsRes.data || []);
      setOrganizers(organizersRes.data || []);
    } catch (err) {
      setError(err?.message || 'Gagal memuat data dashboard.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const pendingEvents = events.filter((event) => event.approval_status === 'pending');
  const approvedEvents = events.filter((event) => event.approval_status === 'approved');
  const rejectedEvents = events.filter((event) => event.approval_status === 'rejected');

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const keyword = search.toLowerCase();
      const matchesSearch = event.title?.toLowerCase().includes(keyword) || event.organizer_name?.toLowerCase().includes(keyword) || event.venue_name?.toLowerCase().includes(keyword);
      const matchesFilter = eventFilter === 'all' || event.approval_status === eventFilter;
      return matchesSearch && matchesFilter;
    });
  }, [events, search, eventFilter]);

  async function handleApproveEvent(id, approval_status) {
    const token = getToken();
    setBusyId(`event-${id}`);
    try {
      await approveEventAction(token, id, approval_status);
      setEvents((prev) => prev.map((event) => (event.id === id ? { ...event, approval_status } : event)));
    } catch (err) {
      alert(err?.message || 'Gagal mengubah status event.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerifyPayment(id, action) {
    const token = getToken();
    setBusyId(`payment-${id}`);
    try {
      await verifyPaymentAction(token, id, action);
      setPayments((prev) => prev.filter((payment) => payment.id !== id));
    } catch (err) {
      alert(err?.message || 'Gagal memproses pembayaran.');
    } finally {
      setBusyId(null);
    }
  }

  async function handleVerifyOrganizer(id, action) {
    const token = getToken();
    setBusyId(`organizer-${id}`);
    try {
      await verifyOrganizerAction(token, id, action);
      setOrganizers((prev) => prev.filter((org) => org.id !== id));
    } catch (err) {
      alert(err?.message || 'Gagal memproses organizer.');
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      {/* HEADER ACTION */}
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Dashboard Admin</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Overview ConcertGo</h1>
        </div>
        <button
          onClick={() => loadData(true)}
          disabled={refreshing}
          className="relative group overflow-hidden rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-2.5 text-sm font-bold text-indigo-300 transition-all hover:bg-indigo-500/20 disabled:opacity-50 flex items-center gap-2"
        >
          <svg className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          {refreshing ? 'Memuat...' : 'Refresh Data'}
        </button>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      {/* STATISTICS */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon="Event" value={loading ? '-' : (summary?.total_events ?? events.length)} label="Total event" />
        <StatCard icon="Tiket" value={loading ? '-' : `${summary?.total_tickets_sold ?? 0}/${summary?.total_quota ?? 0}`} label="Tiket terjual" />
        <StatCard icon="Pendapatan" value={loading ? '-' : formatPrice(summary?.total_revenue ?? 0)} label="Total pendapatan" />
        <StatCard icon="Pesanan" value={loading ? '-' : (summary?.total_orders ?? 0)} label="Total pesanan" />
      </div>

      {/* STATUS OVERVIEW */}
      <section className="mt-12">
        <h2 className="font-display text-xl tracking-wide text-white neon-text-biru mb-4">Status Platform</h2>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div className="rounded-2xl border border-yellow-500/20 bg-yellow-500/5 p-5 backdrop-blur-sm transition hover:shadow-[0_0_20px_rgba(234,179,8,0.15)]">
            <p className="text-xs text-slate-400">Pending Event</p>
            <p className="mt-2 text-3xl font-bold text-yellow-400">{pendingEvents.length}</p>
          </div>
          <div className="rounded-2xl border border-indigo-500/20 bg-indigo-500/5 p-5 backdrop-blur-sm transition hover:shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <p className="text-xs text-slate-400">Event Disetujui</p>
            <p className="mt-2 text-3xl font-bold text-indigo-400">{approvedEvents.length}</p>
          </div>
          <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-5 backdrop-blur-sm transition hover:shadow-[0_0_20px_rgba(239,68,68,0.15)]">
            <p className="text-xs text-slate-400">Event Ditolak</p>
            <p className="mt-2 text-3xl font-bold text-red-400">{rejectedEvents.length}</p>
          </div>
          <div className="rounded-2xl border border-orange-500/20 bg-orange-500/5 p-5 backdrop-blur-sm transition hover:shadow-[0_0_20px_rgba(249,115,22,0.15)]">
            <p className="text-xs text-slate-400">Pembayaran Pending</p>
            <p className="mt-2 text-3xl font-bold text-orange-400">{payments.length}</p>
          </div>
        </div>
      </section>

      {/* SECTION VERIFIKASI ORGANIZER */}
      <section className="mt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Organizer Menunggu Verifikasi</h2>
            <p className="mt-1 text-xs text-slate-400">Setujui organizer agar mereka bisa login dan membuat event.</p>
          </div>
          <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 border border-orange-500/20">{organizers.length} organizer</span>
        </div>

        {loading ? (
          <p className="text-sm text-slate-500">Memuat...</p>
        ) : organizers.length > 0 ? (
          <div className="space-y-3">
            {organizers.map((org) => (
              <div
                key={org.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between transition hover:border-slate-700 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]"
              >
                <div>
                  <h3 className="font-display text-lg tracking-wide text-white">{org.name}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    {org.email} &middot; {org.phone || 'No HP tidak ada'}
                  </p>
                  <p className="mt-1 text-xs text-indigo-400 font-medium">{org.company_name || 'Nama PT Belum Diisi'}</p>
                  <p className="mt-1 text-[10px] text-slate-600">Mendaftar: {formatDateTime(org.created_at)}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <button
                    disabled={busyId === `organizer-${org.id}`}
                    onClick={() => handleVerifyOrganizer(org.id, 'suspended')}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  <button
                    disabled={busyId === `organizer-${org.id}`}
                    onClick={() => handleVerifyOrganizer(org.id, 'active')}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] disabled:opacity-50"
                  >
                    Setujui
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-10 text-center backdrop-blur-sm">
            <p className="text-sm text-slate-500">Tidak ada organizer yang menunggu verifikasi.</p>
          </div>
        )}
      </section>

      {/* EVENT MENUNGGU PERSETUJUAN */}
      <section className="mt-12">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Event Menunggu Persetujuan</h2>
            <p className="mt-1 text-xs text-slate-400">Event yang membutuhkan tindakan admin.</p>
          </div>
          <span className="rounded-full bg-yellow-500/10 px-3 py-1 text-xs font-bold text-yellow-400 border border-yellow-500/20">{pendingEvents.length} event</span>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Memuat...</p>
        ) : pendingEvents.length > 0 ? (
          <div className="space-y-3">
            {pendingEvents.map((event) => (
              <div
                key={event.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between transition hover:border-slate-700 hover:shadow-[0_0_20px_rgba(234,179,8,0.1)]"
              >
                <div>
                  <h3 className="font-display text-lg tracking-wide text-white">{event.title}</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    oleh {event.organizer_name} &middot; {event.venue_name}
                  </p>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button
                    disabled={busyId === `event-${event.id}`}
                    onClick={() => handleApproveEvent(event.id, 'rejected')}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  <button
                    disabled={busyId === `event-${event.id}`}
                    onClick={() => handleApproveEvent(event.id, 'approved')}
                    className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)] disabled:opacity-50"
                  >
                    Setujui
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-10 text-center backdrop-blur-sm">
            <p className="text-sm text-slate-500">Tidak ada event yang menunggu persetujuan.</p>
          </div>
        )}
      </section>

      {/* PEMBAYARAN */}
      <section className="mt-12 mb-10">
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Pembayaran Menunggu Verifikasi</h2>
            <p className="mt-1 text-xs text-slate-400">Periksa bukti pembayaran sebelum melakukan verifikasi.</p>
          </div>
          <span className="rounded-full bg-orange-500/10 px-3 py-1 text-xs font-bold text-orange-400 border border-orange-500/20">{payments.length} pembayaran</span>
        </div>
        {loading ? (
          <p className="text-sm text-slate-500">Memuat...</p>
        ) : payments.length > 0 ? (
          <div className="space-y-3">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between transition hover:border-slate-700 hover:shadow-[0_0_20px_rgba(249,115,22,0.1)]"
              >
                <div>
                  <h3 className="font-display text-lg tracking-wide text-white">{payment.order_code}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {payment.buyer_name} &middot; {payment.event_title} &middot; <span className="font-bold text-indigo-400">{formatPrice(payment.amount)}</span>
                  </p>
                  <p className="mt-1 text-[10px] text-slate-500">Diunggah {formatDateTime(payment.created_at)}</p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {payment.payment_proof_url && (
                    <a
                      href={payment.payment_proof_url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-xs font-bold text-slate-300 transition hover:border-indigo-500/50 hover:text-white"
                    >
                      Lihat Bukti
                    </a>
                  )}
                  <button
                    disabled={busyId === `payment-${payment.id}`}
                    onClick={() => handleVerifyPayment(payment.id, 'reject')}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    Tolak
                  </button>
                  <button
                    disabled={busyId === `payment-${payment.id}`}
                    onClick={() => handleVerifyPayment(payment.id, 'verify')}
                    className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-bold text-white transition hover:bg-emerald-500 hover:shadow-[0_0_15px_rgba(16,185,129,0.5)] disabled:opacity-50"
                  >
                    Verifikasi
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-10 text-center backdrop-blur-sm">
            <p className="text-sm text-slate-500">Tidak ada pembayaran yang menunggu verifikasi.</p>
          </div>
        )}
      </section>
    </>
  );
}
