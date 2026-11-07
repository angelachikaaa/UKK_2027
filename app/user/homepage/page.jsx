'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import StatCard from '@/components/StatCard';
import { getMyOrders, getMyTickets, getEvents, getCategories } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice, statusBadge } from '@/lib/format';

export default function UserDashboard() {
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAllEvents, setShowAllEvents] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    Promise.all([getMyOrders(token), getMyTickets(token), getEvents(), getCategories()])
      .then(([ordersRes, ticketsRes, eventsRes, categoriesRes]) => {
        setOrders(ordersRes.data || []);
        setTickets(ticketsRes.data || []);
        setEvents(eventsRes.data || []);
        setCategories(categoriesRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const pendingOrders = orders.filter((o) => o.status === 'pending' || o.status === 'waiting_verification');
  const activeTickets = tickets.filter((t) => !t.is_used);

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const keyword = search.toLowerCase();
      const matchesSearch = event.title?.toLowerCase().includes(keyword) || event.venue_name?.toLowerCase().includes(keyword);
      const matchesCategory = selectedCategory === 'all' || event.category_id?.toString() === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [events, search, selectedCategory]);

  const displayedEvents = showAllEvents ? filteredEvents : filteredEvents.slice(0, 4);

  return (
    <>
      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mb-10">
        <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Akun Saya</p>
        <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Halo, Selamat Datang!</h1>
        <p className="mt-2 text-sm text-slate-400">Ringkasan tiket, pesanan, dan jelajahi event terbaru.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard icon="🎫" value={loading ? '-' : activeTickets.length} label="E-Tiket aktif" />
        <StatCard icon="🧾" value={loading ? '-' : orders.length} label="Total pesanan" />
        <StatCard icon="⏳" value={loading ? '-' : pendingOrders.length} label="Menunggu pembayaran" />
      </div>

      {/* ... SECTION JELAJAHI EVENT ... */}
      <section className="mt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Jelajahi Event</h2>
            <p className="mt-1 text-xs text-slate-500">Temukan konser dan festival yang ingin kamu datangi.</p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:w-72">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-500">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-4-4" />
              </svg>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari judul konser..."
              className="w-full rounded-full border border-slate-700 bg-slate-900/50 px-10 py-2.5 text-sm text-white outline-none placeholder:text-slate-500 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition backdrop-blur-sm"
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${selectedCategory === 'all' ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-slate-900/50 text-slate-400 hover:text-white border border-slate-800'}`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id.toString())}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${selectedCategory === cat.id.toString() ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'bg-slate-900/50 text-slate-400 hover:text-white border border-slate-800'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Memuat event...</p>
        ) : filteredEvents.length > 0 ? (
          <div className="mt-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {displayedEvents.map((event) => (
                <Link
                  key={event.id}
                  href={`/user/events/${event.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 transition hover:border-indigo-500/50 hover:bg-slate-900/80 hover:shadow-[0_0_20px_rgba(99,102,241,0.15)] backdrop-blur-sm"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-800">
                    {event.poster_url ? (
                      <img src={event.poster_url} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-slate-500">Tanpa Poster</div>
                    )}
                    <div className="absolute top-3 left-3 rounded-full bg-slate-950/70 px-3 py-1 text-[10px] font-medium text-white backdrop-blur-sm border border-slate-700/50">{event.category_name}</div>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="font-display text-lg tracking-wide text-white line-clamp-2">{event.title}</h3>
                    <p className="mt-2 text-xs text-slate-400 line-clamp-1">
                      {event.venue_name}, {event.city}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{formatDate(event.event_date)}</p>
                    <div className="mt-auto pt-4 flex items-center justify-between">
                      <span className="text-sm font-medium text-indigo-400">Beli Tiket</span>
                      <span className="text-slate-500 transition group-hover:translate-x-1 group-hover:text-indigo-400">→</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {filteredEvents.length > 4 && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setShowAllEvents(!showAllEvents)}
                  className="rounded-full border border-slate-700 bg-slate-900/50 px-6 py-2.5 text-sm font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white backdrop-blur-sm"
                >
                  {showAllEvents ? 'Tampilkan Lebih Sedikit' : `Lihat Semua Event (${filteredEvents.length})`}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">Tidak ada event yang sesuai dengan pencarianmu.</p>
          </div>
        )}
      </section>

      {/* ... SECTION E-TIKET ... */}
      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">E-Tiket Saya</h2>
          <span className="text-xs text-slate-500">{activeTickets.length} tiket</span>
        </div>
        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Memuat...</p>
        ) : activeTickets.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeTickets.slice(0, 3).map((ticket) => (
              <div key={ticket.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm hover:border-indigo-500/30 transition">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">{ticket.ticket_category_name}</p>
                    <h3 className="mt-1 font-display text-lg tracking-wide text-white">{ticket.event_title}</h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${ticket.is_used ? 'border-slate-600/30 bg-slate-500/10 text-slate-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]'}`}
                  >
                    {ticket.is_used ? 'Terpakai' : 'Aktif'}
                  </span>
                </div>
                <p className="mt-3 text-xs text-slate-500">{formatDate(ticket.event_date)}</p>
                <div className="relative my-4">
                  <div className="absolute -left-7 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-slate-950" />
                  <div className="absolute -right-7 top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-slate-950" />
                  <div className="border-t border-dashed border-slate-700" />
                </div>
                <p className="font-mono text-xs tracking-wider text-indigo-300">{ticket.ticket_code}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">Kamu belum punya e-tiket.</p>
          </div>
        )}
      </section>

      {/* ... SECTION PESANAN ... */}
      <section className="mt-12 mb-10">
        <div className="flex items-end justify-between">
          <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Pesanan Terbaru</h2>
          <span className="text-xs text-slate-500">{orders.length} pesanan</span>
        </div>
        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Memuat...</p>
        ) : orders.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Kode</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {orders.slice(0, 5).map((order) => {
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
