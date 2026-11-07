'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { getUser, getToken, clearSession } from '@/lib/auth';

const NAV = {
  user: [
    { href: '/user/dashboard', label: 'Beranda', icon: '⌂' },
    { href: '/user/events', label: 'Jelajahi Event', icon: '◈' },
    { href: '/user/orders', label: 'Pesanan Saya', icon: '▤' },
    { href: '/user/tickets', label: 'Tiket Saya', icon: '▣' },
  ],
  organizer: [{ href: '/organizer/dashboard', label: 'Beranda', icon: '⌂' }],
  admin: [{ href: '/admin/dashboard', label: 'Beranda', icon: '⌂' }],
};

const ROLE_LABEL = {
  user: 'Akun Saya',
  organizer: 'Organizer Panel',
  admin: 'Admin Panel',
};

export default function DashboardShell({ role, eyebrow, title, subtitle, children }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const token = getToken();
    const storedUser = getUser();

    if (!token || !storedUser || storedUser.role !== role) {
      router.replace('/login');
      return;
    }

    setUser(storedUser);
    setChecking(false);
  }, [role, router]);

  function handleLogout() {
    clearSession();
    router.push('/login');
  }

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-950">
        <p className="text-sm text-slate-500">Memuat...</p>
      </div>
    );
  }

  const links = NAV[role] || [];

  return (
    <div className="min-h-screen bg-slate-950 text-white lg:flex">
      {/* Sidebar */}
      <aside className="border-b border-slate-800/70 bg-slate-900/40 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-6 py-5">
          <Link href="/" className="font-display text-xl tracking-wide text-white">
            CONCERT<span className="text-indigo-400">GO</span>
          </Link>
          <span className="rounded-full border border-indigo-400/20 bg-indigo-500/10 px-3 py-1 text-[10px] font-medium uppercase tracking-wider text-indigo-300">{role}</span>
        </div>

        <p className="hidden px-8 pb-2 pt-4 text-[10px] font-medium uppercase tracking-[0.25em] text-slate-600 lg:block">Menu Utama</p>

        <nav className="flex gap-2 overflow-x-auto px-6 pb-4 lg:flex-col lg:gap-1 lg:overflow-visible lg:px-4 lg:pb-0">
          {links.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex shrink-0 items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition ${active ? 'bg-indigo-500/10 text-indigo-300' : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'}`}
              >
                <span className="w-4 text-center text-xs">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto hidden border-t border-slate-800/70 p-4 lg:block">
          <div className="rounded-xl bg-slate-950/50 p-4">
            <p className="truncate text-sm font-medium text-white">{user?.name}</p>
            <p className="truncate text-xs text-slate-500">{user?.email}</p>
            <button onClick={handleLogout} className="mt-3 w-full rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-red-500/40 hover:text-red-400">
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <main className="min-w-0 flex-1">
        <header className="border-b border-slate-800/70 bg-slate-900/40 px-6 py-6 lg:px-10">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400">{eyebrow || ROLE_LABEL[role]}</p>
          <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h1 className="font-display text-3xl tracking-wide text-white">{title}</h1>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            <button onClick={handleLogout} className="rounded-full border border-slate-700 px-4 py-2 text-xs font-medium text-slate-300 transition hover:border-red-500/40 hover:text-red-400 lg:hidden">
              Keluar
            </button>
          </div>
        </header>

        <div className="px-6 py-8 lg:px-10">{children}</div>
      </main>
    </div>
  );
}
