'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import DashboardShell from '@/components/DashboardShell';
import { getEventById, getCategories, getVenues, updateEventWithPoster } from '@/lib/api';
import { getToken } from '@/lib/auth';

export default function EditEventPage() {
  const router = useRouter();
  const { id } = useParams();

  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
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

  useEffect(() => {
    const token = getToken();
    if (!token || !id) return;

    // Tarik data event lama, kategori, dan venue
    Promise.all([getEventById(id), getCategories(), getVenues()])
      .then(([eventRes, catRes, venRes]) => {
        const ev = eventRes.data;
        setForm({
          title: ev.title || '',
          description: ev.description || '',
          category_id: ev.category_id || '',
          venue_id: ev.venue_id || '',
          event_date: ev.event_date ? ev.event_date.split('T')[0] : '',
          start_time: ev.start_time || '',
          end_time: ev.end_time || '',
        });
        setCategories(catRes.data || []);
        setVenues(venRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setPosterFile(e.target.files[0]);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSaving(true);

    try {
      const token = getToken();

      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('category_id', form.category_id);
      formData.append('venue_id', form.venue_id);
      formData.append('event_date', form.event_date);
      if (form.start_time) formData.append('start_time', form.start_time);
      if (form.end_time) formData.append('end_time', form.end_time);

      // Hanya kirim file kalau user milih gambar baru
      if (posterFile) {
        formData.append('poster', posterFile);
      }

      await updateEventWithPoster(token, id, formData);
      router.push('/organizer/homepage');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading)
    return (
      <DashboardShell role="organizer">
        <p className="p-10 text-center">Memuat data...</p>
      </DashboardShell>
    );

  return (
    <DashboardShell role="organizer" title="Edit Event" subtitle="Perbarui detail konser kamu">
      <div className="max-w-2xl pb-10">
        {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/50 p-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Judul Event</label>
            <input type="text" name="title" required value={form.title} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500" />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Ganti Poster (Biarkan kosong jika tidak ingin diubah)</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-400 file:mr-4 file:rounded-md file:border-0 file:bg-indigo-600 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-indigo-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Deskripsi</label>
            <textarea name="description" rows={3} value={form.description} onChange={handleChange} className="w-full rounded-lg border border-slate-700 bg-slate-800 px-4 py-2.5 text-white outline-none focus:border-indigo-500" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Kategori</label>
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
              <label className="block text-sm font-medium text-slate-300 mb-1.5">Venue</label>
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

          <button type="submit" disabled={saving} className="mt-6 w-full rounded-lg bg-indigo-600 py-3 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:opacity-50">
            {saving ? 'Menyimpan Perubahan...' : 'Simpan Perubahan'}
          </button>
        </form>
      </div>
    </DashboardShell>
  );
}
