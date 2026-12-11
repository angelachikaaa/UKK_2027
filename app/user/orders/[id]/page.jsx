'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { QRCodeSVG } from 'qrcode.react';
import { getOrderById, cancelOrderAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDateTime, formatPrice, statusBadge } from '@/lib/format';
import MidtransPaymentPanel from '@/components/MidtransPaymentPanel';

function getArtistNames(order) {
  if (!order?.artists) return [];
  if (Array.isArray(order.artists)) return order.artists.map((a) => a.name).filter(Boolean);
  if (typeof order.artists === 'string') return order.artists.split(', ').filter(Boolean);
  return [];
}

function TicketQrCard({ ticket }) {
  return (
    <div className={`rounded-2xl border p-4 text-center ${ticket.is_used ? 'border-slate-700 bg-slate-900/60' : 'border-emerald-500/30 bg-slate-900/80'}`}>
      <div className="mx-auto inline-block rounded-xl bg-white p-3 shadow-[0_0_20px_rgba(255,255,255,0.15)]">
        {ticket.is_used ? (
          <div className="flex h-[150px] w-[150px] flex-col items-center justify-center gap-2 text-center">
            <p className="text-sm font-bold text-red-500">TICKET ALREADY USED</p>
            {ticket.used_at && <p className="text-[10px] text-slate-500">{formatDateTime(ticket.used_at)}</p>}
          </div>
        ) : (
          <QRCodeSVG value={ticket.ticket_code} size={150} level="H" />
        )}
      </div>
      <p className="mt-3 text-[10px] font-medium uppercase tracking-widest text-slate-500">{ticket.ticket_category_name || 'E-Ticket'}</p>
      <p className={`mt-1 break-all font-mono text-sm font-bold tracking-wider ${ticket.is_used ? 'text-slate-500 line-through' : 'text-indigo-300'}`}>{ticket.ticket_code}</p>
      <p className={`mt-1 text-[10px] font-bold uppercase ${ticket.is_used ? 'text-red-400' : 'text-emerald-400'}`}>{ticket.is_used ? 'Used' : 'Active'}</p>
    </div>
  );
}

