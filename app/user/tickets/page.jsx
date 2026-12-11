'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getMyTickets } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatDateTime } from '@/lib/format';
import { QRCodeSVG } from 'qrcode.react'; // Import QR Code

const FILTERS = [
  { key: 'all', label: 'All', match: () => true },
  { key: 'active', label: 'Active', match: (t) => !t.is_used },
  { key: 'used', label: 'Used', match: (t) => !!t.is_used },
];

function chipClass(active) {
  return `rounded-full border px-4 py-2 text-xs font-medium transition ${
    active ? 'border-indigo-500/50 bg-indigo-500/20 text-indigo-300 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'border-slate-800 bg-slate-900/70 text-slate-400 hover:border-indigo-500/40 hover:text-indigo-300'
  }`;
}

function TicketCard({ group }) {
  const [copied, setCopied] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(group.tickets[0]); // State for choosing which ticket to scan

  const totalQuantity = group.tickets.length;
  const usedCount = group.tickets.filter((t) => t.is_used).length;
  const allUsed = usedCount === totalQuantity;

  let badgeColor = 'text-indigo-300 border-indigo-500/30 bg-indigo-500/10';
  if (selectedTicket.ticket_category_name?.toLowerCase().includes('vip')) {
    badgeColor = 'text-amber-300 border-amber-500/30 bg-amber-500/10';
  }

  async function copyCode(code) {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  }

  return (
    <div
      className={`group relative overflow-hidden rounded-3xl border border-slate-800 bg-slate-900/60 transition-all duration-300 backdrop-blur-sm ${allUsed ? 'opacity-60 grayscale-[50%]' : 'hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-[0_0_25px_rgba(99,102,241,0.15)]'}`}
    >
      <div className="relative h-40 w-full overflow-hidden bg-slate-800">
        {group.poster_url ? (
          <img src={group.poster_url} alt={group.event_title} className={`h-full w-full object-cover transition duration-700 ${allUsed ? '' : 'group-hover:scale-105'}`} />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-lg text-slate-600">{selectedTicket.ticket_category_name}</div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/20 to-transparent" />

        <div className="absolute left-4 top-4 flex gap-2">
          <span className={`rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${badgeColor}`}>{selectedTicket.ticket_category_name}</span>
          <span className="rounded-full border border-slate-700 bg-slate-950/80 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white backdrop-blur-md">{totalQuantity} Tickets</span>
        </div>

        <span
          className={`absolute right-4 top-4 rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md flex items-center gap-1.5 ${allUsed ? 'border-slate-600/40 bg-slate-950/80 text-slate-400' : 'border-emerald-500/40 bg-emerald-950/80 text-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'}`}
        >
          {allUsed ? null : <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />}
          {allUsed ? 'All Used' : `${totalQuantity - usedCount} Active`}
        </span>
      </div>

      <div className="px-6 pt-4 pb-2">
        <h3 className="font-display text-xl leading-snug tracking-wide text-white line-clamp-1">{group.event_title}</h3>
        <p className="mt-1 text-sm text-slate-400">{formatDate(group.event_date)}</p>
      </div>

      <div className="relative mt-2 mb-4">
        <div className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950 border-r border-slate-800" />
        <div className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-slate-950 border-l border-slate-800" />
        <div className="mx-6 border-t-2 border-dashed border-slate-800" />
      </div>

      <div className="px-6 pb-6">
        <div className="rounded-xl bg-slate-950/80 border border-slate-800 p-4">
          <div className="flex flex-col items-center justify-center mb-4 bg-white p-4 rounded-xl shadow-[0_0_15px_rgba(255,255,255,0.1)]">
            {selectedTicket.is_used ? (
              <div className="text-center py-6">
                <p className="text-red-500 font-bold text-lg">TICKET ALREADY USED</p>
                <p className="text-slate-500 text-xs mt-1">{selectedTicket.used_at ? formatDateTime(selectedTicket.used_at) : ''}</p>
              </div>
            ) : (
              <>
                <QRCodeSVG value={selectedTicket.ticket_code} size={150} level="H" />
                <p className="mt-3 text-[10px] font-medium text-slate-500 uppercase tracking-widest">Scan this QR code</p>
              </>
            )}
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-medium uppercase tracking-widest text-slate-500">Ticket Code</p>
              <p className={`mt-1 truncate font-mono text-lg font-bold tracking-wider ${selectedTicket.is_used ? 'text-slate-500 line-through' : 'text-indigo-300'}`}>{selectedTicket.ticket_code}</p>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              onClick={() => copyCode(selectedTicket.ticket_code)}
              className="flex-1 flex items-center justify-center rounded-lg border border-indigo-500/30 bg-indigo-500/10 py-2.5 text-xs font-bold text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white"
            >
              {copied ? 'Copied!' : 'Copy Code'}
            </button>
            <button onClick={() => setIsExpanded(!isExpanded)} className="flex-1 flex items-center justify-center rounded-lg bg-slate-800 py-2.5 text-xs font-bold text-white transition hover:bg-slate-700">
              {isExpanded ? 'Hide Details' : `View All (${totalQuantity})`}
            </button>
          </div>

          {isExpanded && (
            <div className="mt-4 space-y-2 border-t border-slate-800 pt-4">
              <p className="text-xs text-slate-400 mb-2">Select a ticket to view its QR:</p>
              {group.tickets.map((t, idx) => (
                <div
                  key={t.id}
                  onClick={() => setSelectedTicket(t)}
                  className={`cursor-pointer flex items-center justify-between border rounded-lg p-3 transition ${selectedTicket.id === t.id ? 'bg-indigo-500/10 border-indigo-500/50' : 'bg-slate-900 border-slate-800 hover:border-slate-600'}`}
                >
                  <div>
                    <p className="text-xs text-slate-500">Ticket #{idx + 1}</p>
                    <p className={`font-mono text-sm tracking-wider ${t.is_used ? 'text-slate-500 line-through' : 'text-indigo-300'}`}>{t.ticket_code}</p>
                  </div>
                  <span className={`text-[10px] font-bold uppercase ${t.is_used ? 'text-red-400' : 'text-emerald-400'}`}>{t.is_used ? 'Used' : 'Active'}</span>
                </div>
              ))}
            </div>
          )}

          {allUsed && <p className="mt-3 text-center text-xs font-medium text-slate-500">All tickets have been used.</p>}
        </div>
      </div>
    </div>
  );
}

export default function UserTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    getMyTickets(token)
      .then((res) => setTickets(res.data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const groupedTickets = tickets.reduce((acc, ticket) => {
    const key = ticket.order_item_id || ticket.id;
    if (!acc[key]) {
      acc[key] = {
        id: key,
        event_title: ticket.event_title,
        event_date: ticket.event_date,
        poster_url: ticket.poster_url,
        ticket_category_name: ticket.ticket_category_name,
        tickets: [],
      };
    }
    acc[key].tickets.push(ticket);
    return acc;
  }, {});

  const groupedTicketsArray = Object.values(groupedTickets);

  const filteredGroups = groupedTicketsArray.filter((group) => {
    if (filter === 'active') return group.tickets.some((t) => !t.is_used);
    if (filter === 'used') return group.tickets.every((t) => t.is_used);
    return true;
  });

  const totalActive = tickets.filter((t) => !t.is_used).length;
  const totalUsed = tickets.filter((t) => t.is_used).length;

  return (
    <>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">My Account</p>
          <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">My Tickets</h1>
          <p className="mt-2 text-sm text-slate-400">Show your e-ticket QR code at the venue entrance.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button onClick={() => setFilter('all')} className={chipClass(filter === 'all')}>
            All <span className="ml-2 inline-flex h-5 items-center justify-center rounded-full px-2 text-[10px] bg-slate-800 text-slate-500">{tickets.length}</span>
          </button>
          <button onClick={() => setFilter('active')} className={chipClass(filter === 'active')}>
            Active <span className="ml-2 inline-flex h-5 items-center justify-center rounded-full px-2 text-[10px] bg-slate-800 text-slate-500">{totalActive}</span>
          </button>
          <button onClick={() => setFilter('used')} className={chipClass(filter === 'used')}>
            Used <span className="ml-2 inline-flex h-5 items-center justify-center rounded-full px-2 text-[10px] bg-slate-800 text-slate-500">{totalUsed}</span>
          </button>
        </div>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="animate-pulse rounded-3xl border border-slate-800 bg-slate-900/50 h-[450px]" />
          ))}
        </div>
      ) : filteredGroups.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {filteredGroups.map((group) => (
            <TicketCard key={group.id} group={group} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-slate-700 bg-slate-900/40 px-6 py-20 text-center backdrop-blur-sm">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-slate-800/50 mb-4">
            <svg className="h-10 w-10 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
            </svg>
          </div>
          <h3 className="font-display text-xl text-white">No Tickets</h3>
          <p className="mt-2 text-sm text-slate-400">{tickets.length === 0 ? 'You don’t have any e-tickets yet. Find your first concert!' : 'No tickets in this category.'}</p>

          {tickets.length === 0 && (
            <Link href="/user/events" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-500 shadow-[0_0_20px_rgba(99,102,241,0.4)]">
              Browse Events
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </Link>
          )}
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }
      `,
        }}
      />
    </>
  );
}
