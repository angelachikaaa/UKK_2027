'use client';

import { useCallback, useEffect, useState } from 'react';
import EventCard from '@/components/EventCard';
import { getEvents, getCategories, getFavorites, addFavorite, removeFavorite } from '@/lib/api';
import { getToken } from '@/lib/auth';

function chipClass(active) {
  return `rounded-full border px-4 py-2 text-xs font-medium transition ${
    active ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-indigo-500/40 hover:text-indigo-300'
  }`;
}

export default function UserEventsPage() {
  const [events, setEvents] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [favoriteBusyId, setFavoriteBusyId] = useState(null);

  useEffect(() => {
    getCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    getFavorites(token)
      .then((res) => setFavoriteIds((res.data || []).map((event) => event.id)))
      .catch(() => {});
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

  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(() => {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (categoryId) params.category_id = categoryId;
      if (onlyOpen) params.sales_status = 'open';

      getEvents(params)
        .then((res) => {
          setEvents(res.data || []);
          setError('');
        })
        .catch((err) => setError(err.message))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timer);
  }, [search, categoryId, onlyOpen]);

  return (
    <>
      <div className="mb-10">
        <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">My Account</p>
        <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Browse Events</h1>
        <p className="mt-2 text-sm text-slate-400">Find concerts and festivals you want to attend.</p>
      </div>

      <div className="flex max-w-xl items-center rounded-2xl border border-indigo-500/30 bg-slate-900/50 p-2 backdrop-blur-md shadow-[0_0_15px_rgba(99,102,241,0.1)]">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search concert titles or artist names..."
          className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-slate-500"
        />
        {search && (
          <button onClick={() => setSearch('')} className="px-3 text-xs text-indigo-400 transition hover:text-white">
            Clear
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button onClick={() => setCategoryId('')} className={chipClass(categoryId === '')}>
          All
        </button>
        {categories.map((cat) => (
          <button key={cat.id} onClick={() => setCategoryId(String(cat.id))} className={chipClass(categoryId === String(cat.id))}>
            {cat.name}
          </button>
        ))}
        <span className="mx-1 hidden h-5 w-px bg-slate-800 sm:block" />
        <button onClick={() => setOnlyOpen(!onlyOpen)} className={chipClass(onlyOpen)}>
          Sales open
        </button>
      </div>

      {error && <div className="mt-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mt-8 flex items-end justify-between">
        <h2 className="font-display text-xl tracking-wide text-white neon-text-biru">Search Results</h2>
        {!loading && <span className="text-xs text-slate-500">{events.length} events found</span>}
      </div>

      {loading && events.length === 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
              <div className="h-44 bg-slate-800/50" />
              <div className="space-y-3 p-5">
                <div className="h-4 w-3/4 rounded bg-slate-800/50" />
                <div className="h-3 w-1/2 rounded bg-slate-800/40" />
              </div>
            </div>
          ))}
        </div>
      ) : events.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event.id} event={event} from="jelajahi" isFavorite={favoriteIds.includes(event.id)} favoriteBusy={favoriteBusyId === event.id} onToggleFavorite={toggleFavorite} />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
          <p className="text-sm text-slate-400">No events match your filters.</p>
          <p className="mt-1 text-xs text-slate-600">Try a different keyword or choose another category.</p>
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
