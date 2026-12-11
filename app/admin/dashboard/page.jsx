'use client';

import { useEffect, useMemo, useState } from 'react';
import StatCard from '@/components/StatCard';
import { getDashboardSummary, getChartData } from '@/lib/api';
import { getToken } from '@/lib/auth';
import { formatPrice } from '@/lib/format';
import { ResponsiveContainer, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#38bdf8', '#8b5cf6', '#ec4899'];

const STATUS_COLORS = {
  paid: '#10b981',
  pending: '#f59e0b',
  waiting_verification: '#38bdf8',
  cancelled: '#ef4444',
  rejected: '#f43f5e',
  expired: '#64748b',
};

const STATUS_LABELS = {
  pending: 'Pending',
  waiting_verification: 'Waiting for Verification',
  paid: 'Paid',
  cancelled: 'Cancelled',
  rejected: 'Rejected',
  expired: 'Expired',
};

const AXIS_PROPS = {
  stroke: '#64748b',
  fontSize: 12,
  tickLine: false,
  axisLine: false,
};

// Rp1.5 B / Rp250 K / Rp2 M (safe for large numbers)
function compactRupiah(value) {
  const n = Number(value) || 0;
  const abs = Math.abs(n);
  const fmt = (x) => x.toFixed(1).replace(/\.0$/, '');
  if (abs >= 1e9) return `Rp${fmt(n / 1e9)} B`;
  if (abs >= 1e6) return `Rp${fmt(n / 1e6)} M`;
  if (abs >= 1e3) return `Rp${fmt(n / 1e3)} K`;
  return `Rp${n}`;
}

const numberID = (v) => Number(v || 0).toLocaleString('id-ID');

const truncate = (s, max = 16) => (typeof s === 'string' && s.length > max ? `${s.slice(0, max)}…` : s);

/* ---------- Small reusable components ---------- */

function ChartTooltip({ active, payload, label, valueFormatter = numberID }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-slate-700 bg-slate-950/95 px-4 py-3 text-xs shadow-xl backdrop-blur">
      {label !== undefined && label !== '' && <p className="mb-2 font-semibold text-slate-200">{label}</p>}
      <div className="space-y-1.5">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-6">
            <span className="flex items-center gap-2 text-slate-400">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: p.color || p.payload?.fill }} />
              {p.name}
            </span>
            <span className="font-semibold text-white">{valueFormatter(p.value)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ChartCard({ title, subtitle, className = '', loading, empty, emptyText, children }) {
  return (
    <div className={`rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm ${className}`}>
      <div className="mb-5">
        <h3 className="font-display text-lg text-white">{title}</h3>
        {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {loading ? (
        <div className="h-72 w-full animate-pulse rounded-xl bg-slate-800/50" />
      ) : empty ? (
        <div className="flex h-72 w-full items-center justify-center rounded-xl border border-dashed border-slate-800">
          <p className="text-sm text-slate-500">{emptyText || 'No data yet.'}</p>
        </div>
      ) : (
        children
      )}
    </div>
  );
}

function DonutChart({ data, centerLabel, getColor }) {
  const total = data.reduce((sum, d) => sum + (Number(d.value) || 0), 0);
  return (
    <div className="flex flex-col gap-5">
      <div className="relative mx-auto h-52 w-full max-w-[260px]">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="65%" outerRadius="95%" paddingAngle={3} stroke="none">
              {data.map((entry, i) => (
                <Cell key={i} fill={getColor(entry, i)} />
              ))}
            </Pie>
            <Tooltip content={<ChartTooltip />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-display text-2xl text-white">{numberID(total)}</span>
          <span className="text-xs text-slate-500">{centerLabel}</span>
        </div>
      </div>

      <ul className="w-full space-y-2.5">
        {data.map((entry, i) => {
          const pct = total ? Math.round(((Number(entry.value) || 0) / total) * 100) : 0;
          return (
            <li key={i} className="flex items-center justify-between gap-3 text-sm">
              <span className="flex min-w-0 items-center gap-2 text-slate-300">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: getColor(entry, i) }} />
                <span className="truncate">{entry.name}</span>
              </span>
              <span className="shrink-0 text-slate-400">
                <span className="font-semibold text-white">{numberID(entry.value)}</span> · {pct}%
              </span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function AdminDashboard() {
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

  const revenueData = summary?.revenue_per_event || [];
  const categoryData = summary?.events_per_category_chart || [];
  const userGrowthData = summary?.user_growth || [];

  const orderStatusData = useMemo(
    () =>
      (summary?.order_status_stats || []).map((item) => ({
        ...item,
        key: item.name,
        name: STATUS_LABELS[item.name] || item.name,
      })),
    [summary],
  );

  return (
    <>
      <div className="mb-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">Admin Panel</p>
          <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Platform Overview</h1>
          <p className="mt-2 text-sm text-slate-400">Monitor ChiNauTIX sales performance, revenue, and growth across the platform.</p>
        </div>
        <button
          onClick={loadData}
          disabled={loading}
          className="flex shrink-0 items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-5 py-2.5 text-sm font-bold text-indigo-300 transition hover:bg-indigo-500/20 disabled:opacity-50"
        >
          {loading ? 'Loading…' : 'Refresh Data'}
        </button>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard value={loading ? '-' : (summary?.total_events ?? 0)} label="Total events" />
        <StatCard value={loading ? '-' : (summary?.total_tickets_sold ?? 0)} label="Tickets sold" />
        <StatCard value={loading ? '-' : (summary?.total_orders ?? 0)} label="Total orders" />
        <StatCard value={loading ? '-' : formatPrice(summary?.total_revenue ?? 0)} label="Transaction value" />
      </div>

      <div className="mb-8 flex flex-col gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-6 shadow-[0_0_15px_rgba(16,185,129,0.15)] sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-emerald-400">Platform revenue</p>
          <p className="mt-1 text-xs text-slate-400">Total service fees earned by ChiNauTIX.</p>
        </div>
        <p className="font-display text-3xl text-emerald-300">{loading ? '-' : formatPrice(summary?.total_admin_revenue ?? 0)}</p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <ChartCard title="Revenue Trend" subtitle="Total transactions vs admin revenue, last 6 months" className="lg:col-span-2" loading={loading} empty={chartData.length === 0} emptyText="No revenue data yet.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradTransaksi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradAdmin" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" {...AXIS_PROPS} />
                <YAxis {...AXIS_PROPS} width={64} tickFormatter={compactRupiah} />
                <Tooltip content={<ChartTooltip valueFormatter={formatPrice} />} cursor={{ stroke: '#475569', strokeDasharray: '4 4' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area type="monotone" dataKey="pendapatan" name="Total Transactions" stroke="#6366f1" strokeWidth={2.5} fill="url(#gradTransaksi)" activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="pendapatan_admin" name="Admin Revenue" stroke="#10b981" strokeWidth={2.5} fill="url(#gradAdmin)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Transaction Status" subtitle="Share of all orders" loading={loading} empty={orderStatusData.length === 0} emptyText="No transaction data yet.">
          <div className="flex min-h-72 items-center">
            <div className="w-full">
              <DonutChart data={orderStatusData} centerLabel="Orders" getColor={(entry, i) => STATUS_COLORS[entry.key] || COLORS[i % COLORS.length]} />
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Order & Ticket Volume" subtitle="Comparison of orders and tickets sold per month" className="lg:col-span-2" loading={loading} empty={chartData.length === 0} emptyText="No sales data yet.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" {...AXIS_PROPS} />
                <YAxis {...AXIS_PROPS} width={40} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Bar dataKey="pesanan" name="Orders" fill="#6366f1" radius={[6, 6, 0, 0]} maxBarSize={32} />
                <Bar dataKey="tiket" name="Tickets Sold" fill="#38bdf8" radius={[6, 6, 0, 0]} maxBarSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="Event Category Distribution" subtitle="Number of events per category" loading={loading} empty={categoryData.length === 0} emptyText="No category data yet.">
          <div className="flex min-h-72 items-center">
            <div className="w-full">
              <DonutChart data={categoryData} centerLabel="Events" getColor={(_, i) => COLORS[i % COLORS.length]} />
            </div>
          </div>
        </ChartCard>

        <ChartCard title="Top 5 Events" subtitle="By total revenue" className="lg:col-span-2" loading={loading} empty={revenueData.length === 0} emptyText="No event revenue data yet.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" {...AXIS_PROPS} tickFormatter={compactRupiah} />
                <YAxis type="category" dataKey="name" {...AXIS_PROPS} fontSize={12} width={130} stroke="#cbd5e1" tickFormatter={(v) => truncate(v, 18)} />
                <Tooltip content={<ChartTooltip valueFormatter={formatPrice} />} cursor={{ fill: 'rgba(148,163,184,0.08)' }} />
                <Bar dataKey="pendapatan" name="Revenue" radius={[0, 6, 6, 0]} barSize={22}>
                  {revenueData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>

        <ChartCard title="New Sign-ups" subtitle="Users and organizers per period" loading={loading} empty={userGrowthData.length === 0} emptyText="No sign-up data yet.">
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={userGrowthData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradUser" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#38bdf8" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#38bdf8" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="gradOrganizer" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" {...AXIS_PROPS} />
                <YAxis {...AXIS_PROPS} width={32} allowDecimals={false} />
                <Tooltip content={<ChartTooltip />} cursor={{ stroke: '#475569', strokeDasharray: '4 4' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
                <Area type="monotone" dataKey="users" name="New Users" stroke="#38bdf8" strokeWidth={2.5} fill="url(#gradUser)" activeDot={{ r: 5 }} />
                <Area type="monotone" dataKey="organizers" name="New Organizers" stroke="#f59e0b" strokeWidth={2.5} fill="url(#gradOrganizer)" activeDot={{ r: 5 }} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </ChartCard>
      </div>
    </>
  );
}
