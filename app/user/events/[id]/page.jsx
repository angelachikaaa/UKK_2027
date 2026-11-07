'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { getEventById, createOrder } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatDate, formatPrice } from '@/lib/format';

export default function EventDetailPage() {
  const { id } = useParams();
  const router = useRouter();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [selectedTicket, setSelectedTicket] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    if (!id) return;
    getEventById(id)
      .then((res) => setEvent(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  const handleBuy = async () => {
    if (!selectedTicket) return alert('Pilih kategori tiket dulu!');
    const token = getToken();
    if (!token) {
      alert('Kamu harus login dulu untuk membeli tiket.');
      return router.push('/login');
    }
    if (quantity > selectedTicket.quota - selectedTicket.sold) {
      return alert('Kuota tiket tidak mencukupi!');
    }

    setBuying(true);
    try {
      const res = await createOrder(token, {
        event_id: event.id,
        items: [{ ticket_category_id: selectedTicket.id, quantity: Number(quantity) }],
      });

      // =========================================================
      // DEBUGGING: LIHAT RESPONSE DARI BACKEND DI CONSOLE BROWSER
      // =========================================================
      console.log('=== RESPONSE DARI BACKEND ===');
      console.log('Full Response:', res);
      console.log('res.data:', res.data);
      console.log('order_id:', res.data?.order_id);
      console.log('id:', res.data?.id);
      // =========================================================

      // Ambil orderId dengan prioritas order_id dulu
      const orderId = res.data?.order_id || res.data?.id;

      if (!orderId) {
        throw new Error('Order ID tidak ditemukan di response backend.');
      }

      // Redirect ke halaman detail pesanan
      window.location.href = `/user/orders/${orderId}`;
    } catch (err) {
      console.error('=== ERROR SAAT BELI ===', err);
      alert(err.message || 'Gagal membuat pesanan.');
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-400">Memuat detail event...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] flex-col items-center justify-center gap-4">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 text-center text-sm text-red-400">
          <p className="font-medium">Event tidak ditemukan</p>
          <p className="mt-1 text-xs text-red-300/70">{error}</p>
        </div>
        <Link href="/user/events" className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-indigo-500 transition">
          Kembali ke Daftar Event
        </Link>
      </div>
    );
  }

  if (!event) return null;

  return (
    <div className="mx-auto max-w-5xl pb-10">
      <div className="mb-8">
        <p className="text-sm text-indigo-400 font-medium uppercase tracking-widest neon-text-biru">Detail Event</p>
        <h1 className="mt-1 font-display text-3xl tracking-wide text-white neon-text-biru">Beli Tiket Kamu</h1>
        <p className="mt-2 text-sm text-slate-400">Lihat detail konser dan pilih tiket yang kamu inginkan.</p>
      </div>

      <div className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
        {event.poster_url ? (
          <img src={event.poster_url} alt={event.title} className="h-[300px] w-full object-cover sm:h-[400px]" />
        ) : (
          <div className="h-[300px] w-full bg-slate-800 flex items-center justify-center text-slate-500 sm:h-[400px]">Tidak ada poster</div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
        <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8">
          <span className="inline-block rounded-full bg-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-200 backdrop-blur-md border border-indigo-500/50 shadow-[0_0_10px_rgba(99,102,241,0.5)]">{event.category_name}</span>
          <h1 className="mt-3 font-display text-3xl font-bold tracking-wide text-white sm:text-4xl drop-shadow-lg">{event.title}</h1>
          <p className="mt-2 text-sm text-slate-300">
            {formatDate(event.event_date)} • {event.start_time?.slice(0, 5) || 'TBA'} WIB
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <h2 className="text-xl font-semibold text-white">Tentang Event Ini</h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-400 whitespace-pre-wrap">{event.description || 'Belum ada deskripsi untuk event ini.'}</p>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
            <h2 className="text-xl font-semibold text-white">Lokasi Venue</h2>
            <div className="mt-4 flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/30">
                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                  <circle cx="12" cy="10" r="3"></circle>
                </svg>
              </div>
              <div>
                <h3 className="font-medium text-white">{event.venue_name}</h3>
                <p className="mt-1 text-sm text-slate-400">
                  {event.address}, {event.city}
                </p>
                <a
                  href={event.map_url || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.venue_name + ' ' + event.city)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white border border-indigo-500/20"
                >
                  Cari di Google Maps
                  <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path>
                    <polyline points="15 3 21 3 21 9"></polyline>
                    <line x1="10" y1="14" x2="21" y2="3"></line>
                  </svg>
                </a>
              </div>
            </div>
          </section>
        </div>

        <div className="lg:col-span-1">
          <div className="sticky top-6 rounded-2xl border border-indigo-500/30 bg-slate-900/60 p-6 shadow-[0_0_20px_rgba(99,102,241,0.1)] backdrop-blur-md">
            <h2 className="text-xl font-semibold text-white">Pilih Tiket</h2>

            {event.ticket_categories && event.ticket_categories.length > 0 ? (
              <div className="mt-4 space-y-3">
                {event.ticket_categories.map((ticket) => {
                  const sisaKuota = ticket.quota - ticket.sold;
                  const isHabis = sisaKuota <= 0;
                  return (
                    <div
                      key={ticket.id}
                      onClick={() => !isHabis && setSelectedTicket(ticket)}
                      className={`cursor-pointer rounded-xl border p-4 transition ${isHabis ? 'border-slate-800 bg-slate-900/50 opacity-50 cursor-not-allowed' : selectedTicket?.id === ticket.id ? 'border-indigo-500 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]' : 'border-slate-700 hover:border-indigo-500/50'}`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <h4 className="font-medium text-white">{ticket.name}</h4>
                          <p className="mt-1 text-xs text-slate-400">Sisa: {sisaKuota} tiket</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-indigo-400">{formatPrice(ticket.price)}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">Belum ada tiket yang dijual.</p>
            )}

            {selectedTicket && (
              <div className="mt-6 border-t border-slate-800 pt-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm text-slate-400">Jumlah Tiket</span>
                  <div className="flex items-center gap-3">
                    <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-8 w-8 rounded bg-slate-800 text-white hover:bg-slate-700">
                      -
                    </button>
                    <span className="text-white font-medium">{quantity}</span>
                    <button onClick={() => setQuantity(quantity + 1)} className="h-8 w-8 rounded bg-slate-800 text-white hover:bg-slate-700">
                      +
                    </button>
                  </div>
                </div>
                <div className="flex justify-between items-center mb-6">
                  <span className="text-sm text-slate-400">Total Bayar</span>
                  <span className="text-lg font-bold text-white">{formatPrice(selectedTicket.price * quantity)}</span>
                </div>
                <button
                  onClick={handleBuy}
                  disabled={buying}
                  className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] disabled:opacity-50"
                >
                  {buying ? 'Memproses...' : 'Beli Tiket Sekarang'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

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
