export function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatPrice(price) {
  if (price === undefined || price === null) return 'Rp 0';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(price);
}

export function formatNumber(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return '0';
  return new Intl.NumberFormat('id-ID').format(number);
}

const STATUS_MAP = {
  pending: { label: 'Pending', className: 'border-amber-500/20 bg-amber-500/10 text-amber-400' },
  waiting_verification: { label: 'Waiting for Verification', className: 'border-amber-500/20 bg-amber-500/10 text-amber-400' },
  paid: { label: 'Paid', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  verified: { label: 'Verified', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  rejected: { label: 'Rejected', className: 'border-red-500/20 bg-red-500/10 text-red-400' },
  cancelled: { label: 'Cancelled', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  expired: { label: 'Expired', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  open: { label: 'Open', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  closed: { label: 'Closed', className: 'border-red-500/20 bg-red-500/10 text-red-400' },
  draft: { label: 'Draft', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  approved: { label: 'Approved', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
};

export function statusBadge(status) {
  return STATUS_MAP[status] || { label: status || '-', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' };
}
