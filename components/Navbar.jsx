'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const links = [
    { href: '/#events', label: 'Event' },
    { href: '/#kategori', label: 'Kategori' },
    { href: '/#cara-kerja', label: 'Cara Kerja' },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/60 bg-slate-950/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-2xl tracking-wide text-white">
          CONCERT<span className="text-indigo-400">GO</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm text-slate-400 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-3 md:flex">
          <Link href="/login" className="px-4 py-2 text-sm font-medium text-slate-300 transition hover:text-white">
            Masuk
          </Link>
          <Link href="/register" className="rounded-full bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-indigo-500">
            Daftar
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} className="p-2 text-white md:hidden" aria-label="Buka menu">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="space-y-4 border-t border-slate-800/60 bg-slate-950 px-6 py-4 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="block text-sm text-slate-400" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <div className="flex gap-3 pt-2">
            <Link href="/login" className="flex-1 rounded-full border border-slate-700 py-2 text-center text-sm text-slate-300">
              Masuk
            </Link>
            <Link href="/register" className="flex-1 rounded-full bg-indigo-600 py-2 text-center text-sm font-medium text-white">
              Daftar
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
