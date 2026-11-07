'use client';

import DashboardShell from '@/components/DashboardShell';

const orders = [
  {
    code: 'CG-2026-001',
    buyer: 'Angela',
    event: 'Concert Event',
    ticket: 2,
    amount: 500000,
    status: 'paid',
  },
  {
    code: 'CG-2026-002',
    buyer: 'Chika',
    event: 'Music Festival',
    ticket: 1,
    amount: 250000,
    status: 'pending',
  },
];

export default function AdminOrdersPage() {
  return (
    <DashboardShell role="admin" title="Pesanan" subtitle="Pantau seluruh transaksi pemesanan tiket">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Stat title="Total Pesanan" value="128" />
        <Stat title="Pending" value="12" />
        <Stat title="Berhasil" value="104" />
        <Stat title="Dibatalkan" value="12" />
      </div>

      <div className="mt-8 overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50">
        <div className="border-b border-slate-800 px-5 py-4">
          <h2 className="font-display text-lg text-white">Daftar Pesanan</h2>
        </div>

        <div className="divide-y divide-slate-800">
          {orders.map((order) => (
            <div key={order.code} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium text-white">{order.code}</p>

                <p className="mt-1 text-xs text-slate-500">
                  {order.buyer} · {order.event}
                </p>
              </div>

              <div className="flex items-center gap-5">
                <div className="text-right">
                  <p className="text-sm text-white">{order.ticket} tiket</p>

                  <p className="text-xs text-slate-500">Rp {order.amount.toLocaleString('id-ID')}</p>
                </div>

                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-[10px] text-emerald-400">{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardShell>
  );
}

function Stat({ title, value }) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-5">
      <p className="text-xs text-slate-500">{title}</p>
      <p className="mt-2 font-display text-2xl text-white">{value}</p>
    </div>
  );
}
