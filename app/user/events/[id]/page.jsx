'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getEventById, createOrder, getFavorites, addFavorite, removeFavorite } from '@/lib/api';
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
  const [notice, setNotice] = useState(null);

  const [isFavorite, setIsFavorite] = useState(false);
  const [favoriteBusy, setFavoriteBusy] = useState(false);
  const [favoriteError, setFavoriteError] = useState('');

  useEffect(() => {
    if (!id) return;
    getEventById(id)
      .then((res) => setEvent(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => {
    const token = getToken();
    if (!token || !id) return;
    getFavorites(token)
      .then((res) => {
        const saved = (res.data || []).some((item) => Number(item.id) === Number(id));
        setIsFavorite(saved);
      })
      .catch(() => {});
  }, [id]);

  async function handleToggleFavorite() {
    const token = getToken();
    if (!token) {
      return router.push('/login');
    }

    setFavoriteBusy(true);
    setFavoriteError('');
    try {
      if (isFavorite) {
        await removeFavorite(token, id);
        setIsFavorite(false);
      } else {
        await addFavorite(token, id);
        setIsFavorite(true);
      }
    } catch (err) {
      setFavoriteError(err.message);
    } finally {
      setFavoriteBusy(false);
    }
  }

  const handleBuy = async () => {
    setNotice(null);

    if (!selectedTicket) {
      setNotice({ type: 'error', text: 'Select a ticket category first.' });
      return;
    }

    const token = getToken();
    if (!token) {
      setNotice({ type: 'error', text: 'You need to log in to buy tickets.' });
      return router.push('/login');
    }

    if (quantity > selectedTicket.quota - selectedTicket.sold) {
      setNotice({ type: 'error', text: 'Not enough ticket quota available.' });
      return;
    }

    setBuying(true);
    try {
      const res = await createOrder(token, {
        event_id: event.id,
        items: [{ ticket_category_id: selectedTicket.id, quantity: Number(quantity) }],
      });

      const orderId = res.data?.order_id || res.data?.id;

      if (!orderId) {
        throw new Error('Order ID not found in the backend response.');
      }

      router.push(`/user/orders/${orderId}`);
    } catch (err) {
      setNotice({ type: 'error', text: err.message || 'Failed to create order.' });
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-950">
        <p className="text-sm text-slate-400">Loading event details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen flex-col items-center justify-center gap-4 bg-slate-950 px-6">
        <div className="rounded-2xl border border-red-500/20 bg-red-500/10 px-6 py-4 text-center text-sm text-red-400">
          <p className="font-medium">Event not found</p>
          <p className="mt-1 text-xs text-red-300/70">{error}</p>
        </div>
        <button onClick={() => router.back()} className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-indigo-500">
          Back
        </button>
      </div>
    );
  }

  if (!event) return null;

  const salesOpen = event.sales_status === 'open';
  const sisaDipilih = selectedTicket ? selectedTicket.quota - selectedTicket.sold : 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30">
      <div className="pointer-events-none fixed inset-0 z-0 flex justify-center">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>
        <div className="absolute -top-40 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute bottom-0 right-1/4 h-[500px] w-[500px] translate-x-1/2 rounded-full bg-cyan-600/10 blur-[120px]" />
      </div>

      <div className="relative z-10 mx-auto max-w-5xl px-6 pb-20 pt-10">
        <div className="mb-8 flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">Event Details</p>
            <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Buy Your Tickets</h1>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleToggleFavorite}
              disabled={favoriteBusy}
              aria-pressed={isFavorite}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-medium transition disabled:opacity-60 ${
                isFavorite ? 'border-red-400/50 bg-red-500/15 text-red-400 hover:bg-red-500/25' : 'border-slate-700 bg-slate-900/50 text-slate-300 hover:border-red-400/50 hover:text-red-400'
              }`}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
              </svg>
              {isFavorite ? 'Saved' : 'Save'}
            </button>

            <button onClick={() => router.back()} className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6" />
              </svg>
              Back
            </button>
          </div>
        </div>

        {favoriteError && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{favoriteError}</div>}

        <div className="relative overflow-hidden rounded-3xl border border-indigo-500/30 bg-slate-900 shadow-[0_0_30px_rgba(99,102,241,0.15)]">
          {event.poster_url ? (
            <img src={event.poster_url} alt={event.title} className="h-[300px] w-full object-cover sm:h-[400px]" />
          ) : (
            <div className="flex h-[300px] w-full items-center justify-center bg-slate-800 text-slate-500 sm:h-[400px]">No poster</div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-900/40 to-transparent" />
          <div className="absolute bottom-0 left-0 w-full p-6 sm:p-8">
            <span className="inline-block rounded-full border border-indigo-500/50 bg-indigo-500/30 px-3 py-1 text-xs font-semibold text-indigo-200 shadow-[0_0_10px_rgba(99,102,241,0.5)] backdrop-blur-md">{event.category_name}</span>
            <h1 className="mt-3 font-display text-3xl font-bold tracking-wide text-white drop-shadow-lg sm:text-4xl">{event.title}</h1>
            <p className="mt-2 text-sm text-slate-300">
              {formatDate(event.event_date)} &bull; {event.start_time?.slice(0, 5) || 'TBA'} WIB
            </p>
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          <div className="space-y-6 lg:col-span-2">
            <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
              <h2 className="text-xl font-semibold text-white">About This Event</h2>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-400">{event.description || 'No description available for this event.'}</p>
            </section>

            <section className="rounded-2xl border border-slate-800 bg-slate-900/50 p-6 backdrop-blur-sm">
              <h2 className="text-xl font-semibold text-white">Venue Location</h2>
              <div className="mt-4 flex items-start gap-4">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-500/30 bg-indigo-500/10 text-indigo-400">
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
                    className="mt-4 inline-flex items-center gap-2 rounded-lg border border-indigo-500/20 bg-indigo-500/10 px-4 py-2 text-sm font-medium text-indigo-300 transition hover:bg-indigo-500/20 hover:text-white"
                  >
                    Search on Google Maps
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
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
              <h2 className="text-xl font-semibold text-white">Select Tickets</h2>

              {notice && <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{notice.text}</div>}

              {!salesOpen && <div className="mt-4 rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-3 text-xs text-amber-400">Ticket sales for this event have not opened or are already closed.</div>}

              {event.ticket_categories && event.ticket_categories.length > 0 ? (
                <div className="mt-4 space-y-3">
                  {event.ticket_categories.map((ticket) => {
                    const sisaKuota = ticket.quota - ticket.sold;
                    const isHabis = sisaKuota <= 0;
                    const isSelected = selectedTicket?.id === ticket.id;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          if (isHabis) return;
                          setSelectedTicket(ticket);
                          setQuantity(1);
                        }}
                        className={`rounded-xl border p-4 transition ${
                          isHabis
                            ? 'cursor-not-allowed border-slate-800 bg-slate-900/50 opacity-50'
                            : isSelected
                              ? 'cursor-pointer border-indigo-500 bg-indigo-500/10 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                              : 'cursor-pointer border-slate-700 hover:border-indigo-500/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-white">{ticket.name}</h4>
                            <p className="mt-1 text-xs text-slate-400">{isHabis ? 'Sold out' : `Remaining: ${sisaKuota} tickets`}</p>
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
                <p className="mt-4 text-sm text-slate-500">No tickets on sale yet.</p>
              )}

              {selectedTicket && (
                <div className="mt-6 border-t border-slate-800 pt-6">
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm text-slate-400">Ticket Quantity</span>
                    <div className="flex items-center gap-3">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="h-8 w-8 rounded bg-slate-800 text-white hover:bg-slate-700">
                        -
                      </button>
                      <span className="font-medium text-white">{quantity}</span>
                      <button type="button" onClick={() => setQuantity(Math.min(sisaDipilih, quantity + 1))} className="h-8 w-8 rounded bg-slate-800 text-white hover:bg-slate-700">
                        +
                      </button>
                    </div>
                  </div>

                  <div className="mb-6 flex items-center justify-between">
                    <span className="text-sm text-slate-400">Total Payment</span>
                    <span className="text-lg font-bold text-white">{formatPrice(selectedTicket.price * quantity)}</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleBuy}
                    disabled={buying || !salesOpen}
                    className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {buying ? 'Processing...' : 'Buy Tickets Now'}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <style
        dangerouslySetInnerHTML={{
          __html: `.neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }`,
        }}
      />
    </div>
  );
}
