'use client';

import { useEffect, useState } from 'react';
import OrderDetailModal from '@/components/OrderDetailModal';
import { getMyOrders, cancelOrderAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatDateTime, formatPrice, statusBadge } from '@/lib/format';

const FILTERS = [
  { key: 'all', label: 'Semua', match: () => true },
  { key: 'verifying', label: 'Menunggu Verifikasi', match: (o) => o.status === 'waiting_verification' },
  { key: 'paid', label: 'Lunas', match: (o) => o.status === 'paid' },
  { key: 'failed', label: 'Gagal', match: (o) => ['rejected', 'cancelled', 'expired'].includes(o.status) },
];

function chipClass(active) {
  return `rounded-full border px-4 py-2 text-xs font-medium transition ${
    active ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-indigo-500/40 hover:text-indigo-300'
  }`;
}

export default function UserOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancelId, setCancelId] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  async function loadOrders() {
    const token = getToken();
    if (!token) return;
    try {
      const res = await getMyOrders(token);
      const historyOrders = (res.data || []).filter((o) => o.status !== 'pending');
      setOrders(historyOrders);
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleCancel() {
    if (!cancelId) return;
    setCancelling(true);
    try {
      await cancelOrderAction(getToken(), cancelId);
      setCancelId(null);
      await loadOrders();
    } catch (err) {
      alert(err.message);
    } finally {
      setCancelling(false);
    }
  }

  const activeFilter = FILTERS.find((f) => f.key === filter) || FILTERS[0];
  const visibleOrders = orders.filter(activeFilter.match);

  return (
    <>
      {/* Header Halaman */}
      <div className="mb-10">
        <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Akun Saya</p>
        <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Pesanan Saya</h1>
        <p className="mt-2 text-sm text-slate-400">Pantau status pembayaran dan unggah bukti transfer.</p>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      {/* Filter Chips */}
      <div className="flex flex-wrap gap-2">
        {FILTERS.map((f) => {
          const count = orders.filter(f.match).length;
          return (
            <button key={f.key} onClick={() => setFilter(f.key)} className={chipClass(filter === f.key)}>
              {f.label}
              <span className="ml-2 text-[10px] opacity-60">{count}</span>
            </button>
          );
        })}
      </div>

      {/* List Pesanan */}
      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Memuat...</p>
      ) : visibleOrders.length > 0 ? (
        <div className="mt-6 space-y-3">
          {visibleOrders.map((order) => {
            const badge = statusBadge(order.status);
            const isWaiting = order.status === 'waiting_verification';
            return (
              <div key={order.id} className="flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900/50 p-5 transition hover:border-indigo-500/30 sm:flex-row sm:items-center backdrop-blur-sm">
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-800 border border-slate-700">
                  {order.poster_url ? (
                    <img src={order.poster_url} alt={order.event_title} className="h-full w-full object-cover" />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-slate-600">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-lg tracking-wide text-white">{order.event_title}</h3>
                  <p className="mt-1 font-mono text-xs text-indigo-400">{order.order_code}</p>
                  <p className="mt-1 text-xs text-slate-500">Dipesan {formatDateTime(order.created_at)}</p>
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end sm:gap-3">
                  <div className="sm:text-right">
                    <p className="text-sm font-semibold text-white">{formatPrice(order.total_amount)}</p>
                    <span className={`mt-1 inline-block rounded-full border px-2.5 py-1 text-[10px] font-medium ${badge.className}`}>{badge.label}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {isWaiting && (
                      <button onClick={() => setCancelId(order.id)} className="shrink-0 rounded-full border border-red-500/30 px-4 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10">
                        Batalkan
                      </button>
                    )}
                    <button onClick={() => setSelectedId(order.id)} className="shrink-0 rounded-full border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white">
                      Lihat Detail
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
          <p className="text-sm text-slate-400">{orders.length === 0 ? 'Belum ada riwayat pesanan.' : 'Tidak ada pesanan di kategori ini.'}</p>
        </div>
      )}

      {selectedId && <OrderDetailModal orderId={selectedId} onClose={() => setSelectedId(null)} onUpdated={loadOrders} />}

      {/* Modal Konfirmasi Cancel */}
      {cancelId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-display text-white">Batalkan Pesanan?</h3>
            <p className="mt-2 text-sm text-slate-400">Pesanan ini akan dibatalkan dan kuota tiket akan dikembalikan ke sistem.</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setCancelId(null)} disabled={cancelling} className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                Kembali
              </button>
              <button onClick={handleCancel} disabled={cancelling} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50">
                {cancelling ? 'Memproses...' : 'Ya, Batalkan'}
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
    </>
  );
}
