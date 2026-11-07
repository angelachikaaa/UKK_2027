'use client';

import { useEffect, useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { getDashboardSummary, getChartData } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatPrice } from '@/lib/format';

export default function AdminReportsPage() {
  const [chartData, setChartData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = getToken();
    if (!token) return;

    Promise.all([getDashboardSummary(token), getChartData(token)])
      .then(([summaryRes, chartRes]) => {
        setSummary(summaryRes.data);
        setChartData(chartRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell role="admin" title="Laporan" subtitle="Lihat ringkasan aktivitas dan performa ConcertGo">
      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      {/* KARTU RINGKASAN */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <ReportCard title="Total Event" value={loading ? '-' : summary?.total_events || 0} />
        <ReportCard title="Tiket Terjual" value={loading ? '-' : summary?.total_tickets_sold || 0} />
        <ReportCard title="Total Pesanan" value={loading ? '-' : summary?.total_orders || 0} />
        <ReportCard title="Pendapatan" value={loading ? '-' : formatPrice(summary?.total_revenue || 0)} />
      </div>

      {loading ? (
        <p className="mt-8 text-sm text-slate-500">Memuat data laporan...</p>
      ) : chartData.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-700 bg-slate-900/40 p-10 text-center">
          <p className="text-sm text-slate-500">Belum ada data penjualan (dalam 6 bulan terakhir).</p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {/* GRAFIK GARIS: PENDAPATAN */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm shadow-[0_0_30px_rgba(0,0,0,0.2)]">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="font-display text-lg text-white">Tren Pendapatan</h2>
                <p className="text-xs text-slate-400">6 bulan terakhir</p>
              </div>
              <div className="rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-400 border border-indigo-500/20">Revenue</div>
            </div>

            <div className="mt-6">
              <LineChart data={chartData} dataKey="pendapatan" color="#6366f1" formatter={formatPrice} />
            </div>
          </div>

          {/* GRAFIK GARIS: TIKET TERJUAL */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm shadow-[0_0_30px_rgba(0,0,0,0.2)]">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 className="font-display text-lg text-white">Tiket Terjual</h2>
                <p className="text-xs text-slate-400">Jumlah tiket per bulan</p>
              </div>
              <div className="rounded-full bg-cyan-500/10 px-3 py-1 text-xs font-bold text-cyan-400 border border-cyan-500/20">Tickets</div>
            </div>

            <div className="mt-6">
              <LineChart data={chartData} dataKey="tiket" color="#06b6d4" formatter={(val) => `${val} Tiket`} />
            </div>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function ReportCard({ title, value }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5 backdrop-blur-sm transition hover:border-indigo-500/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.1)]">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-2 font-display text-2xl text-white">{value}</p>
    </div>
  );
}

// =========================================================
// KOMPONEN SVG LINE CHART MURNI (TANPA LIBRARY)
// =========================================================
function LineChart({ data, dataKey, color, formatter }) {
  if (!data || data.length === 0) return null;

  // Dimensi SVG
  const width = 500;
  const height = 200;
  const padding = 40; // ruang buat label

  const maxValue = Math.max(...data.map((d) => d[dataKey])) * 1.2; // Kasih 20% ruang di atas
  const minValue = 0;

  // Hitung titik koordinat (x, y) buat tiap data
  const points = data.map((d, i) => {
    const x = padding + (i * (width - padding * 2)) / (data.length - 1 || 1);
    // Karena SVG Y itu dari atas ke bawah, kita balik (max - value)
    const y = height - padding - ((d[dataKey] - minValue) / (maxValue - minValue)) * (height - padding * 2);
    return { x, y, value: d[dataKey], label: d.name };
  });

  // Bikin path garis (M = Move to, L = Line to)
  const linePath = points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

  // Bikin path area (buat efek gradient di bawah garis)
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;

  return (
    <div className="relative w-full overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto overflow-visible">
        <defs>
          {/* Gradient buat area di bawah garis */}
          <linearGradient id={`gradient-${dataKey}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.3} />
            <stop offset="100%" stopColor={color} stopOpacity={0} />
          </linearGradient>

          {/* Efek Glow buat garis */}
          <filter id={`glow-${dataKey}`}>
            <feGaussianBlur stdDeviation="3" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Garis Grid Horizontal */}
        {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
          const y = height - padding - ratio * (height - padding * 2);
          return <line key={i} x1={padding} y1={y} x2={width - padding} y2={y} stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />;
        })}

        {/* Area Gradient */}
        <path d={areaPath} fill={`url(#gradient-${dataKey})`} />

        {/* Garis Utama */}
        <path d={linePath} fill="none" stroke={color} strokeWidth="3" filter={`url(#glow-${dataKey})`} strokeLinecap="round" strokeLinejoin="round" />

        {/* Titik-titik Data */}
        {points.map((p, i) => (
          <g key={i} className="group cursor-pointer">
            {/* Garis Vertikal pas di-hover */}
            <line x1={p.x} y1={padding} x2={p.x} y2={height - padding} stroke={color} strokeWidth="1" strokeDasharray="3 3" className="opacity-0 group-hover:opacity-40 transition-opacity" />

            {/* Lingkaran di titik */}
            <circle cx={p.x} cy={p.y} r="4" fill="#0f172a" stroke={color} strokeWidth="2" className="transition-all group-hover:r-6 group-hover:fill-white" />

            {/* Label Bulan di Bawah */}
            <text x={p.x} y={height - 10} textAnchor="middle" fill="#64748b" fontSize="12" className="group-hover:fill-white transition-colors">
              {p.label}
            </text>

            {/* Tooltip pas di-hover */}
            <foreignObject x={p.x - 50} y={p.y - 45} width="100" height="40" className="opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
              <div className="flex items-center justify-center w-full h-full">
                <span className="rounded bg-slate-800 border border-slate-600 px-2 py-1 text-[10px] font-bold text-white shadow-xl whitespace-nowrap">{formatter ? formatter(p.value) : p.value}</span>
              </div>
            </foreignObject>
          </g>
        ))}
      </svg>
    </div>
  );
}
