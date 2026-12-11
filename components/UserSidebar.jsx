'use client';

import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect, Suspense } from 'react';
import { getUser, clearSession } from '@/lib/auth';

const MENU_ITEMS = [
  { name: 'Home', path: '/user/homepage', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { name: 'Browse Events', path: '/user/events', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' },
  { name: 'My Orders', path: '/user/orders', icon: 'M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01' },
  { name: 'Favorites', path: '/user/favorites', icon: 'M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z' },
  { name: 'My Tickets', path: '/user/tickets', icon: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z' },
];

function SidebarContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);

  const from = searchParams.get('from');

  useEffect(() => {
    setUser(getUser());
  }, []);

  function handleLogout() {
    clearSession();

    router.push('/');
  }

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)} className="fixed top-4 left-4 z-[60] rounded-lg border border-indigo-500/30 bg-slate-900/80 p-2 text-indigo-400 backdrop-blur-md md:hidden">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {isOpen && <div className="fixed inset-0 z-[50] bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />}

      <aside
        className={`fixed inset-y-0 left-0 z-[55] w-64 transform border-r border-indigo-500/20 bg-slate-950/90 backdrop-blur-xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-20 -left-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-[80px]" />
        </div>

        <div className="relative flex h-full flex-col">
          <div className="flex h-20 items-center px-6 border-b border-slate-800/50">
            <Link href="/" className="font-display text-xl font-bold tracking-widest text-white mr-3">
              ChiNau<span className="text-indigo-500">TIX</span>
            </Link>
            <span className="rounded-full bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest text-indigo-300 border border-indigo-500/30">User</span>
          </div>

          <nav className="flex-1 space-y-2 px-4 py-6 overflow-y-auto">
            {MENU_ITEMS.map((item) => {
              const isEventDetail = pathname.startsWith('/user/events/') && pathname !== '/user/events';

              let isActive = false;

              if (isEventDetail) {
                // On an event detail page, highlight the menu based on 'from' (origin page)
                if (from === 'beranda' && item.path === '/user/homepage') isActive = true;
                else if (from === 'jelajahi' && item.path === '/user/events') isActive = true;
                else if (from === 'favorit' && item.path === '/user/favorites') isActive = true;
              } else {
                // On regular pages, use the standard logic
                isActive = pathname === item.path || pathname.startsWith(`${item.path}/`);
              }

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
                  {isActive && <span className="ml-auto flex h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
                </Link>
              );
            })}
          </nav>

          <div className="border-t border-slate-800/50 p-4">
            <div className="rounded-xl bg-slate-900/50 p-4 border border-slate-800">
              <p className="truncate text-sm font-medium text-white">{user?.name || 'User'}</p>
              <p className="truncate text-xs text-slate-500">{user?.email || '...'}</p>
              <button onClick={handleLogout} className="mt-3 w-full rounded-lg border border-slate-700 py-2 text-xs font-medium text-slate-300 transition hover:border-red-500/40 hover:text-red-400">
                Log out
              </button>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default function UserSidebar() {
  return (
    <Suspense fallback={<div className="fixed inset-y-0 left-0 z-[55] w-64 bg-slate-950/90 border-r border-indigo-500/20 hidden md:block"></div>}>
      <SidebarContent />
    </Suspense>
  );
}
