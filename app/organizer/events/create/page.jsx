'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { getCategories, getVenues, createEventWithPoster, createTicketCategory, createVenue } from '@/lib/api';
import { getToken, getUser } from '@/lib/auth';

const inputClass = 'w-full rounded-lg border border-slate-700 bg-slate-950/50 px-4 py-2.5 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500';
const smallInputClass = 'w-full rounded-md border border-slate-600 bg-slate-950/50 px-3 py-2 text-sm text-white outline-none transition focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500';
const labelClass = 'mb-1.5 block text-sm font-medium text-slate-300';

export default function CreateEventPage() {
  const router = useRouter();

  const [checking, setChecking] = useState(true);
  const [categories, setCategories] = useState([]);
  const [venues, setVenues] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [isVenueModalOpen, setIsVenueModalOpen] = useState(false);
  const [venueForm, setVenueForm] = useState({ name: '', address: '', city: '', province: '', capacity: '' });
  const [savingVenue, setSavingVenue] = useState(false);
  const [venueError, setVenueError] = useState('');

  const [posterFile, setPosterFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');

  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    venue_id: '',
    event_date: '',
    start_time: '',
    end_time: '',
  });

  const [tickets, setTickets] = useState([{ name: 'Regular', price: '', quota: '' }]);
  const [artists, setArtists] = useState([{ name: '' }]);

  useEffect(() => {
    const token = getToken();
    const user = getUser();

    if (!token || !user || user.role !== 'organizer') {
      router.replace('/login');
      return;
    }

    setChecking(false);

    Promise.all([getCategories(), getVenues()])
      .then(([catRes, venRes]) => {
        setCategories(catRes.data || []);
        setVenues(venRes.data || []);
      })
      .catch((err) => setError('Failed to load category/venue data: ' + err.message));
  }, [router]);

  // Poster preview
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
    if (e.target.files && e.target.files[0]) setPosterFile(e.target.files[0]);
  }

  function handleTicketChange(index, field, value) {
    setTickets(tickets.map((t, i) => (i === index ? { ...t, [field]: value } : t)));
  }
  function addTicketRow() {
    setTickets([...tickets, { name: '', price: '', quota: '' }]);
  }
  function removeTicketRow(index) {
    setTickets(tickets.filter((_, i) => i !== index));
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

  // --- SAVE NEW VENUE FUNCTION ---
  async function handleSaveVenue(e) {
    e.preventDefault();
    setSavingVenue(true);
    setVenueError('');
    const token = getToken();
    try {
      const res = await createVenue(token, venueForm);
      const newVenue = res.data;

      // Add it to the dropdown list & select it right away
      setVenues((prev) => [newVenue, ...prev]);
      setForm((prev) => ({ ...prev, venue_id: newVenue.id }));

      // Close the modal & reset the form
      setIsVenueModalOpen(false);
      setVenueForm({ name: '', address: '', city: '', province: '', capacity: '' });
    } catch (err) {
      setVenueError(err.message || 'Failed to add venue');
    } finally {
      setSavingVenue(false);
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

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
      if (posterFile) formData.append('poster', posterFile);

      const artistNames = artists.filter((a) => a.name.trim()).map((a) => a.name.trim());
      if (artistNames.length > 0) formData.append('artists', JSON.stringify(artistNames));

      const eventRes = await createEventWithPoster(token, formData);
      const newEventId = eventRes.data.id;

      for (const tiket of tickets) {
        if (tiket.name && tiket.price && tiket.quota) {
          await createTicketCategory(token, newEventId, {
            name: tiket.name,
            price: Number(tiket.price),
            quota: Number(tiket.quota),
          });
        }
      }

      router.push('/organizer/events');
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  if (checking) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <p className="text-sm text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full text-white">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <p className="neon-text-biru text-sm font-medium uppercase tracking-widest text-indigo-400">Organizer Panel</p>
          <h1 className="neon-text-biru mt-1 font-display text-3xl tracking-wide text-white">Create New Event</h1>
          <p className="mt-2 text-sm text-slate-400">Fill in the details of the concert or show you want to hold.</p>
        </div>

        <Link href="/organizer/events" className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/50 px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 18-6-6 6-6" />
          </svg>
          Back
        </Link>
      </div>

      {error && <div className="mb-6 rounded-2xl border border-red-500/20 bg-red-500/10 px-5 py-4 text-sm text-red-400">{error}</div>}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <section className="space-y-5 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-white">Event Information</h2>

            <div>
              <label className={labelClass}>Event Title</label>
              <input type="text" name="title" required value={form.title} onChange={handleChange} placeholder="Example: Coldplay Jakarta Concert / Jakarta Orchestra" className={inputClass} />
            </div>

            <div>
              <label className={labelClass}>Description</label>
              <textarea name="description" rows={7} value={form.description} onChange={handleChange} placeholder="Describe this concert or show..." className={inputClass} />
            </div>
          </section>

          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Artist / Performer Names</h2>
                <p className="text-xs text-slate-400">Which artists, orchestras, or conductors will perform?</p>
              </div>
              <button type="button" onClick={addArtistRow} className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700">
                + Add Performer
              </button>
            </div>

            {artists.map((artist, index) => (
              <div key={index} className="mb-3 flex gap-3">
                <input type="text" placeholder="Artist / Orchestra / Conductor Name" value={artist.name} onChange={(e) => handleArtistChange(index, e.target.value)} className={`flex-1 ${inputClass}`} />
                <button type="button" onClick={() => removeArtistRow(index)} disabled={artists.length === 1} className="rounded-md bg-red-500/10 px-4 py-2 text-sm text-red-400 transition hover:bg-red-500/20 disabled:opacity-30">
                  Delete
                </button>
              </div>
            ))}
          </section>
          <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-semibold text-white">Ticket Categories &amp; Pricing</h2>
                <p className="text-xs text-slate-400">Define the ticket types (VIP, Regular, Festival, etc.) and their prices.</p>
              </div>
              <button type="button" onClick={addTicketRow} className="rounded-md bg-slate-800 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-slate-700">
                + Add Ticket
              </button>
            </div>

            {tickets.map((tiket, index) => (
              <div key={index} className="mb-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-700 bg-slate-800/40 p-4 sm:grid-cols-12">
                <div className="sm:col-span-4">
                  <label className="mb-1 block text-xs text-slate-400">Ticket Name</label>
                  <input type="text" required placeholder="e.g. VIP / Regular" value={tiket.name} onChange={(e) => handleTicketChange(index, 'name', e.target.value)} className={smallInputClass} />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs text-slate-400">Price (Rp)</label>
                  <input type="number" required min="0" placeholder="e.g. 500000" value={tiket.price} onChange={(e) => handleTicketChange(index, 'price', e.target.value)} className={smallInputClass} />
                </div>
                <div className="sm:col-span-3">
                  <label className="mb-1 block text-xs text-slate-400">Quota</label>
                  <input type="number" required min="1" placeholder="e.g. 100" value={tiket.quota} onChange={(e) => handleTicketChange(index, 'quota', e.target.value)} className={smallInputClass} />
                </div>
                <div className="flex items-end sm:col-span-2">
                  <button type="button" onClick={() => removeTicketRow(index)} disabled={tickets.length === 1} className="w-full rounded-md bg-red-500/10 px-3 py-2 text-sm text-red-400 transition hover:bg-red-500/20 disabled:opacity-30">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </section>
        </div>

        <div className="space-y-6 lg:col-span-1">
          <section className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900/60 p-6 backdrop-blur-sm">
            <h2 className="text-lg font-semibold text-white">Poster</h2>

            <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950/50">
              {previewUrl ? <img src={previewUrl} alt="Poster preview" className="h-48 w-full object-cover" /> : <div className="flex h-48 items-center justify-center text-sm text-slate-600">No poster yet</div>}
            </div>

            <div>
              <label className="mb-1.5 block text-xs text-slate-500">Event poster (optional)</label>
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
              <label className={labelClass}>Event Category</label>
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
              <div className="mb-1.5 flex items-center justify-between">
                <label className="text-sm font-medium text-slate-300">Venue (Location)</label>
                <button
                  type="button"
                  onClick={() => {
                    setVenueError('');
                    setIsVenueModalOpen(true);
                  }}
                  className="text-xs font-bold text-indigo-400 hover:text-indigo-300"
                >
                  + Add Venue
                </button>
              </div>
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
            disabled={loading}
            className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white shadow-[0_0_15px_rgba(99,102,241,0.4)] transition hover:bg-indigo-500 hover:shadow-[0_0_25px_rgba(99,102,241,0.6)] disabled:opacity-50"
          >
            {loading ? 'Saving Event & Tickets...' : 'Save & Request Admin Approval'}
          </button>
        </div>
      </form>

      {isVenueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 shadow-2xl">
            <h3 className="font-display text-xl text-white mb-4">Add New Venue</h3>
            <form onSubmit={handleSaveVenue} className="space-y-4">
              <div>
                <label className={labelClass}>Venue Name</label>
                <input type="text" required value={venueForm.name} onChange={(e) => setVenueForm({ ...venueForm, name: e.target.value })} placeholder="e.g. Gelora Bung Karno" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Address</label>
                <input type="text" required value={venueForm.address} onChange={(e) => setVenueForm({ ...venueForm, address: e.target.value })} placeholder="e.g. Jl. Pintu Satu Senayan" className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelClass}>City</label>
                  <input type="text" required value={venueForm.city} onChange={(e) => setVenueForm({ ...venueForm, city: e.target.value })} placeholder="e.g. Central Jakarta" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Province</label>
                  <input type="text" value={venueForm.province} onChange={(e) => setVenueForm({ ...venueForm, province: e.target.value })} placeholder="e.g. DKI Jakarta" className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Capacity</label>
                <input type="number" value={venueForm.capacity} onChange={(e) => setVenueForm({ ...venueForm, capacity: e.target.value })} placeholder="e.g. 50000" className={inputClass} />
              </div>
              {venueError && <div className="rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3 text-xs text-red-400">{venueError}</div>}
              <div className="mt-6 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setVenueError('');
                    setIsVenueModalOpen(false);
                  }}
                  disabled={savingVenue}
                  className="rounded-lg px-4 py-2 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white disabled:opacity-50"
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingVenue} className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50">
                  {savingVenue ? 'Saving...' : 'Save Venue'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style dangerouslySetInnerHTML={{ __html: `.neon-text-biru { text-shadow: 0 0 10px rgba(99,102,241,0.6); }` }} />
    </div>
  );
}
