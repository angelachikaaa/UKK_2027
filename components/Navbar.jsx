'use client';

import { useState } from 'react';
import Link from 'next/link';

const links = [
  { href: '/#events', label: 'Events' },
  { href: '/#kategori', label: 'Genre' },
  { href: '/#cara-kerja', label: 'How to Buy' },
  { href: '/#faq', label: 'FAQ' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/70 bg-slate-950/90 backdrop-blur-md">
      <nav className="mx-auto flex max-w-[1400px] items-center justify-between px-6 py-4">
        <Link href="/" className="font-display text-xl font-bold tracking-wider text-white">
          ChiNauTIX<span className="text-indigo-400">.</span>
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="text-sm font-medium text-slate-400 transition hover:text-white">
              {l.label}
            </a>
          ))}
        </div>

        <div className="hidden items-center gap-5 md:flex">
          <Link href="/login" className="text-sm font-medium text-slate-400 transition hover:text-white">
            Log in
          </Link>
          <Link href="/register" className="border border-indigo-500 bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:border-indigo-400 hover:bg-indigo-500">
            Sign up
          </Link>
        </div>

        <button onClick={() => setOpen(!open)} className="p-2 text-white md:hidden" aria-label="Open menu" aria-expanded={open}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </nav>

      {open && (
        <div className="border-t border-slate-800/70 bg-slate-950 px-6 pb-6 pt-1 md:hidden">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="block border-b border-slate-800/70 py-4 text-base font-medium text-white" onClick={() => setOpen(false)}>
              {l.label}
            </a>
          ))}
          <div className="mt-5 flex gap-3">
            <Link href="/login" className="flex-1 border border-slate-800 py-3 text-center text-sm font-medium text-slate-300">
              Log in
            </Link>
            <Link href="/register" className="flex-1 bg-indigo-600 py-3 text-center text-sm font-semibold text-white">
              Sign up
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
