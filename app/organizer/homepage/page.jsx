'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation'; // IMPORT ROUTER BUAT LOGOUT
import StatCard from '@/components/StatCard';
import { getDashboardSummary, getMyEvents, deleteEventAction, updateSalesStatus } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice, statusBadge } from '@/lib/format';

export default function OrganizerDashboard() {
  const router = useRouter(); // INISIALISASI ROUTER
  const [summary, setSummary] = useState(null);
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [busyId, setBusyId] = useState(null);
  const [busySales, setBusySales] = useState(null);

  // STATE UNTUK MODAL KONFIRMASI
  const [modalOpen, setModalOpen] = useState(false);
  const [modalConfig, setModalConfig] = useState({
    title: '',
    message: '',
    action: null,
    actionType: 'primary',
  });

  async function loadData() {
    const token = getToken();
    if (!token) return;

    try {
      const [summaryRes, eventsRes] = await Promise.all([getDashboardSummary(token), getMyEvents(token)]);
      setSummary(summaryRes.data);
      setEvents(eventsRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  // FUNGSI LOGOUT
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  }

  // Fungsi buka modal
  function openConfirmModal(title, message, onConfirm, type = 'primary') {
    setModalConfig({ title, message, action: onConfirm, actionType: type });
    setModalOpen(true);
  }

  // Fungsi eksekusi tombol modal
  async function handleModalConfirm() {
    if (modalConfig.action) {
      await modalConfig.action();
    }
    setModalOpen(false);
  }

  // --- FUNGSI HAPUS ---
  function handleDeleteEvent(id) {
    openConfirmModal(
      'Hapus Event?',
      'Data tiket dan transaksi terkait event ini akan hilang secara permanen. Lanjutkan?',
      async () => {
        const token = getToken();
        setBusyId(id);
        try {
          await deleteEventAction(token, id);
          setEvents((prev) => prev.filter((event) => event.id !== id));
          const summaryRes = await getDashboardSummary(token);
          setSummary(summaryRes.data);
        } catch (err) {
          alert(err?.message || 'Gagal menghapus event.');
        } finally {
          setBusyId(null);
        }
      },
      'danger',
    );
  }

  // --- FUNGSI BUKA/TUTUP PENJUALAN ---
  function handleToggleSales(eventId, currentStatus) {
    const newStatus = currentStatus === 'open' ? 'closed' : 'open';
    const title = newStatus === 'open' ? 'Buka Penjualan?' : 'Tutup Penjualan?';
    const msg = newStatus === 'open' ? 'Tiket untuk event ini akan bisa dibeli oleh user.' : 'User tidak akan bisa membeli tiket untuk event ini lagi.';

    openConfirmModal(
      title,
      msg,
      async () => {
        const token = getToken();
        setBusySales(eventId);
        try {
          await updateSalesStatus(token, eventId, newStatus);
          setEvents((prev) => prev.map((ev) => (ev.id === eventId ? { ...ev, sales_status: newStatus } : ev)));
        } catch (err) {
          alert(err?.message || 'Gagal mengubah status penjualan.');
        } finally {
          setBusySales(null);
        }
      },
      newStatus === 'open' ? 'primary' : 'warning',
    );
  }

  // ==========================================
  // RETURN MAIN CONTENT (TANPA DashboardShell)
  // ==========================================
  return (
    <main className="relative min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30 overflow-x-hidden">
      {/* BACKGROUND NEON GLOBAL */}
      <div className="pointer-events-none fixed inset-0 z-0 flex justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute -top-40 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-6 pb-20 pt-10">
        {/* HEADER HALAMAN DENGAN TOMBOL LOGOUT */}
        <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Organizer Panel</p>
            <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Ringkasan Event Kamu</h1>
            <p className="mt-2 text-sm text-slate-400">Pantau performa penjualan tiket dari semua event yang kamu kelola.</p>
          </div>

          <button onClick={handleLogout} className="shrink-0 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-2.5 text-sm font-bold text-red-400 transition hover:bg-red-500/20">
            Logout
          </button>
        </div>

        {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

        {/* STATISTIK */}
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <StatCard value={loading ? '-' : (summary?.total_events ?? 0)} label="Total event" />
          <StatCard value={loading ? '-' : `${summary?.total_tickets_sold ?? 0}/${summary?.total_quota ?? 0}`} label="Tiket terjual" />
          <StatCard value={loading ? '-' : formatPrice(summary?.total_revenue)} label="Total pendapatan" />
          <StatCard value={loading ? '-' : (summary?.pending_verification ?? 0)} label="Menunggu verifikasi" />
        </div>

        {/* LIST EVENT */}
        <section className="mt-12">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Event Saya</h2>
              <span className="text-xs text-slate-400 mt-1 block">{events.length} event</span>
            </div>
            <Link href="/organizer/events/create" className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              + Buat Event Baru
            </Link>
          </div>

          {loading ? (
            <p className="mt-6 text-sm text-slate-500">Memuat...</p>
          ) : events.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {events.map((event) => {
                const salesBadge = statusBadge(event.sales_status);
                const approvalBadge = statusBadge(event.approval_status);
                return (
                  <div key={event.id} className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm transition hover:border-slate-700 hover:shadow-[0_0_20px_rgba(99,102,241,0.1)]">
                    <div>
                      <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${salesBadge.className}`}>Penjualan: {salesBadge.label}</span>
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${approvalBadge.className}`}>{approvalBadge.label}</span>
                      </div>
                      <h3 className="font-display text-lg tracking-wide text-white">{event.title}</h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {event.venue_name} &middot; {formatDate(event.event_date)}
                      </p>
                    </div>

                    <div className="mt-5 border-t border-slate-800 pt-4 space-y-2">
                      <button
                        onClick={() => handleToggleSales(event.id, event.sales_status)}
                        disabled={busySales === event.id || event.approval_status !== 'approved'}
                        className={`w-full rounded-lg py-2 text-xs font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed ${
                          event.sales_status === 'open' ? 'bg-orange-500/10 text-orange-400 hover:bg-orange-500/20' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'
                        }`}
                      >
                        {busySales === event.id ? 'Memproses...' : event.approval_status !== 'approved' ? 'Tunggu ACC Admin' : event.sales_status === 'open' ? 'Tutup Penjualan' : 'Buka Penjualan'}
                      </button>

                      <div className="flex justify-between items-center gap-2">
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={busyId === event.id}
                          className="w-1/2 rounded-lg bg-red-500/10 px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                        >
                          {busyId === event.id ? 'Menghapus...' : 'Hapus'}
                        </button>
                        <Link href={`/organizer/events/edit/${event.id}`} className="w-1/2 text-center rounded-lg bg-slate-800 px-3 py-2 text-xs font-medium text-white transition hover:bg-slate-700">
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
              <p className="text-sm text-slate-500">Kamu belum punya event. Buat event pertamamu untuk mulai jualan tiket.</p>
            </div>
          )}
        </section>
      </div>

      {/* =========================================================
          MODAL KONFIRMASI UI
      ========================================================= */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-display text-white">{modalConfig.title}</h3>
            <p className="mt-2 text-sm text-slate-400">{modalConfig.message}</p>

            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setModalOpen(false)} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white">
                Batal
              </button>
              <button
                onClick={handleModalConfirm}
                className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition ${
                  modalConfig.actionType === 'danger' ? 'bg-red-600 hover:bg-red-500' : modalConfig.actionType === 'warning' ? 'bg-orange-600 hover:bg-orange-500' : 'bg-indigo-600 hover:bg-indigo-500'
                }`}
              >
                Ya, Lanjutkan
              </button>
            </div>
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }
      `,
        }}
      />
    </main>
  );
}
