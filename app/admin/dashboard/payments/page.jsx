'use client';

import { useEffect, useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { getPayments, verifyPaymentAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDateTime, formatPrice } from '@/lib/format';

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);

  async function loadPayments() {
    try {
      const token = getToken();

      const res = await getPayments(token, {
        status: 'pending',
      });

      setPayments(res.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPayments();
  }, []);

  async function handleAction(id, action) {
    try {
      const token = getToken();

      setBusyId(id);

      await verifyPaymentAction(token, id, action);

      setPayments((prev) => prev.filter((payment) => payment.id !== id));
    } catch (err) {
      alert(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <DashboardShell role="admin" title="Pembayaran" subtitle="Verifikasi pembayaran tiket dari pengguna">
      <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
        <p className="text-xs text-slate-500">Menunggu verifikasi</p>

        <p className="mt-2 font-display text-3xl text-white">{payments.length}</p>
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Memuat pembayaran...</p>
      ) : payments.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-slate-700 px-6 py-12 text-center">
          <p className="text-sm text-slate-500">Tidak ada pembayaran yang menunggu verifikasi.</p>
        </div>
      ) : (
        <div className="mt-6 space-y-3">
          {payments.map((payment) => (
            <div key={payment.id} className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <h3 className="font-display text-lg text-white">{payment.order_code}</h3>

                  <p className="mt-1 text-xs text-slate-500">
                    {payment.buyer_name} · {payment.event_title}
                  </p>

                  <p className="mt-1 text-sm text-indigo-400">{formatPrice(payment.amount)}</p>

                  <p className="mt-1 text-xs text-slate-600">{formatDateTime(payment.created_at)}</p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {payment.payment_proof_url && (
                    <a href={payment.payment_proof_url} target="_blank" rel="noreferrer" className="rounded-full border border-slate-700 px-4 py-2 text-xs text-slate-300 hover:text-white">
                      Lihat Bukti
                    </a>
                  )}

                  <button disabled={busyId === payment.id} onClick={() => handleAction(payment.id, 'reject')} className="rounded-full border border-red-500/30 px-4 py-2 text-xs text-red-400">
                    Tolak
                  </button>

                  <button disabled={busyId === payment.id} onClick={() => handleAction(payment.id, 'verify')} className="rounded-full bg-indigo-600 px-4 py-2 text-xs text-white hover:bg-indigo-500">
                    Verifikasi
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
