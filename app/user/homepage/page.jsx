'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import StatCard from '@/components/StatCard';
import EventCard from '@/components/EventCard';
import { getMyOrders, getMyTickets, getEvents, getCategories, getFavorites, addFavorite, removeFavorite } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice, statusBadge } from '@/lib/format';

export default function UserDashboard() {
  const [orders, setOrders] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favoriteBusyId, setFavoriteBusyId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [showAllEvents, setShowAllEvents] = useState(false);

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    Promise.all([getMyOrders(token), getMyTickets(token), getEvents(), getCategories(), getFavorites(token)])
      .then(([ordersRes, ticketsRes, eventsRes, categoriesRes, favoritesRes]) => {
        setOrders(ordersRes.data || []);
        setTickets(ticketsRes.data || []);
        setEvents(eventsRes.data || []);
        setCategories(categoriesRes.data || []);
        setFavoriteIds((favoritesRes.data || []).map((event) => event.id));
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const toggleFavorite = useCallback(
    async (event) => {
      const token = getToken();
      if (!token) {
        setError('Please log in to save favorite events.');
        return;
      }

      setFavoriteBusyId(event.id);
      setError('');
      try {
        if (favoriteIds.includes(event.id)) {
          await removeFavorite(token, event.id);
          setFavoriteIds((ids) => ids.filter((id) => id !== event.id));
        } else {
          await addFavorite(token, event.id);
          setFavoriteIds((ids) => [...ids, event.id]);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setFavoriteBusyId(null);
      }
    },
    [favoriteIds],
  );

  const paidOrders = orders.filter((o) => o.status === 'paid');
  const totalSpent = paidOrders.reduce((sum, o) => sum + (Number(o.total_amount) || 0), 0);
  const activeTickets = tickets.filter((t) => !t.is_used);
  const visibleOrders = orders.filter((o) => o.status !== 'pending');

  const filteredEvents = useMemo(() => {
    return events.filter((event) => {
      const keyword = search.toLowerCase();
      const matchesSearch = event.title?.toLowerCase().includes(keyword) || event.venue_name?.toLowerCase().includes(keyword) || event.artists?.toLowerCase().includes(keyword);
      const matchesCategory = selectedCategory === 'all' || event.category_id?.toString() === selectedCategory;
      return matchesSearch && matchesCategory;
    });
  }, [events, search, selectedCategory]);

  const displayedEvents = showAllEvents ? filteredEvents : filteredEvents.slice(0, 4);

  return (
    <>
      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mb-10">
        <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">My Account</p>
        <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Hello, Welcome!</h1>
        <p className="mt-2 text-sm text-slate-400">Your tickets and orders at a glance, plus the latest events.</p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard value={loading ? '-' : activeTickets.length} label="Active e-tickets" />
        <StatCard value={loading ? '-' : paidOrders.length} label="Total orders" />
        <StatCard value={loading ? '-' : favoriteIds.length} label="Favorite events" />
        <StatCard value={loading ? '-' : formatPrice(totalSpent)} label="Total spending" />
      </div>

      <section className="mt-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="neon-text-biru font-display text-xl tracking-wide text-white">Browse Events</h2>
            <p className="mt-1 text-xs text-slate-500">Find concerts and festivals you want to attend.</p>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex w-full items-center gap-2 rounded-full border border-slate-700 bg-slate-900/50 px-4 py-2.5 backdrop-blur-sm transition focus-within:border-indigo-500 focus-within:ring-1 focus-within:ring-indigo-500 sm:w-72">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-indigo-500">
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-4-4" />
            </svg>
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search concert titles or artists..." className="w-full bg-transparent text-sm text-white outline-none placeholder:text-slate-500" />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2 sm:pb-0">
            <button
              onClick={() => setSelectedCategory('all')}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                selectedCategory === 'all' ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id.toString())}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium transition ${
                  selectedCategory === cat.id.toString() ? 'bg-indigo-600 text-white shadow-[0_0_10px_rgba(99,102,241,0.4)]' : 'border border-slate-800 bg-slate-900/50 text-slate-400 hover:text-white'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading events...</p>
        ) : filteredEvents.length > 0 ? (
          <div className="mt-6">
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {displayedEvents.map((event) => (
                <EventCard key={event.id} event={event} from="beranda" isFavorite={favoriteIds.includes(event.id)} favoriteBusy={favoriteBusyId === event.id} onToggleFavorite={toggleFavorite} />
              ))}
            </div>

            {filteredEvents.length > 4 && (
              <div className="mt-8 text-center">
                <button
                  onClick={() => setShowAllEvents(!showAllEvents)}
                  className="rounded-full border border-slate-700 bg-slate-900/50 px-6 py-2.5 text-sm font-medium text-slate-300 backdrop-blur-sm transition hover:border-indigo-500/50 hover:text-white"
                >
                  {showAllEvents ? 'Show Less' : `View All Events (${filteredEvents.length})`}
                </button>
              </div>
            )}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-12 text-center">
            <p className="text-sm text-slate-500">No events match your search.</p>
          </div>
        )}
      </section>

      <section className="mt-12">
        <div className="flex items-end justify-between">
          <h2 className="neon-text-biru font-display text-xl tracking-wide text-white">My E-Tickets</h2>
          <span className="text-xs text-slate-500">{activeTickets.length} tickets</span>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading...</p>
        ) : activeTickets.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeTickets.slice(0, 3).map((ticket) => (
              <div key={ticket.id} className="rounded-2xl border border-slate-800 bg-slate-900/60 p-5 backdrop-blur-sm transition hover:border-indigo-500/30">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-indigo-400">{ticket.ticket_category_name}</p>
                    <h3 className="mt-1 font-display text-lg tracking-wide text-white">{ticket.event_title}</h3>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-1 text-[10px] font-medium ${
                      ticket.is_used ? 'border-slate-600/30 bg-slate-500/10 text-slate-400' : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]'
                    }`}
                  >
                    {ticket.is_used ? 'Used' : 'Active'}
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
            <p className="text-sm text-slate-500">You don&apos;t have any e-tickets yet.</p>
          </div>
        )}
      </section>

      <section className="mb-10 mt-12">
        <div className="flex items-end justify-between">
          <h2 className="neon-text-biru font-display text-xl tracking-wide text-white">Recent Orders</h2>
          <span className="text-xs text-slate-500">{visibleOrders.length} orders</span>
        </div>

        {loading ? (
          <p className="mt-6 text-sm text-slate-500">Loading...</p>
        ) : visibleOrders.length > 0 ? (
          <div className="mt-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Event</th>
                  <th className="px-5 py-3 font-medium">Total</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {visibleOrders.slice(0, 5).map((order) => {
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
            <p className="text-sm text-slate-500">No paid orders yet.</p>
          </div>
        )}
      </section>

      <style
        dangerouslySetInnerHTML={{
          __html: `.neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }`,
        }}
      />
    </>
  );
}
