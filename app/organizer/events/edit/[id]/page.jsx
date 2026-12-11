'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { getEventById, getCategories, getVenues, updateEventWithPoster } from '@/lib/api';
import { getToken } from '@/lib/auth';

const inputClass = 'w-full rounded-lg border border-slate-700 bg-slate-950/50 px-4 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500';
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';

export default function EditEventPage() {
  const router = useRouter();
  const { id } = useParams();

  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const [posterFile, setPosterFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [currentPoster, setCurrentPoster] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    venue_id: '',
    event_date: '',
    start_time: '',
    end_time: '',
  });

  const [artists, setArtists] = useState([{ name: '' }]);

  useEffect(() => {
    const token = getToken();
    if (!token) {
      router.replace('/login');
      return;
    }
    if (!id) return;

    Promise.all([getEventById(id), getCategories(), getVenues()])
      .then(([eventRes, catRes, venRes]) => {
        const ev = eventRes.data;
        setForm({
          title: ev.title || '',
          description: ev.description || '',
          category_id: ev.category_id || '',
          venue_id: ev.venue_id || '',
          event_date: ev.event_date ? ev.event_date.split('T')[0] : '',
          start_time: ev.start_time ? ev.start_time.slice(0, 5) : '',
          end_time: ev.end_time ? ev.end_time.slice(0, 5) : '',
        });

        setCurrentPoster(ev.poster_url || '');

        if (ev.artists && ev.artists.length > 0) {
          setArtists(ev.artists.map((a) => ({ name: a.name })));
        }

        setCategories(catRes.data || []);
        setVenues(venRes.data || []);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [id, router]);

  useEffect(() => {
    if (!posterFile) {
      setPreviewUrl('');
      return;
    }
    const url = URL.createObjectURL(posterFile);
    setPreviewUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [posterFile]);

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFileChange(e) {
    if (e.target.files && e.target.files[0]) {
      setPosterFile(e.target.files[0]);
    }
  }

  function handleArtistChange(index, value) {
    setArtists(artists.map((a, i) => (i === index ? { name: value } : a)));
  }

  function addArtistRow() {
    setArtists([...artists, { name: '' }]);
  }

  function removeArtistRow(index) {
    setArtists(artists.filter((_, i) => i !== index));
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

      const artistNames = artists.filter((a) => a.name.trim()).map((a) => a.name.trim());
      formData.append('artists', JSON.stringify(artistNames));

      if (posterFile) {
        formData.append('poster', posterFile);
      }

      await updateEventWithPoster(token, id, formData);
      router.push('/organizer/homepage');
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  const posterShown = previewUrl || currentPoster;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950 text-white">
      <header className="sticky top-0 z-10 border-b border-slate-800/70 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <Link href="/organizer/homepage" className="font-display text-xl tracking-wide text-white">
            ChiNau<span className="text-indigo-400">TIX</span>
          </Link>
          <Link href="/organizer/homepage" className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-white">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="m15 18-6-6 6-6" />
            </svg>
            Back to Home
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {loading ? (
          <div className="flex h-[50vh] items-center justify-center">
            <p className="text-sm text-slate-400">Loading data...</p>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">Organizer Panel</p>
              <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Edit Event</h1>
              <p className="mt-2 text-sm text-slate-400">Update your concert details.</p>
            </div>

            {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

            <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              <div className="space-y-6 lg:col-span-2">
                <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
                  <h2 className="text-lg font-semibold text-white">Event Information</h2>

                  <div>
                    <label className={labelClass}>Event Title</label>
                    <input type="text" name="title" required value={form.title} onChange={handleChange} className={inputClass} />
                  </div>

                  <div>
                    <label className={labelClass}>Description</label>
                    <textarea name="description" rows={7} value={form.description} onChange={handleChange} className={inputClass} />
                  </div>
                </section>

                <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
                  <div className="mb-4 flex items-center justify-between">
                    <div>
                      <h2 className="text-lg font-semibold text-white">Artist Names</h2>
                      <p className="text-xs text-slate-400">Which artists will perform?</p>
                    </div>
                    <button type="button" onClick={addArtistRow} className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700">
                      + Add Artist
                    </button>
                  </div>

                  {artists.map((artist, index) => (
                    <div key={index} className="mb-3 flex gap-3">
                      <input type="text" placeholder="Artist Name (e.g. Coldplay)" value={artist.name} onChange={(e) => handleArtistChange(index, e.target.value)} className={`flex-1 ${inputClass}`} />
                      <button type="button" onClick={() => removeArtistRow(index)} disabled={artists.length === 1} className="rounded-md bg-red-500/10 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/20 disabled:opacity-30">
                        Delete
                      </button>
                    </div>
                  ))}
                </section>
              </div>

              <div className="space-y-6 lg:col-span-1">
                <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
                  <h2 className="text-lg font-semibold text-white">Poster</h2>

                  <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50">
                    {posterShown ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={posterShown} alt="Event poster" className="h-48 w-full object-cover" />
                    ) : (
                      <div className="flex h-48 items-center justify-center text-sm text-slate-600">No poster yet</div>
                    )}
                  </div>

                  <div>
                    <label className="mb-1.5 block text-xs text-slate-500">Change poster (leave empty to keep it unchanged)</label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleFileChange}
                      className="w-full rounded-lg border border-slate-700 bg-slate-950/50 px-3 py-2 text-xs text-slate-400 file:mr-3 file:rounded-md file:border-0 file:bg-indigo-600 file:px-3 file:py-1.5 file:text-xs file:font-semibold file:text-white hover:file:bg-indigo-500"
                    />
                  </div>
                </section>

                <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
                  <h2 className="text-lg font-semibold text-white">Schedule &amp; Location</h2>

                  <div>
                    <label className={labelClass}>Category</label>
                    <select name="category_id" required value={form.category_id} onChange={handleChange} className={inputClass}>
                      <option value="">Select Category</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Venue</label>
                    <select name="venue_id" required value={form.venue_id} onChange={handleChange} className={inputClass}>
                      <option value="">Select Venue</option>
                      {venues.map((v) => (
                        <option key={v.id} value={v.id}>
                          {v.name} - {v.city}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className={labelClass}>Date</label>
                    <input type="date" name="event_date" required value={form.event_date} onChange={handleChange} className={inputClass} />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className={labelClass}>Start Time</label>
                      <input type="time" name="start_time" value={form.start_time} onChange={handleChange} className={inputClass} />
                    </div>
                    <div>
                      <label className={labelClass}>End Time</label>
                      <input type="time" name="end_time" value={form.end_time} onChange={handleChange} className={inputClass} />
                    </div>
                  </div>
                </section>

                <button
                  type="submit"
                  disabled={saving}
                  className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] disabled:opacity-50"
                >
                  {saving ? 'Saving Changes...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </>
        )}
      </main>

      <style
        dangerouslySetInnerHTML={{
          __html: `.neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }`,
        }}
      />
    </div>
  );
}
