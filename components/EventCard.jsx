import Link from 'next/link';

function formatDate(dateStr) {
  if (!dateStr) return '';

  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function formatPrice(price) {
  if (price === undefined || price === null) return null;

  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

export default function EventCard({ event }) {
  return (
    // 1. GANTI <a> JADI <Link>
    // 2. TAMBAHKAN /user DI DEPAN /events/
    <Link href={`/user/events/${event.id}`} className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur transition hover:border-indigo-500/40">
      {/* Poster */}
      <div className="relative h-44 w-full overflow-hidden bg-slate-800">
        {event.poster_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={event.poster_url} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="flex h-full w-full items-center justify-center font-display text-lg text-slate-600">{event.category_name || 'EVENT'}</div>
        )}

        {/* Category */}
        <span className="absolute left-3 top-3 rounded-full bg-slate-950/70 px-3 py-1 text-xs font-medium text-indigo-300 backdrop-blur">{event.category_name || 'EVENT'}</span>
      </div>

      {/* Ticket divider */}
      <div className="relative">
        <div className="absolute -left-2 -top-2 h-4 w-4 rounded-full bg-slate-950" />

        <div className="absolute -right-2 -top-2 h-4 w-4 rounded-full bg-slate-950" />

        <div className="border-t border-dashed border-slate-700" />
      </div>

      {/* Event information */}
      <div className="flex flex-1 flex-col justify-between p-5">
        <div>
          <h3 className="font-display text-lg leading-snug tracking-wide text-white">{event.title}</h3>

          <p className="mt-1 text-sm text-slate-400">
            {event.venue_name}
            {event.city ? `, ${event.city}` : ''}
          </p>
        </div>

        {/* Date & Price */}
        <div className="mt-4 flex items-end justify-between gap-3">
          <span className="text-sm text-slate-500">{formatDate(event.event_date)}</span>

          {formatPrice(event.min_price) && <span className="text-right text-sm font-semibold text-indigo-400">Mulai {formatPrice(event.min_price)}</span>}
        </div>
      </div>
    </Link>
  );
}
