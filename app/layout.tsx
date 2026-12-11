import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { Anton, Inter } from 'next/font/google';
import './globals.css';

const anton = Anton({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-anton',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

export const metadata: Metadata = {
  title: 'ChiNauTIX — Concert Tickets & World Tour',
  description: 'Find and book tickets for your favorite concerts, world tours, and music festivals.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${anton.variable} ${inter.variable}`}>
      <body className="bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 font-sans text-white antialiased">{children}</body>
    </html>
  );
}
