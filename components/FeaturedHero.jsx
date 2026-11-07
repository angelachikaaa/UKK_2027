'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function FeaturedHero({ events }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Rotasi event tiap 5 detik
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
      <div className="relative w-full overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900 shadow-2xl">
        <div className="flex aspect-[805/617] items-center justify-center bg-slate-800 text-slate-500">Poster belum tersedia</div>
      </div>
    );
  }

  const event = events[currentIndex];

  return (
    <div className="relative w-full group">
      {/* EFEK NEON DI BELAKANG KOTAK (BIRU TUA, BIRU MUDA, PUTIH) */}
      <div className="absolute -inset-1 rounded-[2.2rem] bg-gradient-to-r from-blue-900 via-blue-400 to-white opacity-40 blur-xl animate-pulse group-hover:opacity-80 transition duration-1000 group-hover:duration-200" />

      {/* KOTAK UTAMA */}
      <div className="relative overflow-hidden rounded-[2rem] border border-blue-500/40 bg-slate-900 shadow-2xl">
        <div className="relative aspect-[805/617] overflow-hidden bg-slate-800">
          {/* GAMBAR DENGAN ANIMASI */}
          <img src={event.poster_url || '/placeholder.jpg'} alt={event.title} className={`h-full w-full object-cover transition-opacity duration-700 ease-in-out ${isTransitioning ? 'opacity-0 scale-105' : 'opacity-100 scale-100'}`} />

          {/* EFEK GLARE/LAMPU SOROT */}
          <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/20 via-transparent to-transparent mix-blend-overlay pointer-events-none" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />

          {/* BADGE NEON */}
          <div className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-blue-400/50 bg-slate-950/80 px-4 py-2 text-xs font-bold uppercase tracking-widest text-blue-300 backdrop-blur-md shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <span className="h-2 w-2 rounded-full bg-blue-400 animate-ping" />
            Featured Event
          </div>

          {/* JUDUL EVENT DENGAN EFEK NEON (SUDAH DIBENERIN) */}
          <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8">
            <h2
              className={`font-display text-3xl font-black tracking-wider text-white uppercase transition-all duration-500 drop-shadow-[0_4px_4px_rgba(0,0,0,0.8)] ${isTransitioning ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'}`}
            >
              {event.title}
            </h2>
          </div>
        </div>

        {/* INFO EVENT */}
        <div className={`p-6 transition-all duration-500 ${isTransitioning ? 'opacity-50 translate-y-2' : 'opacity-100 translate-y-0'}`}>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-blue-400 neon-text-small">{event.category_name || 'Konser Musik'}</p>
              <div className="mt-2 flex items-center gap-4 text-sm text-slate-300">
                <span className="flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {event.city || 'Lokasi event'}
                </span>
                <span className="flex items-center gap-1.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  {event.event_date ? new Date(event.event_date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }) : '-'}
                </span>
              </div>
            </div>

            {event.min_price && (
              <div className="shrink-0 rounded-xl bg-slate-950 border border-blue-500/30 px-4 py-2 text-center shadow-[0_0_10px_rgba(59,130,246,0.3)]">
                <div className="text-[10px] uppercase text-slate-500">Mulai</div>
                <div className="mt-1 text-lg font-black text-white neon-text-small">Rp {Number(event.min_price).toLocaleString('id-ID')}</div>
              </div>
            )}
          </div>

          {/* TOMBOL BELI NEON (BIRU) */}
          <Link
            href="/register"
            className="mt-6 flex w-full items-center justify-center rounded-xl bg-gradient-to-r from-blue-700 via-blue-500 to-blue-400 py-4 text-sm font-bold uppercase tracking-wider text-white transition-all duration-300 hover:scale-[1.02] hover:shadow-[0_0_25px_rgba(59,130,246,0.7)]"
          >
            Lihat & Beli Tiket
          </Link>
        </div>
      </div>

      {/* CSS EFEK NEON (SUDAH DI-KALEMIN) */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        .neon-text-hero {
          /* Dihapus karena sekarang pakai drop-shadow dari tailwind */
        }
        .neon-text-small {
          text-shadow: 0 0 10px rgba(59, 130, 246, 0.4);
        }
      `,
        }}
      />
    </div>
  );
}
