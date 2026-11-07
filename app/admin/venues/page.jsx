'use client';

import { useState } from 'react';
import DashboardShell from '@/components/DashboardShell';
import { createVenue } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function ManageVenues() {
  const [form, setForm] = useState({
    name: '',
    address: '',
    city: '',
    province: '',
    capacity: '',
  });
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [loading, setLoading] = useState(false);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setMsg({ type: '', text: '' });

    try {
      const token = getToken();
      await createVenue(token, form);

      setMsg({ type: 'success', text: 'Venue berhasil ditambahkan! Sekarang organizer sudah bisa memilihnya.' });
      // Reset form setelah sukses
      setForm({ name: '', address: '', city: '', province: '', capacity: '' });
    } catch (err) {
      setMsg({ type: 'error', text: err.message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="admin" title="Kelola Venue" subtitle="Tambahkan lokasi baru untuk event konser">
      <div className="max-w-2xl">
        {msg.text && <div className={`mb-6 rounded-2xl border px-5 py-4 text-sm ${msg.type === 'success' ? 'border-emerald-500/20 bg-emerald-500/10 text-emerald-400' : 'border-red-500/20 bg-red-500/10 text-red-400'}`}>{msg.text}</div>}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Nama Venue</label>
            <input
              type="text"
              name="name"
              required
              value={form.name}
              onChange={handleChange}
              placeholder="Contoh: Gelora Bung Karno"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Alamat Lengkap</label>
            <textarea
              name="address"
              required
              rows={2}
              value={form.address}
              onChange={handleChange}
              placeholder="Jl. Pintu Satu Senayan..."
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Kota</label>
              <input
                type="text"
                name="city"
                required
                value={form.city}
                onChange={handleChange}
                placeholder="Jakarta Pusat"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Provinsi</label>
              <input
                type="text"
                name="province"
                value={form.province}
                onChange={handleChange}
                placeholder="DKI Jakarta"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Kapasitas</label>
              <input
                type="number"
                name="capacity"
                value={form.capacity}
                onChange={handleChange}
                placeholder="77000"
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="w-full rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50">
            {loading ? 'Menyimpan...' : 'Tambah Venue'}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
