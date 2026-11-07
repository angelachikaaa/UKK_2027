// lib/format.js

export function formatDate(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatDateTime(dateStr) {
  if (!dateStr) return '-';
  return new Date(dateStr).toLocaleString('id-ID', {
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

const STATUS_MAP = {
  pending: { label: 'Menunggu', className: 'border-amber-500/20 bg-amber-500/10 text-amber-400' },
  waiting_verification: { label: 'Menunggu Verifikasi', className: 'border-amber-500/20 bg-amber-500/10 text-amber-400' },
  paid: { label: 'Lunas', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  verified: { label: 'Terverifikasi', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  rejected: { label: 'Ditolak', className: 'border-red-500/20 bg-red-500/10 text-red-400' },
  cancelled: { label: 'Dibatalkan', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  expired: { label: 'Kedaluwarsa', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  open: { label: 'Dibuka', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
  closed: { label: 'Ditutup', className: 'border-red-500/20 bg-red-500/10 text-red-400' },
  draft: { label: 'Draft', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' },
  approved: { label: 'Disetujui', className: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' },
};

export function statusBadge(status) {
  return STATUS_MAP[status] || { label: status || '-', className: 'border-slate-600/30 bg-slate-500/10 text-slate-400' };
}
