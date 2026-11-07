'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { getCategories, getVenues, createEventWithPoster, createTicketCategory } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function CreateEventPage() {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [posterFile, setPosterFile] = useState(null);

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    venue_id: '',
    event_date: '',
    start_time: '',
    end_time: '',
  });

  // State Tiket
  const [tickets, setTickets] = useState([{ name: 'Reguler', price: '', quota: '' }]);

  useEffect(() => {
    Promise.all([getCategories(), getVenues()])
      .then(([catRes, venRes]) => {
        setCategories(catRes.data || []);
        setVenues(venRes.data || []);
      })
      .catch((err) => setError('Gagal memuat data kategori/venue: ' + err.message));
  }, []);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setPosterFile(e.target.files[0]);
    }
  }

  function handleTicketChange(index, field, value) {
    const newTickets = [...tickets];
    newTickets[index][field] = value;
    setTickets(newTickets);
  }

  function addTicketRow() {
    setTickets([...tickets, { name: '', price: '', quota: '' }]);
  }

  function removeTicketRow(index) {
    const newTickets = tickets.filter((_, i) => i !== index);
    setTickets(newTickets);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const token = getToken();

      // 1. Simpan Event
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('category_id', form.category_id);
      formData.append('venue_id', form.venue_id);
      formData.append('event_date', form.event_date);
      if (form.start_time) formData.append('start_time', form.start_time);
      if (form.end_time) formData.append('end_time', form.end_time);
      if (posterFile) formData.append('poster', posterFile);

      const eventRes = await createEventWithPoster(token, formData);
      const newEventId = eventRes.data.id; // Dapet ID event

      // 2. Simpan Tiket (Looping & Tembak satu per satu pakai newEventId)
      for (const tiket of tickets) {
        if (tiket.name && tiket.price && tiket.quota) {
          await createTicketCategory(token, newEventId, {
            name: tiket.name,
            price: Number(tiket.price),
            quota: Number(tiket.quota),
          });
        }
      }

      router.push('/organizer/homepage');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <DashboardShell role="organizer" title="Buat Event Baru" subtitle="Isi detail konser yang ingin kamu adakan">
      <div className="max-w-2xl pb-10">
        {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Event</label>
            <input
              type="text"
              name="title"
              required
              value={form.title}
              onChange={handleChange}
              placeholder="Contoh: Konser Coldplay Jakarta"
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Poster Event (Opsional)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-400 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Deskripsi</label>
            <textarea
              name="description"
              rows={3}
              value={form.description}
              onChange={handleChange}
              placeholder="Jelaskan tentang konser ini..."
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Kategori Event</label>
              <select name="category_id" required value={form.category_id} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500">
                <option value="">Pilih Kategori</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Venue (Lokasi)</label>
              <select name="venue_id" required value={form.venue_id} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500">
                <option value="">Pilih Venue</option>
                {venues.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.name} - {v.city}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Tanggal</label>
              <input type="date" name="event_date" required value={form.event_date} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Jam Mulai</label>
              <input type="time" name="start_time" value={form.start_time} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Jam Selesai</label>
              <input type="time" name="end_time" value={form.end_time} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500" />
            </div>
          </div>

          {/* SECTION KATEGORI TIKET */}
          <div className="mt-8 border-t border-slate-700 pt-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-medium text-white">Kategori Tiket & Harga</h3>
                <p className="text-xs text-slate-400">Tentukan jenis tiket (VIP, Reguler, dll) beserta harganya.</p>
              </div>
              <button type="button" onClick={addTicketRow} className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700">
                + Tambah Tiket
              </button>
            </div>

            {tickets.map((tiket, index) => (
              <div key={index} className="mb-3 grid grid-cols-1 sm:grid-cols-12 gap-3 rounded-xl border border-slate-700 bg-slate-800/50 p-4">
                <div className="sm:col-span-4">
                  <label className="block text-xs text-slate-400 mb-1">Nama Tiket</label>
                  <input
                    type="text"
                    required
                    placeholder="Cth: VIP"
                    value={tiket.name}
                    onChange={(e) => handleTicketChange(index, 'name', e.target.value)}
                    className="w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs text-slate-400 mb-1">Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    placeholder="Cth: 500000"
                    value={tiket.price}
                    onChange={(e) => handleTicketChange(index, 'price', e.target.value)}
                    className="w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs text-slate-400 mb-1">Kuota</label>
                  <input
                    type="number"
                    required
                    placeholder="Cth: 100"
                    value={tiket.quota}
                    onChange={(e) => handleTicketChange(index, 'quota', e.target.value)}
                    className="w-full rounded-md border border-slate-600 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="sm:col-span-2 flex items-end">
                  <button type="button" onClick={() => removeTicketRow(index)} disabled={tickets.length === 1} className="w-full rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400 hover:bg-red-500/20 disabled:opacity-30">
                    Hapus
                  </button>
                </div>
              </div>
            ))}
          </div>

          <button type="submit" disabled={loading} className="mt-6 w-full rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50">
            {loading ? 'Menyimpan Event & Tiket...' : 'Simpan & Ajukan Persetujuan Admin'}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
