'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';

function dateParts(dateStr) {
  if (!dateStr) return { day: '--', month: '---' };
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) return { day: '--', month: '---' };
  return {
    day: date.toLocaleDateString('en-US', { day: '2-digit' }),
    month: date.toLocaleDateString('en-US', { month: 'short' }).toUpperCase(),
  };
}

function formatPrice(price) {
  if (price === undefined || price === null) return null;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

function artistText(artists) {
  if (!artists) return '';
  if (Array.isArray(artists)) {
    return artists
      .map((artist) => (typeof artist === 'string' ? artist : artist?.name))
      .filter(Boolean)
      .join(' ');
  }
  return String(artists);
}

export default function LandingEvents({ events, categories }) {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');

  const filteredEvents = useMemo(() => {
    const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const activeName = categories.find((category) => String(category.id) === activeCategory)?.name;

    return events.filter((event) => {
      const haystack = [event.title, artistText(event.artists), event.venue_name, event.city, event.category_name, event.organizer_name]
        .map((value) => String(value || '').toLowerCase())
        .join(' ');
      const matchesSearch = tokens.every((token) => haystack.includes(token));
      const matchesCategory = activeCategory === 'all' || String(event.category_id) === activeCategory || (activeName && event.category_name === activeName);
      return matchesSearch && matchesCategory;
    });
  }, [events, categories, query, activeCategory]);

  return (
    <section id="events" className="mx-auto max-w-[1400px] scroll-mt-20 px-6 py-20">
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">
            <span className="text-indigo-400">01</span>
            <span className="h-px w-8 bg-slate-800" />
            <span>Schedule</span>
          </div>
          <h2 className="mt-5 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">What&apos;s on?</h2>
          <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">Upcoming events with tickets still available.</p>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
          {filteredEvents.length} / {events.length} events
        </span>
      </div>

      <div className="mt-10 flex flex-col gap-4 border-t border-slate-800 pt-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition ${
              activeCategory === 'all' ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-800 text-slate-400 hover:border-indigo-500/50 hover:text-white'
            }`}
          >
            All
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => setActiveCategory(String(category.id))}
              className={`border px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition ${
                activeCategory === String(category.id) ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-800 text-slate-400 hover:border-indigo-500/50 hover:text-white'
              }`}
            >
              {category.name}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 border border-slate-800 bg-slate-900/60 px-4 py-3 transition focus-within:border-indigo-500/70 lg:w-80">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="shrink-0 text-slate-400">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search concerts, artists, or cities..."
            aria-label="Search events"
            className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-slate-500"
          />
          {query && (
            <button type="button" onClick={() => setQuery('')} className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400 transition hover:text-indigo-300">
              Clear
            </button>
          )}
        </div>
      </div>

      {filteredEvents.length > 0 ? (
        <div className="mt-8">
          {filteredEvents.map((event) => {
            const { day, month } = dateParts(event.event_date);
            const price = formatPrice(event.min_price);

            return (
              <Link
                key={event.id}
                href={`/user/events/${event.id}?from=beranda`}
                className="group grid grid-cols-[64px_1fr_auto] items-center gap-4 border-b border-slate-800 px-2 py-5 transition hover:bg-indigo-600 sm:grid-cols-[76px_64px_1fr_auto] sm:gap-6 sm:px-4"
              >
                <div className="border-r border-slate-800 pr-4 transition group-hover:border-white/25">
                  <div className="font-display text-3xl leading-none text-white">{day}</div>
                  <div className="mt-1 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 transition group-hover:text-indigo-100">{month}</div>
                </div>

                <div className="hidden h-20 w-16 overflow-hidden bg-slate-900 sm:block">
                  {event.poster_url ? (
                    <img src={event.poster_url} alt={event.title} className="h-full w-full object-cover grayscale transition duration-500 group-hover:grayscale-0" />
                  ) : (
                    <div className="flex h-full items-center justify-center px-1 text-center font-mono text-[8px] uppercase tracking-[0.2em] text-slate-500">No poster</div>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.2em] text-indigo-300 transition group-hover:text-indigo-100">
                    <span>{event.category_name || 'Event'}</span>
                    <span className="h-px w-4 bg-current opacity-40" />
                    <span className="truncate">{event.city || event.venue_name || 'Location TBA'}</span>
                  </div>
                  <h3 className="mt-1.5 line-clamp-2 font-display text-xl uppercase leading-[1.05] tracking-wide text-white sm:text-2xl">{event.title}</h3>
                  <p className="mt-1.5 truncate text-xs text-slate-400 transition group-hover:text-indigo-100/80">
                    {artistText(event.artists) ? `${artistText(event.artists)} · ` : ''}
                    {event.venue_name}
                    {event.city ? `, ${event.city}` : ''}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="hidden text-right sm:block">
                    <div className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400 transition group-hover:text-indigo-100">From</div>
                    <div className="mt-1 font-mono text-sm font-semibold text-white">{price || '—'}</div>
                  </div>
                  <span className="flex h-9 w-9 items-center justify-center border border-slate-800 text-white transition group-hover:border-white group-hover:bg-white group-hover:text-indigo-600" aria-hidden>
                    &rarr;
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-8 border border-dashed border-slate-800 px-6 py-16 text-center">
          <p className="font-display text-2xl uppercase tracking-wide text-white">No matches</p>
          <p className="mx-auto mt-2 max-w-sm text-sm text-slate-400">Try another keyword, or reset the filters to see all events.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              setActiveCategory('all');
            }}
            className="mt-6 border border-indigo-500 px-5 py-2.5 font-mono text-[10px] uppercase tracking-[0.2em] text-indigo-300 transition hover:bg-indigo-600 hover:text-white"
          >
            Reset filters
          </button>
        </div>
      )}
    </section>
  );
}