'use client';

import { useEffect, useState } from 'react';
import StatCard from '@/components/StatCard';
import { getDashboardSummary, getChartData } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatPrice } from '@/lib/format';
import { AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function formatCompactRupiah(value) {
  const v = Number(value) || 0;
  if (v >= 1_000_000_000) return `Rp${(v / 1_000_000_000).toFixed(1).replace(/\.0$/, '')}B`;
  if (v >= 1_000_000) return `Rp${(v / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  if (v >= 1_000) return `Rp${(v / 1_000).toFixed(0)}K`;
  return `Rp${v}`;
}

const COLORS = {
  revenue: '#10b981',
  orders: '#818cf8',
  tickets: '#38bdf8',
  sold: '#6366f1',
  remaining: '#1e293b',
  grid: '#1e293b',
  axis: '#64748b',
};

const AXIS_PROPS = {
  stroke: COLORS.axis,
  fontSize: 12,
  tickLine: false,
  axisLine: false,
};

function ChartTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-4 py-3 shadow-xl backdrop-blur">
      <p className="mb-2 text-xs font-semibold text-slate-300">{label}</p>
      <div className="space-y-1.5">
        {payload.map((item) => (
          <div key={item.dataKey} className="flex items-center justify-between gap-6 text-sm">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color || item.fill }} />
              {item.name}
            </span>
            <span className="font-semibold text-white">{currency ? formatPrice(item.value) : Number(item.value).toLocaleString('id-ID')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function renderLegend({ payload }) {
  return (
    <div className="mb-2 flex justify-end gap-4">
      {payload.map((entry) => (
        <span key={entry.value} className="flex items-center gap-2 text-xs text-slate-400">
          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: entry.color }} />
          {entry.value}
        </span>
      ))}
    </div>
  );
}

function ChartCard({ title, subtitle, loading, empty, className = '', children }) {
  return (
    <div className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm ${className}`}>
      <div className="mb-5">
        <h3 className="font-display text-lg text-white">{title}</h3>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      <div className="h-72 w-full">
        {loading ? (
          <div className="h-full w-full animate-pulse rounded-xl bg-slate-800/50" />
        ) : empty ? (
          <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 text-center">
            <p className="text-sm font-medium text-slate-400">No data yet</p>
            <p className="mt-1 text-xs text-slate-600">Data will appear once there are transactions.</p>
          </div>
        ) : (
          children
        )}
      </div>
    </div>
  );
}

export default function OrganizerDashboard() {
  const [summary, setSummary] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadData() {
    const token = getToken();
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const [summaryRes, chartRes] = await Promise.all([getDashboardSummary(token), getChartData(token)]);
      setSummary(summaryRes.data);
      setChartData(chartRes.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  const sold = Number(summary?.total_tickets_sold ?? 0);
  const quota = Number(summary?.total_quota ?? 0);
  const remaining = Math.max(quota - sold, 0);
  const soldPercent = quota > 0 ? Math.round((sold / quota) * 100) : 0;

  const donutData = [
    { name: 'Sold', value: sold, color: COLORS.sold },
    { name: 'Remaining', value: remaining, color: COLORS.remaining },
  ];

  const hasChartData = chartData.length > 0;

  return (
    <>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">Organizer Panel</p>
          <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Performance Summary</h1>
          <p className="mt-2 text-sm text-slate-400">Track your event ticket sales and revenue.</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-2.5 text-sm font-bold text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-50"
        >
          {loading ? 'Loading...' : 'Refresh Data'}
        </button>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard value={loading ? '-' : (summary?.total_events ?? 0)} label="Total events" />
        <StatCard value={loading ? '-' : `${sold}/${quota}`} label="Tickets sold" />
        <StatCard value={loading ? '-' : formatPrice(summary?.total_revenue)} label="Ticket Revenue" />
        <StatCard value={loading ? '-' : (summary?.pending_verification ?? 0)} label="Awaiting verification" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard title="Revenue Trend" subtitle="Last 6 months" loading={loading} empty={!hasChartData} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gradRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.revenue} stopOpacity={0.35} />
                  <stop offset="100%" stopColor={COLORS.revenue} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
              <XAxis dataKey="name" {...AXIS_PROPS} dy={8} />
              <YAxis {...AXIS_PROPS} width={64} tickFormatter={formatCompactRupiah} />
              <Tooltip content={<ChartTooltip currency />} cursor={{ stroke: '#475569', strokeDasharray: '4 4' }} />
              <Area type="monotone" dataKey="pendapatan" name="Revenue" stroke={COLORS.revenue} strokeWidth={2.5} fill="url(#gradRevenue)" dot={false} activeDot={{ r: 5, strokeWidth: 2, stroke: '#0f172a' }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Ticket Capacity" subtitle="Sold compared to total quota" loading={loading} empty={quota === 0}>
          <div className="relative h-full w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} dataKey="value" nameKey="name" innerRadius="68%" outerRadius="90%" startAngle={90} endAngle={-270} paddingAngle={sold > 0 && remaining > 0 ? 3 : 0} stroke="none" cornerRadius={6}>
                  {donutData.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>
                <Tooltip content={<ChartTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-3xl text-white">{soldPercent}%</span>
              <span className="text-xs text-slate-500">
                {sold.toLocaleString('id-ID')} of {quota.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Order & Ticket Volume" subtitle="Comparison of orders and tickets sold per month" loading={loading} empty={!hasChartData} className="lg:col-span-3">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={6} barCategoryGap="25%">
              <CartesianGrid strokeDasharray="3 3" stroke={COLORS.grid} vertical={false} />
              <XAxis dataKey="name" {...AXIS_PROPS} dy={8} />
              <YAxis {...AXIS_PROPS} width={40} allowDecimals={false} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(148, 163, 184, 0.08)' }} />
              <Legend verticalAlign="top" content={renderLegend} />
              <Bar dataKey="pesanan" name="Orders" fill={COLORS.orders} radius={[6, 6, 0, 0]} maxBarSize={36} />
              <Bar dataKey="tiket" name="Tickets Sold" fill={COLORS.tickets} radius={[6, 6, 0, 0]} maxBarSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>
    </>
  );
}
