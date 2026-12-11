'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getOrderById, cancelOrderAction, deleteOrderHistoryAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatPrice, statusBadge } from '@/lib/format';
import MidtransPaymentPanel from '@/components/MidtransPaymentPanel';

export default function OrderDetailModal({ orderId, onClose, onUpdated }) {
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [actionType, setActionType] = useState(null); // 'cancel' | 'delete'
  const [processing, setProcessing] = useState(false);
  const [actionError, setActionError] = useState('');

  async function loadOrder() {
    try {
      const res = await getOrderById(getToken(), orderId);
      setOrder(res.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  async function handleConfirmAction() {
    setProcessing(true);
    setActionError('');
    try {
      if (actionType === 'cancel') {
        await cancelOrderAction(getToken(), orderId);
        setActionType(null);
        await loadOrder();
      } else if (actionType === 'delete') {
        await deleteOrderHistoryAction(getToken(), orderId);
        setActionType(null);
        if (onUpdated) onUpdated();
        onClose();
        return;
      }
      if (onUpdated) onUpdated();
    } catch (err) {
      setActionError(err.message || 'Failed to process this order.');
    } finally {
      setProcessing(false);
    }
  }

  const badge = order ? statusBadge(order.status) : null;

  const canCancel = order && order.status === 'waiting_verification';
  const canDelete = order && ['pending', 'cancelled', 'rejected', 'expired'].includes(order.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6" onClick={onClose}>
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-800 bg-slate-900 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400">Order Details</p>
            <h2 className="mt-1 truncate font-display text-xl tracking-wide text-white">{order ? order.event_title : 'Loading...'}</h2>
            {order && <p className="mt-1 font-mono text-xs text-slate-500">{order.order_code}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        <div className="overflow-y-auto overscroll-contain px-6 py-6">
          <div className="space-y-6">
            {loading && <p className="text-sm text-slate-500">Loading...</p>}

            {!loading && !order && error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}

            {order && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status</span>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${badge.className}`}>{order.status === 'pending' ? 'Unpaid' : badge.label}</span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950/50 text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Ticket</th>
                        <th className="px-4 py-2.5 text-center font-medium">Qty</th>
                        <th className="px-4 py-2.5 text-right font-medium">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {(order.items || []).map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3 text-slate-300">{item.ticket_category_name}</td>
                          <td className="px-4 py-3 text-center text-slate-400">{item.quantity}</td>
                          <td className="px-4 py-3 text-right text-slate-300">{formatPrice(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                    <tfoot className="border-t border-slate-800 bg-slate-950/50">
                      <tr>
                        <td colSpan={2} className="px-4 py-3 text-xs uppercase tracking-wider text-slate-500">
                          Total
                        </td>
                        <td className="px-4 py-3 text-right font-display text-lg text-indigo-300">{formatPrice(order.total_amount)}</td>
                      </tr>
                    </tfoot>
                  </table>
                </div>

                {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}

                {order.status === 'pending' && (
                  <MidtransPaymentPanel
                    order={order}
                    compact
                    onUpdated={async () => {
                      await loadOrder();
                      if (onUpdated) onUpdated();
                    }}
                  />
                )}

                {order.status === 'waiting_verification' && (
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-4 text-sm text-amber-400">Payment is awaiting verification. The e-ticket will be issued once the payment is confirmed.</div>
                )}

                {order.status === 'paid' && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-400">
                    Payment verified.{' '}
                    <Link href="/user/tickets" className="font-medium underline">
                      View E-Ticket
                    </Link>
                  </div>
                )}

                {['rejected', 'cancelled', 'expired'].includes(order.status) && (
                  <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-4 text-sm text-red-400">This order cannot be continued. Please create a new order from the Browse Events page.</div>
                )}

                {(canCancel || canDelete) && (
                  <div className="border-t border-slate-800 pt-4">
                    {canCancel && (
                      <button
                        onClick={() => {
                          setActionError('');
                          setActionType('cancel');
                        }}
                        className="w-full rounded-xl bg-red-500/10 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20"
                      >
                        Cancel Order
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => {
                          setActionError('');
                          setActionType('delete');
                        }}
                        className="w-full rounded-xl bg-slate-800 py-3 text-sm font-medium text-slate-300 hover:bg-slate-700"
                      >
                        Delete Order
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {actionType && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm" onClick={(e) => e.stopPropagation()}>
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="font-display text-lg text-white">{actionType === 'cancel' ? 'Cancel Order?' : 'Delete Order?'}</h3>
            <p className="mt-2 text-sm text-slate-400">{actionType === 'cancel' ? 'This order will be cancelled and any pending Midtrans payment will not be processed.' : 'This order will be permanently removed from your order list.'}</p>
            {actionError && <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{actionError}</div>}
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={() => {
                  setActionError('');
                  setActionType(null);
                }}
                disabled={processing}
                className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50"
              >
                Cancel
              </button>
              <button onClick={handleConfirmAction} disabled={processing} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50">
                {processing ? 'Processing...' : 'Yes, Continue'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
