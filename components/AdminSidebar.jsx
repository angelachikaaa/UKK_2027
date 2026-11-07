'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';

const MENU_ITEMS = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { name: 'Event', path: '/admin/dashboard/events', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  { name: 'Pembayaran', path: '/admin/dashboard/payments', icon: 'M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z' },
  { name: 'Venue', path: '/admin/dashboard/venues', icon: 'M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z' },
  { name: 'Users', path: '/admin/dashboard/users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
  {
    name: 'Laporan',
    path: '/admin/dashboard/reports',
    icon: 'M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z',
  },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false); // Buat mobile

  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    router.push('/login');
  }

  return (
    <>
      {/* Tombol Hamburger buat Mobile */}
      <button onClick={() => setIsOpen(!isOpen)} className="fixed top-4 left-4 z-[60] rounded-lg border border-indigo-500/30 bg-slate-900/80 p-2 text-indigo-400 backdrop-blur-md md:hidden">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {/* Overlay buat Mobile */}
      {isOpen && <div className="fixed inset-0 z-[50] bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-[55] w-64 transform border-r border-indigo-500/20 bg-slate-950/90 backdrop-blur-xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        {/* Glow di belakang sidebar */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-[80px]" />
        </div>

        <div className="relative flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-20 items-center px-6 border-b border-slate-800/50">
            <Link href="/admin/dashboard" className="font-display text-2xl font-bold tracking-widest text-white">
              CONCERT<span className="text-indigo-500">GO</span>
            </Link>
            <span className="ml-3 rounded-full bg-indigo-500/20 px-2 py-0.5 text-[8px] font-bold uppercase tracking-widest text-indigo-300 border border-indigo-500/30">Admin</span>
          </div>

          {/* Menu Navigasi */}
          <nav className="flex-1 space-y-2 px-4 py-6 overflow-y-auto">
            {MENU_ITEMS.map((item) => {
              const isActive = pathname === item.path;
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <svg className={`h-5 w-5 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                  </svg>
                  {item.name}

                  {/* Titik nyala kalau aktif */}
                  {isActive && <span className="ml-auto flex h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
                </Link>
              );
            })}
          </nav>

          {/* Tombol Logout */}
          <div className="border-t border-slate-800/50 p-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm font-bold text-red-400 transition hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)]"
            >
              <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
              Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
