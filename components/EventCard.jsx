import Link from 'next/link';

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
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

export default function EventCard({ event, isFavorite = false, favoriteBusy = false, onToggleFavorite, from = 'beranda' }) {
  return (
    <div className="group relative h-full">
      <Link
        href={`/user/events/${event.id}?from=${from}`}
        className="flex h-full flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur transition hover:border-indigo-500/40"
      >
        {/* Poster */}
        <div className="relative h-44 w-full overflow-hidden bg-slate-800">
          {event.poster_url ? (
            <img src={event.poster_url} alt={event.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
          ) : (
            <div className="flex h-full w-full items-center justify-center font-display text-lg text-slate-600">{event.category_name || 'EVENT'}</div>
          )}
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
            <h3 className="font-display text-lg leading-snug tracking-wide text-white line-clamp-2">{event.title}</h3>
            {event.artists && <p className="mt-1 text-xs font-medium text-indigo-300 line-clamp-1">{event.artists}</p>}
            <p className="mt-1 text-sm text-slate-400">
              {event.venue_name}
              {event.city ? `, ${event.city}` : ''}
            </p>
          </div>

          {/* Date & Price */}
          <div className="mt-4 flex items-end justify-between gap-3">
            <span className="text-sm text-slate-500">{formatDate(event.event_date)}</span>
            {formatPrice(event.min_price) && <span className="text-right text-sm font-semibold text-indigo-400">From {formatPrice(event.min_price)}</span>}
          </div>
        </div>
      </Link>

      {onToggleFavorite ? (
        <button
          type="button"
          onClick={() => onToggleFavorite(event)}
          disabled={favoriteBusy}
          aria-label={isFavorite ? `Remove ${event.title} from favorites` : `Save ${event.title} to favorites`}
          aria-pressed={isFavorite}
          className={`absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition disabled:opacity-50 ${
            isFavorite
              ? 'border-red-400/50 bg-red-500/20 text-red-400 shadow-[0_0_12px_rgba(248,113,113,0.35)]'
              : 'border-slate-700/60 bg-slate-950/70 text-slate-300 hover:border-red-400/50 hover:text-red-400'
          }`}
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill={isFavorite ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 1 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      ) : null}
    </div>
  );
}
