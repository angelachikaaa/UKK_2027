'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import OrganizerSidebar from '@/components/OrganizerSidebar';
import { getToken, getUser } from '@/lib/auth';

export default function OrganizerLayout({ children }) {
  const router = useRouter();
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || user?.role !== 'organizer') {
      router.push('/login');
    } else {
      setIsReady(true);
    }
  }, [router]);

  if (!isReady) return null;

  return (
    <div className="relative min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30">
      <div className="pointer-events-none fixed inset-0 z-0 flex justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute -top-40 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <OrganizerSidebar />

      <div className="relative z-10 w-full md:pl-64">
        <main className="mx-auto max-w-7xl px-6 pb-20 pt-10">{children}</main>
      </div>
    </div>
  );
}
