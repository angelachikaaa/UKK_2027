import Link from 'next/link';
import Navbar from '@/components/Navbar';
import EventCard from '@/components/EventCard';
import FeaturedHero from '@/components/FeaturedHero';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import { getEvents, getCategories } from '@/lib/api';

async function safeGetEvents() {
  try {
    const res = await getEvents();
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}

async function safeGetCategories() {
  try {
    const res = await getCategories();
    return Array.isArray(res.data) ? res.data : [];
  } catch {
    return [];
  }
}

export default async function LandingPage() {
  const [events, categories] = await Promise.all([safeGetEvents(), safeGetCategories()]);

  const featuredEvents = events.slice(0, 6);
  const hasEvents = events.length > 0;
  const hasCategories = categories.length > 0;

  const displayCategories = categories.slice(0, 4);
  const artists = ['LANY', 'Taylor Swift', 'The 1975', 'Coldplay', 'Bruno Mars', 'Billie Eilish', 'Paramore', 'Arctic Monkeys', 'NIKI', 'The Weeknd'];

  return (
    <main className="relative min-h-screen bg-slate-950 text-white selection:bg-indigo-500/30 overflow-x-hidden">
      {/* ================= BACKGROUND NEON GLOBAL (BIRU/INDIGO) ================= */}
      <div className="pointer-events-none fixed inset-0 z-0 flex justify-center">
        {/* Grid Pattern Tipis */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#4f46e51a_1px,transparent_1px),linear-gradient(to_bottom,#4f46e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)]"></div>

        {/* Pendaran Biru */}
        <div className="absolute top-0 left-1/4 h-[600px] w-[600px] -translate-x-1/2 rounded-full bg-indigo-600/20 blur-[130px]" />
        <div className="absolute top-1/3 right-0 h-[500px] w-[500px] translate-x-1/3 rounded-full bg-blue-600/10 blur-[120px]" />
        <div className="absolute bottom-0 left-0 h-[700px] w-[700px] -translate-x-1/3 rounded-full bg-violet-600/15 blur-[150px]" />
      </div>

      {/* KONTEN UTAMA */}
      <div className="relative z-10">
        <Navbar />

        {/* =========================================================
            HERO SECTION
        ========================================================= */}
        <section className="relative overflow-hidden border-b border-indigo-500/20">
          <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 pb-20 pt-16 lg:grid-cols-[1fr_0.9fr] lg:gap-16 lg:pb-24 lg:pt-20">
            <div>
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-indigo-400/30 bg-indigo-500/10 px-4 py-2 text-xs font-medium text-indigo-300 shadow-[0_0_15px_rgba(99,102,241,0.2)]">
                <span className="h-2 w-2 rounded-full bg-indigo-400 animate-pulse" />
                Platform tiket konser & festival
              </div>

              <h1 className="max-w-3xl font-display text-5xl leading-[0.95] tracking-wide text-white sm:text-6xl lg:text-7xl">
                TEMUKAN
                <br />
                {/* NEON BIRU */}
                <span className="text-white neon-konser-biru">KONSER</span>
                <br />
                FAVORITMU.
              </h1>

              <p className="mt-7 max-w-xl text-base leading-7 text-slate-400 sm:text-lg">Cari event, pilih tiket, lakukan pembayaran, dan simpan e-ticket kamu dalam satu tempat.</p>

              <div className="mt-8 flex max-w-xl items-center rounded-2xl border border-indigo-500/30 bg-slate-900/50 p-2 shadow-[0_0_20px_rgba(99,102,241,0.15)] backdrop-blur-md">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="11" cy="11" r="7" />
                    <path d="m20 20-4-4" />
                  </svg>
                </div>
                <input type="text" placeholder="Cari konser, artis, atau kota..." className="min-w-0 flex-1 bg-transparent px-3 text-sm text-white outline-none placeholder:text-slate-500" />
                <a href="#events" className="shrink-0 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-500 hover:shadow-[0_0_15px_rgba(99,102,241,0.8)]">
                  Cari
                </a>
              </div>

              {hasCategories && (
                <div className="mt-6 flex flex-wrap gap-2">
                  {displayCategories.map((category) => (
                    <a
                      key={category.id}
                      href={`#category-${category.id}`}
                      className="rounded-full border border-slate-700 bg-slate-900/70 px-4 py-2 text-xs text-slate-400 transition hover:border-indigo-500/50 hover:text-indigo-300 hover:shadow-[0_0_10px_rgba(99,102,241,0.3)]"
                    >
                      {category.name}
                    </a>
                  ))}
                </div>
              )}
            </div>

            <div className="relative">
              <FeaturedHero events={events} />
            </div>
          </div>
        </section>

        {/* STATS */}
        <AnimateOnScroll delay={100}>
          <section className="border-b border-indigo-500/20 bg-slate-900/30 backdrop-blur-sm">
            <div className="mx-auto grid max-w-7xl grid-cols-2 sm:grid-cols-4">
              <div className="border-b border-r border-indigo-500/10 px-6 py-7 text-center sm:border-b-0">
                <div className="font-display text-2xl text-white neon-text-biru">{events.length}</div>
                <p className="mt-1 text-xs text-slate-500">Event tersedia</p>
              </div>
              <div className="border-b border-indigo-500/10 px-6 py-7 text-center sm:border-b-0 sm:border-r">
                <div className="font-display text-2xl text-white neon-text-biru">{categories.length}</div>
                <p className="mt-1 text-xs text-slate-500">Kategori event</p>
              </div>
              <div className="border-r border-indigo-500/10 px-6 py-7 text-center">
                <div className="font-display text-2xl text-indigo-400 neon-text-biru">E-Ticket</div>
                <p className="mt-1 text-xs text-slate-500">Digital</p>
              </div>
              <div className="px-6 py-7 text-center">
                <div className="font-display text-2xl text-white neon-text-biru">24/7</div>
                <p className="mt-1 text-xs text-slate-500">Akses platform</p>
              </div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* MARQUEE */}
        <section className="relative overflow-hidden border-b border-indigo-500/20 bg-slate-950/80 py-12">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-32 bg-gradient-to-r from-slate-950 to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-32 bg-gradient-to-l from-slate-950 to-transparent" />
          <div className="mb-6 text-center relative z-20">
            <p className="text-xs font-semibold uppercase tracking-[0.4em] text-indigo-500 neon-text-biru">Top Artists on ConcertGo</p>
          </div>
          <div className="relative flex w-[200%] animate-marquee-slow items-center gap-12 whitespace-nowrap z-0">
            {[...artists, ...artists].map((artist, index) => (
              <div key={index} className="flex items-center gap-12">
                <span className="font-display text-3xl font-bold tracking-widest text-indigo-300 uppercase neon-text-biru sm:text-4xl">{artist}</span>
                <span className="h-2 w-2 rounded-full bg-indigo-400 shadow-[0_0_10px_rgba(129,140,248,0.8)]" />
              </div>
            ))}
          </div>
        </section>

        {/* EVENTS */}
        <AnimateOnScroll delay={100}>
          <section id="events" className="mx-auto max-w-7xl px-6 py-20">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400 neon-text-biru">Explore</p>
                <h2 className="mt-2 font-display text-3xl tracking-wide text-white sm:text-4xl">EVENT TERBARU</h2>
                <p className="mt-2 text-sm text-slate-500">Temukan konser dan event yang ingin kamu datangi.</p>
              </div>
              {hasEvents && <span className="text-sm text-slate-500">{events.length} event tersedia</span>}
            </div>
            {hasEvents ? (
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredEvents.map((event) => (
                  <EventCard key={event.id} event={event} />
                ))}
              </div>
            ) : (
              <div className="mt-10 overflow-hidden rounded-3xl border border-dashed border-slate-700 bg-slate-900/40">
                <div className="px-6 py-16 text-center sm:px-12">
                  <h3 className="mt-6 font-display text-2xl tracking-wide text-white">BELUM ADA EVENT</h3>
                  <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-500">Concert yang sudah ditambahkan oleh organizer akan otomatis muncul di halaman ini.</p>
                </div>
              </div>
            )}
          </section>
        </AnimateOnScroll>

        {/* KATEGORI */}
        <AnimateOnScroll delay={100}>
          <section id="kategori" className="border-y border-indigo-500/20 bg-slate-900/30">
            <div className="mx-auto max-w-7xl px-6 py-20">
              <div className="text-center">
                <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400 neon-text-biru">Explore</p>
                <h2 className="mt-2 font-display text-3xl tracking-wide text-white">KATEGORI EVENT</h2>
                <p className="mx-auto mt-3 max-w-lg text-sm text-slate-500">Pilih kategori untuk menemukan event yang sesuai dengan musik favoritmu.</p>
              </div>
              {hasCategories ? (
                <div className="mx-auto mt-10 flex max-w-5xl flex-wrap justify-center gap-4">
                  {displayCategories.map((category) => (
                    <a
                      id={`category-${category.id}`}
                      key={category.id}
                      href="#events"
                      className="group relative w-full overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/70 p-6 text-center transition duration-300 hover:-translate-y-1 hover:border-indigo-500/50 hover:shadow-[0_0_20px_rgba(99,102,241,0.2)] sm:w-[calc(50%-0.5rem)] lg:w-[calc(25%-0.75rem)]"
                    >
                      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-indigo-600/10 blur-2xl transition group-hover:bg-indigo-600/30" />
                      <div className="relative">
                        <h3 className="font-display text-xl tracking-wide text-white transition group-hover:text-indigo-300">{category.name}</h3>
                        {category.description && <p className="mt-2 line-clamp-2 text-xs leading-5 text-slate-500">{category.description}</p>}
                        <div className="mt-5 text-xs font-medium text-indigo-400">Lihat event →</div>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div className="mx-auto mt-10 max-w-5xl rounded-3xl border border-dashed border-slate-700 bg-slate-950/50 px-6 py-12 text-center">
                  <p className="text-sm text-slate-500">Kategori event akan muncul di sini.</p>
                </div>
              )}
            </div>
          </section>
        </AnimateOnScroll>

        {/* CARA KERJA */}
        <AnimateOnScroll delay={100}>
          <section id="cara-kerja" className="mx-auto max-w-7xl px-6 py-20">
            <div className="text-center">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400 neon-text-biru">Simple & Easy</p>
              <h2 className="mt-2 font-display text-3xl tracking-wide text-white sm:text-4xl">CARA BELI TIKET</h2>
            </div>
            <div className="mt-12 grid gap-5 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 hover:border-indigo-500/30 transition">
                <span className="font-display text-4xl text-indigo-500/30">01</span>
                <h3 className="mt-5 text-lg font-semibold text-white">Pilih Event</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Cari konser atau festival yang ingin kamu datangi.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 hover:border-indigo-500/30 transition">
                <span className="font-display text-4xl text-indigo-500/30">02</span>
                <h3 className="mt-5 text-lg font-semibold text-white">Pilih Tiket</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Pilih kategori tiket dan jumlah tiket yang kamu inginkan.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/50 p-7 hover:border-indigo-500/30 transition">
                <span className="font-display text-4xl text-indigo-500/30">03</span>
                <h3 className="mt-5 text-lg font-semibold text-white">Bayar & Dapatkan E-Ticket</h3>
                <p className="mt-2 text-sm leading-6 text-slate-500">Selesaikan pembayaran dan dapatkan tiket digitalmu.</p>
              </div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* WHY CONCERTGO */}
        <AnimateOnScroll delay={100}>
          <section className="border-y border-indigo-500/20 bg-slate-900/30">
            <div className="mx-auto max-w-7xl px-6 py-20">
              <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400 neon-text-biru">ConcertGo</p>
                  <h2 className="mt-3 font-display text-4xl leading-tight tracking-wide text-white">
                    SEMUA YANG KAMU BUTUHKAN UNTUK<span className="text-indigo-400 neon-text-biru"> NONTON.</span>
                  </h2>
                  <p className="mt-5 max-w-md text-sm leading-6 text-slate-500">Dari menemukan event sampai mendapatkan e-ticket, semuanya dibuat sederhana agar kamu bisa fokus menikmati konser.</p>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-400">01</div>
                    <h3 className="mt-5 font-medium text-white">Pembayaran</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Proses pembayaran dan verifikasi dilakukan melalui sistem ConcertGo.</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-400">02</div>
                    <h3 className="mt-5 font-medium text-white">E-Ticket</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Tiket digital dapat diakses setelah proses pembelian selesai.</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-400">03</div>
                    <h3 className="mt-5 font-medium text-white">Praktis</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Temukan event dan lakukan pemesanan dari satu platform.</p>
                  </div>
                  <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-6">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500/10 text-sm font-bold text-indigo-400">04</div>
                    <h3 className="mt-5 font-medium text-white">Beragam Event</h3>
                    <p className="mt-2 text-sm leading-6 text-slate-500">Concert dan festival baru akan muncul seiring bertambahnya event di platform.</p>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* FAQ */}
        <AnimateOnScroll delay={100}>
          <section className="mx-auto max-w-4xl px-6 py-20">
            <div className="text-center mb-12">
              <p className="text-xs font-medium uppercase tracking-[0.25em] text-indigo-400 neon-text-biru">FAQ</p>
              <h2 className="mt-2 font-display text-3xl tracking-wide text-white">Pertanyaan Umum</h2>
            </div>
            <div className="space-y-4">
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 hover:border-indigo-500/30 transition">
                <h3 className="text-lg font-semibold text-white">Bagaimana cara membeli tiket?</h3>
                <p className="mt-2 text-sm text-slate-400">Pilih event favoritmu, tentukan kategori tiket dan jumlahnya, lalu selesaikan pembayaran sesuai instruksi yang diberikan.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 hover:border-indigo-500/30 transition">
                <h3 className="text-lg font-semibold text-white">Apakah e-ticket bisa digunakan langsung?</h3>
                <p className="mt-2 text-sm text-slate-400">Tentu. E-Ticket yang berisi QR Code akan dikirimkan ke akunmu setelah pembayaran diverifikasi oleh admin. Tunjukkan QR Code tersebut di pintu masuk venue.</p>
              </div>
              <div className="rounded-2xl border border-slate-800 bg-slate-900/40 p-6 hover:border-indigo-500/30 transition">
                <h3 className="text-lg font-semibold text-white">Bagaimana jika saya belum menerima tiket?</h3>
                <p className="mt-2 text-sm text-slate-400">Pastikan status pesanan di dashboard sudah "Lunas". Proses verifikasi manual oleh admin biasanya memakan waktu maksimal 1x24 jam pada hari kerja.</p>
              </div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* FINAL CTA */}
        <AnimateOnScroll delay={100}>
          <section className="px-6 pb-20">
            <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-indigo-500/30 bg-gradient-to-br from-indigo-900/40 via-slate-950 to-blue-900/20 px-6 py-16 text-center sm:px-10 shadow-[0_0_50px_rgba(99,102,241,0.15)]">
              <div className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-96 -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-600/20 blur-3xl" />
              <div className="relative">
                <p className="text-xs font-medium uppercase tracking-[0.3em] text-indigo-300">ConcertGo</p>
                <h2 className="mx-auto mt-4 max-w-3xl font-display text-4xl leading-tight tracking-wide text-white sm:text-5xl">
                  SIAP MENEMUKAN
                  <br />
                  KONSER FAVORITMU?
                </h2>
                <p className="mx-auto mt-5 max-w-lg text-sm leading-6 text-slate-400">Daftarkan dirimu sekarang dan mulai jelajahi berbagai event konser menarik di sekitarmu.</p>
                <div className="mt-8 flex justify-center gap-4">
                  <Link href="/register" className="inline-flex rounded-full bg-indigo-600 px-8 py-3.5 text-sm font-bold text-white transition hover:bg-indigo-500 hover:shadow-[0_0_20px_rgba(99,102,241,0.6)]">
                    Daftar Gratis
                  </Link>
                  <Link href="/login" className="inline-flex rounded-full border border-slate-700 bg-slate-900/50 px-8 py-3.5 text-sm font-bold text-white transition hover:border-indigo-500 hover:bg-slate-900">
                    Masuk Akun
                  </Link>
                </div>
              </div>
            </div>
          </section>
        </AnimateOnScroll>

        {/* FOOTER */}
        <footer className="border-t border-indigo-500/20">
          <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-10 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="font-display text-xl tracking-wide text-white">
                CONCERT<span className="text-indigo-400">GO</span>
              </span>
              <p className="mt-2 text-xs text-slate-600">Temukan. Pesan. Nikmati.</p>
            </div>
            <div className="flex gap-6 text-xs text-slate-500">
              <a href="#events" className="transition hover:text-white">
                Event
              </a>
              <a href="#kategori" className="transition hover:text-white">
                Kategori
              </a>
              <a href="#cara-kerja" className="transition hover:text-white">
                Cara Beli
              </a>
            </div>
            <p className="text-xs text-slate-600">© {new Date().getFullYear()} ConcertGo.</p>
          </div>
        </footer>
      </div>

      {/* CSS ANIMASI & NEON BIRU */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee-slow {
          animation: marquee 40s linear infinite;
        }

        .neon-konser-biru {
          text-shadow: 
            0 0 10px rgba(255, 255, 255, 0.8),
            0 0 20px rgba(99, 102, 241, 0.8),
            0 0 40px rgba(99, 102, 241, 0.6),
            0 0 80px rgba(99, 102, 241, 0.4);
          animation: flicker-biru 3s infinite alternate;
        }

        .neon-text-biru {
          text-shadow: 0 0 10px rgba(99, 102, 241, 0.6);
        }

        @keyframes flicker-biru {
          0%, 18%, 22%, 25%, 53%, 57%, 100% {
            text-shadow: 
              0 0 10px rgba(255, 255, 255, 0.8),
              0 0 20px rgba(99, 102, 241, 0.8),
              0 0 40px rgba(99, 102, 241, 0.6),
              0 0 80px rgba(99, 102, 241, 0.4);
          }
          20%, 24%, 55% {
            text-shadow: 
              0 0 5px rgba(255, 255, 255, 0.5),
              0 0 10px rgba(99, 102, 241, 0.5),
              0 0 20px rgba(99, 102, 241, 0.3);
          }
        }
      `,
        }}
      />
    </main>
  );
}
