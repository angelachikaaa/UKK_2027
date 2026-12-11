'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState, memo, useEffect } from 'react';
import { clearSession, getUser } from '@/lib/auth';

const MENU_ITEMS = [
  { name: 'Dashboard', path: '/admin/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { name: 'Events', path: '/admin/dashboard/events', icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z' },
  {
    name: 'Organizer',
    path: '/admin/dashboard/organizers',
    icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
  },
  { name: 'Users', path: '/admin/dashboard/users', icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z' },
];

function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);

  // Get user data to display the name below
  useEffect(() => {
    setUser(getUser());
  }, []);

  function handleLogout() {
    clearSession();
    router.push('/');
  }

  return (
    <>
      <button onClick={() => setIsOpen(!isOpen)} className="fixed left-4 top-4 z-[60] rounded-lg border border-indigo-500/30 bg-slate-900/80 p-2 text-indigo-400 backdrop-blur-md md:hidden">
        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      {isOpen && <div className="fixed inset-0 z-[50] bg-black/60 backdrop-blur-sm md:hidden" onClick={() => setIsOpen(false)} />}

      <aside className={`fixed inset-y-0 left-0 z-[55] w-64 transform border-r border-indigo-500/20 bg-slate-950 transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0`}>
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-indigo-600/20 blur-[80px]" />
        </div>

        <div className="relative flex h-full flex-col">
          <div className="flex min-h-20 flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-slate-800/50 px-5 py-4">
            <Link href="/admin/dashboard" className="font-display text-xl font-bold tracking-wider text-white">
              ChiNau<span className="text-indigo-500">TIX</span>
            </Link>
            <span className="shrink-0 whitespace-nowrap rounded-full border border-indigo-500/30 bg-indigo-500/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-indigo-300">Admin</span>
          </div>

          <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
            {MENU_ITEMS.map((item) => {
              const isActive = pathname === item.path || (item.path !== '/admin/dashboard' && pathname.startsWith(item.path));
              return (
                <Link
                  key={item.name}
                  href={item.path}
                  onClick={() => setIsOpen(false)}
                  className={`group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive ? 'border border-indigo-500/30 bg-indigo-500/15 text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.15)]' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
                  }`}
                >
                  <svg className={`h-5 w-5 shrink-0 transition-colors ${isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-indigo-400'}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d={item.icon} />
                  </svg>
                  <span className="truncate">{item.name}</span>
                  {isActive && <span className="ml-auto h-2 w-2 shrink-0 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,1)]" />}
                </Link>
              );
            })}
          </nav>

          {/* This section matches the organizer layout */}
          <div className="border-t border-slate-800/50 p-4">
            <div className="rounded-xl border border-slate-800 bg-slate-900/50 p-4">
              <p className="truncate text-sm font-medium text-white">{user?.name || 'Admin'}</p>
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

export default memo(AdminSidebar);
