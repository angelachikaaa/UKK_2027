'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatPrice(price) {
  if (price === undefined || price === null) return null;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function FeaturedHero({ events }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  useEffect(() => {
    if (!events || events.length <= 1) return;

    const interval = setInterval(() => {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentIndex((prevIndex) => (prevIndex + 1) % events.length);
        setIsTransitioning(false);
      }, 500);
    }, 5000);

    return () => clearInterval(interval);
  }, [events.length]);

  if (!events || events.length === 0) {
    return (
      <div className="relative">
        <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 border border-indigo-500/40" />
        <div className="relative flex aspect-[5/6] flex-col justify-between border border-slate-800 bg-slate-900 p-7">
          <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">Poster not available</span>
          <span className="font-display text-6xl uppercase leading-[0.85] text-white/15">Schedule coming soon</span>
        </div>
      </div>
    );
  }

  const event = events[currentIndex];

  return (
    <div className="relative">
      {/* Offset frame */}
      <div aria-hidden className="absolute inset-0 translate-x-3 translate-y-3 border border-indigo-500/40" />

      <div className="relative border border-slate-800 bg-slate-900">
        <div className="relative aspect-[5/6] overflow-hidden bg-slate-900">
          {event.poster_url ? (
            <img
              src={event.poster_url}
              alt={event.title}
              className={`h-full w-full object-cover transition-all duration-700 ease-out ${isTransitioning ? 'scale-105 opacity-0' : 'scale-100 opacity-100'}`}
            />
          ) : (
            <div className="flex h-full flex-col justify-between bg-[radial-gradient(circle_at_30%_15%,#1e1b4b,#020617)] p-7">
              <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">Poster not available</span>
              <span className="font-display text-6xl uppercase leading-[0.85] text-white/15">{event.category_name || 'Live'}</span>
            </div>
          )}

          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/25 to-transparent" />

          {/* Label */}
          <div className="absolute left-4 top-4 flex items-center gap-2 border border-white/15 bg-slate-950/80 px-3 py-1.5 backdrop-blur">
            <span className="h-1.5 w-1.5 animate-pulse bg-indigo-400" />
            <span className="font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-white">Trending now</span>
          </div>

          {/* Counter */}
          <div className="absolute right-4 top-4 font-mono text-[10px] tracking-[0.2em] text-white/70">
            {String(currentIndex + 1).padStart(2, '0')} / {String(events.length).padStart(2, '0')}
          </div>

          {/* Poster info */}
          <div className={`absolute inset-x-0 bottom-0 p-6 transition-all duration-500 sm:p-7 ${isTransitioning ? 'translate-y-3 opacity-0' : 'translate-y-0 opacity-100'}`}>
            <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-indigo-300">{event.category_name || 'Music concert'}</p>
            <h2 className="mt-3 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">{event.title}</h2>
            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-[10px] uppercase tracking-[0.15em] text-white/70">
              <span>{event.city || event.venue_name || 'Location TBA'}</span>
              <span className="h-1 w-1 bg-indigo-400" />
              <span>{formatDate(event.event_date)}</span>
            </div>
          </div>
        </div>

        {/* Ticket stub */}
        <div className="relative border-t border-dashed border-slate-700 p-4">
          <div aria-hidden className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-slate-950" />
          <div aria-hidden className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-slate-950" />

          <div className="flex items-center justify-between gap-4">
            <div>
              <div className="font-mono text-[9px] uppercase tracking-[0.25em] text-slate-400">Starting from</div>
              <div className="mt-1 font-mono text-base font-semibold text-white">{formatPrice(event.min_price) || 'Check on event page'}</div>
            </div>
            <Link
              href={`/user/events/${event.id}?from=beranda`}
              className="shrink-0 bg-indigo-600 px-5 py-3 font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-indigo-500"
            >
              Buy tickets &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Stamp */}
      <div className="absolute -bottom-4 -right-3 -rotate-6 border border-slate-950 bg-indigo-600 px-3 py-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.25em] text-white">Official e-ticket</div>
    </div>
  );
}
