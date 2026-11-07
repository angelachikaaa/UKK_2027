'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardShell from '@/components/DashboardShell';
import StatCard from '@/components/StatCard';
import { getMyOrders, getMyTickets } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice, statusBadge } from '@/lib/format';

export default function UserDashboard() {
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    Promise.all([getMyOrders(token), getMyTickets(token)])
      .then(([ordersRes, ticketsRes]) => {
        setOrders(ordersRes.data || []);
        setTickets(ticketsRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'waiting_verification');
  const activeTickets = tickets.filter((t) => !t.is_used);

  return (
    <DashboardShell role="user" title="Halo, selamat datang kembali" subtitle="Ringkasan tiket dan pesananmu">
      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      {/* Stats */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon="🎫" value={loading ? '-' : activeTickets.length} label="E-Tiket aktif" />
        <StatCard icon="🧾" value={loading ? '-' : orders.length} label="Total pesanan" />
        <StatCard icon="⏳" value={loading ? '-' : pendingOrders.length} label="Menunggu pembayaran" />
      </div>

      {/* E-Tiket */}
      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl tracking-wide text-white">E-Tiket Saya</h2>
          <span className="text-xs text-slate-500">{tickets.length} tiket</span>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Memuat...</p>
        ) : tickets.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tickets.slice(0, 6).map((ticket) => (
              <div key={ticket.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">{ticket.ticket_category_name}</p>
                    <h3 className="mt-1 font-display text-lg tracking-wide text-white">{ticket.event_title}</h3>
                  </div>
                  <span className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${ticket.is_used ? 'border-slate-600/30 bg-slate-500/10 text-slate-400' : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400'}`}>
                    {ticket.is_used ? 'Terpakai' : 'Aktif'}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{formatDate(ticket.event_date)}</p>
                <div className="relative my-4">
                  <div className="absolute -left-7 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-slate-950" />
                  <div className="absolute -right-7 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-slate-950" />
                  <div className="border-t border-dashed border-slate-700" />
                </div>
                <p className="font-mono text-xs tracking-wider text-slate-400">{ticket.ticket_code}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">Kamu belum punya e-tiket.</p>
            <Link href="/" className="mt-4 inline-block rounded-full bg-indigo-600 px-6 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500">
              Jelajahi Event
            </Link>
          </div>
        )}
      </section>

      {/* Pesanan */}
      <section className="mt-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl tracking-wide text-white">Pesanan Terbaru</h2>
          <span className="text-xs text-slate-500">{orders.length} pesanan</span>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Memuat...</p>
        ) : orders.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/70 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Kode</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70 bg-slate-900/30">
                {orders.slice(0, 8).map((order) => {
                  const badge = statusBadge(order.status);
                  return (
                    <tr key={order.id}>
                      <td className="px-5 py-3 font-mono text-xs text-slate-400">{order.order_code}</td>
                      <td className="px-5 py-3 text-slate-300">{order.event_title}</td>
                      <td className="px-5 py-3 text-slate-300">{formatPrice(order.total_amount)}</td>
                      <td className="px-5 py-3">
                        <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${badge.className}`}>{badge.label}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">Belum ada pesanan.</p>
          </div>
        )}
      </section>
    </DashboardShell>
  );
}
