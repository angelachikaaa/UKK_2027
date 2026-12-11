'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import EventCard from '@/components/EventCard';
import { getFavorites, removeFavorite } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function UserFavoritesPage() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [busyId, setBusyId] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const token = getToken();

    if (!token) {
      Promise.resolve().then(() => {
        if (!cancelled) setLoading(false);
      });
      return () => {
        cancelled = true;
      };
    }

    getFavorites(token)
      .then((res) => {
        if (!cancelled) {
          setFavorites(res.data || []);
          setError('');
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRemove(event) {
    const token = getToken();
    if (!token) return;

    setBusyId(event.id);
    setNotice('');
    try {
      await removeFavorite(token, event.id);
      setFavorites((items) => items.filter((item) => item.id !== event.id));
      setNotice(`"${event.title}" removed from favorites.`);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <>
      <div className="mb-10">
        <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">My Account</p>
        <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">My Favorites</h1>
        <p className="mt-2 text-sm text-slate-400">Events you saved to keep an eye on.</p>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}
      {notice && <div className="mb-6 rounded-2xl border border-emerald-500/20 bg-emerald-500/10 px-5 py-4 text-sm text-emerald-400">{notice}</div>}

      <div className="flex items-end justify-between">
        <h2 className="neon-text-biru font-display text-xl tracking-wide text-white">Saved Events</h2>
        {!loading && <span className="text-xs text-slate-500">{favorites.length} events</span>}
      </div>

      {loading ? (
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
      ) : favorites.length > 0 ? (
        <div className="mt-4 grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((event) => (
            <EventCard
              key={event.id}
              event={event}
              from="favorit"
              isFavorite
              favoriteBusy={busyId === event.id}
              onToggleFavorite={handleRemove}
            />
          ))}
        </div>
      ) : (
        <div className="mt-4 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-slate-700 bg-slate-900 text-slate-500">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
            </svg>
          </div>
          <p className="mt-4 text-sm text-slate-400">No favorite events yet.</p>
          <p className="mt-1 text-xs text-slate-600">Tap the heart on any event to save it here.</p>
          <Link
            href="/user/events"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-500"
          >
            Browse Events
          </Link>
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
