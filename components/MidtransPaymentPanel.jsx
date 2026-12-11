'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { cancelPendingMidtransTransaction, createMidtransTransaction, getMidtransConfig, getMidtransStatus } from '@/lib/api';
import ConfirmModal from '@/components/ConfirmModal';
import { getToken } from '@/lib/auth';
import { formatDateTime, formatPrice } from '@/lib/format';
import { getEnvClientKey, getEnvIsProduction, loadSnapScript, openSnapPayment } from '@/lib/midtrans';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const TRANSACTION_BADGES = {
  settlement: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  capture: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
  pending: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
  deny: 'border-red-500/20 bg-red-500/10 text-red-400',
  cancel: 'border-slate-600/30 bg-slate-500/10 text-slate-400',
  expire: 'border-slate-600/30 bg-slate-500/10 text-slate-400',
  failure: 'border-red-500/20 bg-red-500/10 text-red-400',
  refund: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-300',
};

const TRANSACTION_LABELS = {
  settlement: 'Successful',
  capture: 'Successful',
  pending: 'Waiting for Payment',
  deny: 'Rejected',
  cancel: 'Cancelled',
  expire: 'Expired',
  failure: 'Failed',
  refund: 'Refunded',
};

function transactionInfo(trx) {
  if (!trx) return { label: '-', className: TRANSACTION_BADGES.pending };
  if (trx.transaction_status === 'capture' && trx.fraud_status === 'challenge') {
    return { label: 'Under Review', className: TRANSACTION_BADGES.pending };
  }
  return {
    label: TRANSACTION_LABELS[trx.transaction_status] || trx.transaction_status || '-',
    className: TRANSACTION_BADGES[trx.transaction_status] || TRANSACTION_BADGES.pending,
  };
}

function isExpired(expiresAt) {
  if (!expiresAt) return false;
  const time = new Date(String(expiresAt).replace(' ', 'T')).getTime();
  return Number.isFinite(time) && time <= Date.now();
}

function paymentTypeLabel(type) {
  if (!type) return '-';
  const map = {
    bank_transfer: 'Bank Transfer (VA)',
    qris: 'QRIS',
    gopay: 'GoPay',
    shopeepay: 'ShopeePay',
    credit_card: 'Credit/Debit Card',
    cstore: 'Retail Outlet',
    echannel: 'Mandiri Bill',
    akulaku: 'Akulaku',
  };
  return map[type] || type;
}

