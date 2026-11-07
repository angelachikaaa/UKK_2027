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
  title: 'ConcertGo — Tiket Konser & World Tour',
  description: 'Temukan dan pesan tiket konser, world tour, dan festival musik favoritmu.',
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${anton.variable} ${inter.variable}`}>
      <body className="bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 font-sans text-white antialiased">{children}</body>
    </html>
  );
}
