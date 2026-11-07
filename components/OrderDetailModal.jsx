'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { getOrderById, getPaymentMethods, uploadPaymentProof, cancelOrderAction, deleteOrderHistoryAction } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDateTime, formatPrice, statusBadge } from '@/lib/format';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export default function OrderDetailModal({ orderId, onClose, onUpdated }) {
  const [order, setOrder] = useState(null);
  const [methods, setMethods] = useState([]);
  const [methodId, setMethodId] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // State Aksi
  const [actionType, setActionType] = useState(null); // 'cancel' atau 'delete'
  const [processing, setProcessing] = useState(false);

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
    getPaymentMethods()
      .then((res) => {
        const list = res.data || [];
        setMethods(list);
        if (list.length > 0) setMethodId(String(list[0].id));
      })
      .catch(() => {});
  }, [orderId]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  function handleFile(e) {
    const picked = e.target.files?.[0];
    setError('');
    if (!picked) return setFile(null);
    if (!ALLOWED_TYPES.includes(picked.type)) return setError('Format harus JPG/PNG/WEBP.');
    if (picked.size > MAX_SIZE) return setError('Maksimal 5 MB.');
    setFile(picked);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!file) return setError('Pilih foto bukti pembayaran.');
    setUploading(true);
    try {
      await uploadPaymentProof(getToken(), orderId, { file, payment_method_id: methodId });
      setSuccess('Bukti pembayaran terkirim.');
      setFile(null);
      await loadOrder();
      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  // FUNGSI AKSI (Cancel / Delete)
  async function handleConfirmAction() {
    setProcessing(true);
    try {
      if (actionType === 'cancel') {
        await cancelOrderAction(getToken(), orderId);
      } else if (actionType === 'delete') {
        await deleteOrderHistoryAction(getToken(), orderId);
        onClose(); // Tutup modal karena data udah kehapus
      }
      setActionType(null);
      if (actionType === 'cancel') await loadOrder(); // Refresh modal
      if (onUpdated) onUpdated(); // Refresh list di belakang
    } catch (err) {
      alert(err.message);
    } finally {
      setProcessing(false);
    }
  }

  const badge = order ? statusBadge(order.status) : null;
  const latestPayment = order?.payments?.[0];
  const selectedMethod = methods.find((m) => String(m.id) === methodId);

  // Atur tombol mana yang muncul
  const canCancel = order && order.status === 'waiting_verification';
  const canDelete = order && ['pending', 'paid', 'cancelled', 'rejected', 'expired'].includes(order.status);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 sm:p-6" onClick={onClose}>
      <div className="relative flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-slate-800 bg-slate-900 px-6 py-5">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400">Detail Pesanan</p>
            <h2 className="mt-1 truncate font-display text-xl tracking-wide text-white">{order ? order.event_title : 'Memuat...'}</h2>
            {order && <p className="mt-1 font-mono text-xs text-slate-500">{order.order_code}</p>}
          </div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-500 hover:bg-slate-800 hover:text-white">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto overscroll-contain px-6 py-6">
          <div className="space-y-6">
            {loading && <p className="text-sm text-slate-500">Memuat...</p>}

            {order && (
              <>
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-500">Status</span>
                  <span className={`rounded-full border px-2.5 py-1 text-[10px] font-medium ${badge.className}`}>{order.status === 'pending' ? 'Belum Dibayar' : badge.label}</span>
                </div>

                <div className="overflow-hidden rounded-xl border border-slate-800">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-slate-950/50 text-[10px] uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="px-4 py-2.5 font-medium">Tiket</th>
                        <th className="px-4 py-2.5 text-center font-medium">Jml</th>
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
                  </table>
                </div>

                {error && <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</div>}
                {success && <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-400">{success}</div>}

                {order.status === 'pending' && (
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <p className="text-sm font-medium text-white">1. Transfer ke rekening</p>
                      <div className="mt-3 space-y-2">
                        {methods.map((m) => (
                          <button
                            type="button"
                            key={m.id}
                            onClick={() => setMethodId(String(m.id))}
                            className={`w-full rounded-xl border px-4 py-3 text-left transition ${methodId === String(m.id) ? 'border-indigo-500/50 bg-indigo-500/10' : 'border-slate-800 bg-slate-950/40'}`}
                          >
                            <span className="text-sm font-medium text-white">{m.name}</span>
                            {m.account_number && <span className="block font-mono text-xs text-indigo-300">{m.account_number}</span>}
                            <span className="block text-xs text-slate-500">a.n. {m.account_name || 'PT Konser Indonesia'}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-white">2. Unggah bukti</p>
                      <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-slate-700 bg-slate-950/40 px-4 py-8 text-center hover:border-indigo-500/40">
                        <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
                        {file ? <span className="text-sm text-indigo-300">{file.name}</span> : <span className="text-sm text-slate-400">Pilih foto bukti transfer</span>}
                      </label>
                    </div>
                    <button type="submit" disabled={uploading || !file} className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-50">
                      {uploading ? 'Mengunggah...' : 'Konfirmasi Pembayaran'}
                    </button>
                  </form>
                )}

                {order.status === 'waiting_verification' && <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-4 text-sm text-amber-400">Menunggu verifikasi admin. E-tiket akan terbit setelah diverifikasi.</div>}

                {order.status === 'paid' && (
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-4 py-4 text-sm text-emerald-400">
                    Pembayaran terverifikasi.{' '}
                    <Link href="/user/tickets" className="font-medium underline">
                      Lihat E-Tiket
                    </Link>
                  </div>
                )}

                {/* TOMBOL AKSI DI SINI */}
                {(canCancel || canDelete) && (
                  <div className="border-t border-slate-800 pt-4">
                    {canCancel && (
                      <button onClick={() => setActionType('cancel')} className="w-full rounded-xl bg-red-500/10 py-3 text-sm font-medium text-red-400 hover:bg-red-500/20">
                        Batalkan Pesanan
                      </button>
                    )}
                    {canDelete && (
                      <button onClick={() => setActionType('delete')} className="mt-2 w-full rounded-xl bg-slate-800 py-3 text-sm font-medium text-slate-300 hover:bg-slate-700">
                        Hapus Pesanan
                      </button>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* MODAL KONFIRMASI AKSI */}
      {actionType && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-sm rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <h3 className="text-lg font-display text-white">{actionType === 'cancel' ? 'Batalkan Pesanan?' : 'Hapus Pesanan?'}</h3>
            <p className="mt-2 text-sm text-slate-400">{actionType === 'cancel' ? 'Pesanan ini akan dibatalkan dan kuota tiket akan dikembalikan ke sistem.' : 'Pesanan ini akan dihapus permanen dari daftar pesananmu.'}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button onClick={() => setActionType(null)} disabled={processing} className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-slate-800 disabled:opacity-50">
                Batal
              </button>
              <button onClick={handleConfirmAction} disabled={processing} className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50">
                {processing ? 'Memproses...' : 'Ya, Lanjutkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