export default function OrderDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  async function loadData() {
    const token = getToken();
    if (!token) return router.push('/login');
    try {
      const orderRes = await getOrderById(token, id);
      setOrder(orderRes.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) loadData();
  }, [id]);

  async function handleCancelOrder() {
    const token = getToken();
    setCancelling(true);
    setCancelError('');
    try {
      await cancelOrderAction(token, id);
      setCancelModalOpen(false);
      await loadData();
    } catch (err) {
      setCancelError(err.message || 'Failed to cancel order.');
    } finally {
      setCancelling(false);
    }
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950 text-white">
        <p className="text-sm text-slate-400">Loading order...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-6 text-white">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 text-center text-sm text-red-400">
          <p className="font-medium">Order not found</p>
          <p className="mt-1 text-xs text-red-300/70">{error}</p>
        </div>
        <button onClick={() => router.back()} className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500">
          Back
        </button>
      </div>
    );
  }

  if (!order) return null;

  const badge = statusBadge(order.status);
  const isWaiting = order.status === 'waiting_verification';
  const isPaid = order.status === 'paid';
  const isCancelled = order.status === 'cancelled';
  const canCancel = isWaiting;

  const artistNames = getArtistNames(order);

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30">
      <div className="pointer-events-none fixed inset-0 z-0 flex justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute -top-40 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-3xl px-6 pb-20 pt-10">
        <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Order Details</p>
            <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">{isPaid ? 'Your E-Tickets' : 'Complete Payment'}</h1>
            <p className="mt-2 text-sm text-slate-400">{isPaid ? 'Payment received. Show your e-ticket QR code at the venue entrance.' : 'Complete your payment securely via Midtrans.'}</p>
          </div>

          <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back
          </button>
        </div>

        <div className="overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900/60 shadow-[0_0_30px_rgba(99,102,241,0.1)] backdrop-blur-md">
          <div className="border-b border-indigo-500/20 bg-slate-900/80 p-6 sm:p-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs uppercase tracking-widest text-indigo-400">Order Code</p>
              <h1 className="mt-1 font-mono text-2xl font-bold text-white">{order.order_code}</h1>
              <p className="mt-1 text-xs text-slate-400">Created: {formatDateTime(order.created_at)}</p>
            </div>
            <div>
              <span className={`inline-block rounded-full border px-4 py-1.5 text-sm font-semibold ${badge.className}`}>{badge.label}</span>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <h2 className="font-display text-2xl text-white">{order.event_title}</h2>

            {artistNames.length > 0 && (
              <p className="mt-1 flex items-center gap-1.5 text-sm font-medium text-indigo-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
                  <rect x="9" y="2" width="6" height="12" rx="3" />
                  <path d="M5 11a7 7 0 0 0 14 0" />
                  <path d="M12 18v4" />
                </svg>
                {artistNames.join(', ')}
              </p>
            )}

            <p className="mt-2 text-sm text-slate-400">
              {order.venue_name} • {formatDateTime(order.event_date)}
            </p>

            <div className="mt-6 space-y-3">
              {order.items?.map((item) => (
                <div key={item.id} className="flex justify-between items-center text-sm">
                  <span className="text-slate-300">
                    {item.ticket_category_name} <span className="text-slate-500">x{item.quantity}</span>
                  </span>
                  <span className="font-medium text-white">{formatPrice(item.subtotal)}</span>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-indigo-500/20 pt-4 space-y-2">
              <div className="flex justify-between text-sm text-slate-400">
                <span>Ticket Subtotal</span>
                <span>{formatPrice((order.total_amount || 0) - (order.admin_fee || 0))}</span>
              </div>
              <div className="flex justify-between text-sm text-slate-400">
                <span>Service Fee</span>
                <span>{formatPrice(order.admin_fee || 0)}</span>
              </div>
            </div>

            <div className="mt-4 flex justify-between items-center border-t border-indigo-500/20 pt-4">
              <span className="text-sm font-medium text-slate-400">Total Amount</span>
              <span className="text-2xl font-bold text-indigo-400 neon-text-biru">{formatPrice(order.total_amount)}</span>
            </div>

            {canCancel && (
              <div className="mt-8 border-t border-indigo-500/20 pt-6 text-right">
                <button
                  onClick={() => {
                    setCancelError('');
                    setCancelModalOpen(true);
                  }}
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-6 py-2.5 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
                >
                  Cancel Order
                </button>
              </div>
            )}
          </div>
        </div>

        <MidtransPaymentPanel order={order} onUpdated={loadData} />

        {isCancelled && (
          <div className="mt-8 rounded-3xl border border-slate-700 bg-slate-900/50 p-8 text-center backdrop-blur-sm">
            <h2 className="text-xl font-bold text-slate-400">Order Cancelled</h2>
            <p className="mt-2 text-sm text-slate-500">This order has been cancelled. The ticket quota has been returned to the system.</p>
            <button onClick={() => router.push('/user/events')} className="mt-6 inline-block rounded-xl bg-indigo-600 px-8 py-3 text-sm font-bold text-white hover:bg-indigo-500 transition shadow-[0_0_15px_rgba(99,102,241,0.4)]">
              Find Another Event
            </button>
          </div>
        )}

        {isWaiting && (
          <div className="mt-8 rounded-3xl border border-orange-500/30 bg-orange-500/5 p-8 text-center backdrop-blur-sm shadow-[0_0_30px_rgba(249,115,22,0.1)]">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-orange-500/20 text-orange-400 mb-4 shadow-[0_0_15px_rgba(249,115,22,0.3)]">
              <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <h2 className="text-xl font-bold text-white">Waiting for Verification</h2>
            <p className="mt-2 text-sm text-slate-400 max-w-md mx-auto">Your payment is awaiting confirmation. Check this page periodically!</p>
          </div>
        )}

        {isPaid && (
          <div className="mt-8 rounded-3xl border border-emerald-500/30 bg-emerald-500/5 p-8 text-center backdrop-blur-sm shadow-[0_0_30px_rgba(16,185,129,0.1)]">
            <h2 className="text-xl font-bold text-emerald-400">Payment Successful!</h2>
            <p className="mt-2 text-sm text-slate-400">Your e-ticket is active. Show the QR code below to staff at the venue.</p>

            {order.tickets?.length ? (
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {order.tickets.map((ticket) => (
                  <TicketQrCard key={ticket.id} ticket={ticket} />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-emerald-500/30 bg-slate-950/40 p-6 text-sm text-slate-400">
                Your e-ticket is being prepared. Reload this page in a moment, or open the{' '}
                <Link href="/user/tickets" className="font-medium text-indigo-300 underline">
                  My Tickets
                </Link>{' '}
                page.
              </div>
            )}

            <p className="mt-6 font-mono text-2xl tracking-widest text-white">{order.order_code}</p>
            <p className="mt-1 text-xs text-slate-500">Show this to the crew at the entrance.</p>

            <Link href="/user/tickets" className="mt-5 inline-block rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-6 py-2.5 text-sm font-bold text-emerald-300 transition hover:bg-emerald-500/20 hover:text-white">
              View All E-Tickets
            </Link>
          </div>
        )}
      </div>

      {cancelModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="text-lg font-display text-white">Cancel Order?</h3>
            <p className="mt-2 text-sm text-slate-400">This order will be cancelled and the tickets will be returned to the system.</p>
            {cancelError && <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{cancelError}</div>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setCancelError('');
                  setCancelModalOpen(false);
                }}
                disabled={cancelling}
                className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
              >
                Back
              </button>
              <button onClick={handleCancelOrder} disabled={cancelling} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-50">
                {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style
        dangerouslySetInnerHTML={{
          __html: `
        .neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }
      `,
        }}
      />
    </div>
  );
}