export default function MidtransPaymentPanel({ order, onUpdated, compact = false }) {
  const [processing, setProcessing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [cancelConfirmOpen, setCancelConfirmOpen] = useState(false);
  const [message, setMessage] = useState(null);
  const [redirectUrl, setRedirectUrl] = useState('');
  const [modeProduction, setModeProduction] = useState(getEnvIsProduction);

  const transactions = useMemo(() => (Array.isArray(order?.midtrans_transactions) ? order.midtrans_transactions : []), [order]);

  const latest = transactions[0] || null;
  const activeRedirectUrl = redirectUrl || latest?.snap_redirect_url || '';
  const isPendingOrder = order?.status === 'pending';
  // A "pending" row that already passed its expiry is no longer payable.
  const hasPendingTransaction = Boolean(latest && ['pending', 'capture'].includes(latest.transaction_status) && !isExpired(latest.expires_at));
  const successTransaction = transactions.find((trx) => trx.transaction_status === 'settlement' || (trx.transaction_status === 'capture' && trx.fraud_status === 'accept'));
  const failedOrder = ['rejected', 'cancelled', 'expired'].includes(order?.status);

  async function refreshStatus(attempts = 3) {
    const token = getToken();
    if (!token) throw new Error('Login session not found. Please log in again.');

    let data = null;
    for (let i = 0; i < attempts; i += 1) {
      const res = await getMidtransStatus(token, order.id);
      data = res.data;
      const trxStatus = data?.transaction?.transaction_status;
      const finalStatus = data?.order_status === 'paid' || ['settlement', 'deny', 'expire', 'cancel', 'failure'].includes(trxStatus);
      if (finalStatus) break;
      if (i < attempts - 1) await sleep(1500);
    }

    if (data?.transaction?.snap_redirect_url) setRedirectUrl(data.transaction.snap_redirect_url);
    if (onUpdated) await onUpdated();
    return data;
  }

  const refreshStatusRef = useRef(refreshStatus);
  useEffect(() => {
    refreshStatusRef.current = refreshStatus;
  });

  useEffect(() => {
    if (!isPendingOrder || !hasPendingTransaction) return undefined;

    let stopped = false;
    let attempts = 0;
    const maxAttempts = 36;
    async function sync() {
      if (stopped) return;
      attempts += 1;
      try {
        const data = await refreshStatusRef.current(1);
        const trxStatus = data?.transaction?.transaction_status;
        if (data?.order_status === 'paid' || ['deny', 'cancel', 'expire', 'failure'].includes(trxStatus)) {
          stopped = true;
        }
      } catch {}
    }

    function handleVisible() {
      if (document.visibilityState === 'visible' && attempts < maxAttempts) sync();
    }

    const params = new URLSearchParams(window.location.search);
    if (params.get('payment') === 'finish') {
      sync();
      params.delete('payment');
      const query = params.toString();
      window.history.replaceState({}, '', `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`);
    }

    const interval = setInterval(() => {
      if (stopped || attempts >= maxAttempts) {
        clearInterval(interval);
        return;
      }
      if (document.visibilityState !== 'visible') return;
      sync();
    }, 5000);

    document.addEventListener('visibilitychange', handleVisible);
    window.addEventListener('focus', handleVisible);

    return () => {
      stopped = true;
      clearInterval(interval);
      document.removeEventListener('visibilitychange', handleVisible);
      window.removeEventListener('focus', handleVisible);
    };
  }, [isPendingOrder, hasPendingTransaction, order?.id]);

  async function handlePay() {
    setProcessing(true);
    setMessage(null);
    let completed = false;

    try {
      const token = getToken();
      if (!token) throw new Error('Login session not found. Please log in again.');

      const res = await createMidtransTransaction(token, order.id);
      const snapToken = res.data?.snap_token;
      if (!snapToken) throw new Error('Snap Token was not received from the backend.');
      if (res.data?.redirect_url) setRedirectUrl(res.data.redirect_url);

      let clientKey = res.data?.client_key || getEnvClientKey();
      let isProduction = typeof res.data?.is_production === 'boolean' ? res.data.is_production : getEnvIsProduction();

      if (!clientKey) {
        try {
          const cfg = await getMidtransConfig();
          clientKey = cfg.data?.client_key || '';
          isProduction = Boolean(cfg.data?.is_production);
        } catch {}
      }

      await loadSnapScript(clientKey, isProduction);
      setModeProduction(isProduction);

      openSnapPayment(snapToken, {
        onSuccess: async () => {
          completed = true;
          setMessage({ type: 'info', text: 'Payment received. Verifying status with the server...' });
          try {
            const data = await refreshStatus(4);
            if (data?.order_status === 'paid') {
              setMessage({ type: 'success', text: 'Payment successful! Your e-ticket has been issued.' });
            } else {
              setMessage({ type: 'warning', text: 'Payment received by Midtrans. The status is being processed, check again in a moment.' });
            }
          } catch (err) {
            setMessage({ type: 'warning', text: `Payment received, but the status could not be checked yet: ${err.message}` });
          }
        },
        onPending: async () => {
          completed = true;
          try {
            await refreshStatus(1);
          } catch {
            // keep the pending message visible
          }
          setMessage({
            type: 'warning',
            text: 'Payment is still awaiting completion. Complete it according to the Midtrans instructions before the deadline.',
          });
        },
        onError: () => {
          completed = true;
          setMessage({ type: 'error', text: 'Payment failed to process via Midtrans. Please try again.' });
        },
        onClose: () => {
          if (!completed) {
            setMessage({ type: 'info', text: 'Payment popup closed. The order can still be paid as long as the transaction has not expired.' });
          }
        },
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to start Midtrans payment.' });
    } finally {
      setProcessing(false);
    }
  }

  async function handleCancelPending() {
    setCancelling(true);
    setMessage(null);
    try {
      await cancelPendingMidtransTransaction(getToken(), order.id);
      setRedirectUrl('');
      if (onUpdated) await onUpdated();
      setMessage({
        type: 'info',
        text: 'Pending payment cancelled. You can now choose a payment method again.',
      });
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to cancel the pending payment.' });
    } finally {
      setCancelling(false);
      setCancelConfirmOpen(false);
    }
  }

  async function handleCheckStatus() {
    setChecking(true);
    setMessage(null);
    try {
      const data = await refreshStatus(2);
      if (data?.order_status === 'paid') {
        setMessage({ type: 'success', text: 'Payment successful! Your e-ticket has been issued.' });
      } else if (data?.transaction?.transaction_status === 'pending') {
        setMessage({ type: 'warning', text: 'Payment is still pending. Complete the payment according to the Midtrans instructions.' });
      } else if (['deny', 'cancel', 'expire', 'failure'].includes(data?.transaction?.transaction_status)) {
        setMessage({ type: 'error', text: `Transaction ${TRANSACTION_LABELS[data.transaction.transaction_status]?.toLowerCase() || 'failed'}. Please create a new order.` });
      } else if (!data?.transaction) {
        setMessage({ type: 'info', text: 'There is no Midtrans transaction for this order yet.' });
      } else {
        setMessage({ type: 'info', text: 'Payment status updated successfully.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: err.message || 'Failed to check payment status.' });
    } finally {
      setChecking(false);
    }
  }

  if (!isPendingOrder && transactions.length === 0) return null;

  const messageClass = {
    success: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400',
    warning: 'border-amber-500/20 bg-amber-500/10 text-amber-400',
    error: 'border-red-500/20 bg-red-500/10 text-red-400',
    info: 'border-indigo-500/20 bg-indigo-500/10 text-indigo-300',
  }[message?.type || 'info'];

  return (
    <>
      <section className={`mt-8 overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900/60 shadow-[0_0_30px_rgba(99,102,241,0.1)] backdrop-blur-md ${compact ? 'mt-0' : ''}`}>
        <div className={`border-b border-indigo-500/20 bg-slate-900/80 ${compact ? 'p-4' : 'p-6 sm:p-8'}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-300">
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2" y="5" width="20" height="14" rx="2" />
                  <line x1="2" y1="10" x2="22" y2="10" />
                </svg>
              </span>
              <div>
                <h2 className={`font-display tracking-wide text-white ${compact ? 'text-lg' : 'text-xl'}`}>Online Payment (Midtrans)</h2>
                <p className="mt-0.5 text-xs text-slate-400">Credit/debit card, Virtual Account, e-wallet, QRIS, and retail outlets.</p>
              </div>
            </div>
            <span className="rounded-full border border-indigo-500/30 bg-indigo-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-indigo-300">{modeProduction ? 'Production' : 'Sandbox'}</span>
          </div>
        </div>

        <div className={compact ? 'p-4 space-y-4' : 'p-6 sm:p-8 space-y-5'}>
          {!compact && (
            <div className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-950/50 px-4 py-3">
              <div>
                <p className="text-xs uppercase tracking-wider text-slate-500">Total Payment</p>
                <p className="mt-1 text-2xl font-bold text-indigo-400">{formatPrice(order.total_amount)}</p>
              </div>
              <div className="text-right text-xs text-slate-400">
                <p>Amount already includes</p>
                <p>a service fee of {formatPrice(order.admin_fee || 0)}</p>
              </div>
            </div>
          )}

          {order.status === 'paid' && (
            <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-400">
              <p className="font-semibold">Payment Successful</p>
              <p className="mt-1 text-emerald-300/80">
                {successTransaction ? `Midtrans payment of ${formatPrice(successTransaction.gross_amount)} has been received.` : 'Payment for this order has been received.'}{' '}
                <Link href="/user/tickets" className="font-medium underline">
                  View E-Ticket
                </Link>
              </p>
            </div>
          )}

          {failedOrder && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-4 text-sm text-red-400">
              <p className="font-semibold">{order.status === 'expired' ? 'Payment Expired' : order.status === 'rejected' ? 'Payment Failed / Rejected' : 'Order Cancelled'}</p>
              <p className="mt-1 text-red-300/80">This transaction cannot be continued. Please create a new order from the event page.</p>
            </div>
          )}

          {isPendingOrder && (
            <div className="space-y-4">
              {hasPendingTransaction && (
                <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-300">
                  <p className="font-semibold">There is a Midtrans transaction still awaiting payment.</p>
                  <p className="mt-1 leading-relaxed text-amber-300/80">
                    For DANA or other e-wallets, finish the payment inside the e-wallet app. This notice stays until Midtrans confirms the payment. If the payment failed or you want another method, cancel it below and start a new payment.
                  </p>
                </div>
              )}

              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                  type="button"
                  onClick={handlePay}
                  disabled={processing || cancelling}
                  className="flex-1 rounded-xl bg-indigo-600 px-5 py-3.5 text-sm font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {processing ? 'Preparing payment...' : hasPendingTransaction ? 'Continue Midtrans Payment' : 'Pay with Midtrans'}
                </button>

                {(hasPendingTransaction || transactions.length > 0) && (
                  <button
                    type="button"
                    onClick={handleCheckStatus}
                    disabled={checking || processing || cancelling}
                    className="rounded-xl border border-slate-700 bg-slate-900/70 px-5 py-3.5 text-sm font-medium text-slate-300 transition hover:border-indigo-500/50 hover:text-white disabled:opacity-50"
                  >
                    {checking ? 'Checking...' : 'Check Payment Status'}
                  </button>
                )}

                {hasPendingTransaction && (
                  <button
                    type="button"
                    onClick={() => setCancelConfirmOpen(true)}
                    disabled={cancelling || processing || checking}
                    className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-3.5 text-sm font-medium text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                  >
                    {cancelling ? 'Cancelling...' : 'Cancel & Change Method'}
                  </button>
                )}
              </div>

              {activeRedirectUrl && (
                <a href={activeRedirectUrl} target="_blank" rel="noreferrer" className="inline-block text-xs font-medium text-indigo-300 underline hover:text-indigo-200">
                  Popup didn&apos;t appear? Open the Midtrans payment page
                </a>
              )}

              <p className="text-[11px] text-slate-500">Payment status is re-verified by the server with Midtrans. Do not close this page before payment is complete.</p>
            </div>
          )}

          {message && <div className={`rounded-xl border px-4 py-3 text-sm ${messageClass}`}>{message.text}</div>}

          {transactions.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-medium uppercase tracking-wider text-slate-500">Midtrans Transaction History</p>
              <div className="overflow-x-auto rounded-xl border border-slate-800">
                <table className="w-full min-w-[560px] text-left text-xs">
                  <thead className="bg-slate-950/50 text-[10px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-3 py-2.5 font-medium">Midtrans Order ID</th>
                      <th className="px-3 py-2.5 font-medium">Method</th>
                      <th className="px-3 py-2.5 text-right font-medium">Amount</th>
                      <th className="px-3 py-2.5 font-medium">Status</th>
                      <th className="px-3 py-2.5 font-medium">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70">
                    {transactions.map((trx) => {
                      const info = transactionInfo(trx);
                      return (
                        <tr key={trx.id}>
                          <td className="px-3 py-3 font-mono text-[11px] text-indigo-300">{trx.midtrans_order_id}</td>
                          <td className="px-3 py-3 text-slate-300">{paymentTypeLabel(trx.payment_type)}</td>
                          <td className="px-3 py-3 text-right text-slate-200">{formatPrice(trx.gross_amount)}</td>
                          <td className="px-3 py-3">
                            <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium ${info.className}`}>{info.label}</span>
                          </td>
                          <td className="px-3 py-3 text-slate-500">
                            <span className="block">{formatDateTime(trx.created_at)}</span>
                            {trx.paid_at && <span className="block text-emerald-500/80">Paid: {formatDateTime(trx.paid_at)}</span>}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </section>

      <ConfirmModal
        open={cancelConfirmOpen}
        title="Cancel this payment?"
        message="A DANA/QRIS/VA payment instruction from the previous attempt will no longer be valid. After cancelling, you can choose another payment method."
        confirmLabel="Yes, Cancel Payment"
        cancelLabel="Keep Payment"
        processingLabel="Cancelling..."
        processing={cancelling}
        onConfirm={handleCancelPending}
        onCancel={() => setCancelConfirmOpen(false)}
      />
    </>
  );
}
