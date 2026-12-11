import Link from 'next/link';
import Navbar from '@/components/Navbar';
import FeaturedHero from '@/components/FeaturedHero';
import AnimateOnScroll from '@/components/AnimateOnScroll';
import LandingEvents from '@/components/LandingEvents';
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

function SectionLabel({ index, children }) {
  return (
    <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">
      <span className="text-indigo-400">{index}</span>
      <span className="h-px w-8 bg-slate-800" />
      <span>{children}</span>
    </div>
  );
}

const steps = [
  { title: 'Choose an event', copy: 'Check the schedule, venue, and lineup. All the info is on the event page.' },
  { title: 'Pick your tickets', copy: 'Choose a category and ticket quantity. Prices are clear before you pay.' },
  { title: 'Pay & get in', copy: 'Complete payment, then your QR e-ticket is available right in your account.' },
];

const reasons = [
  { title: 'Verified payments', copy: 'Every payment is checked by an admin before tickets are issued.' },
  { title: 'QR e-tickets', copy: 'Show the QR at the entrance. No need to print anything.' },
  { title: 'Organized order history', copy: 'All transactions and tickets are stored in one dashboard.' },
  { title: 'Verified organizers', copy: 'Only events that pass verification appear here.' },
];

const faqs = [
  {
    q: 'How do I buy a ticket?',
    a: 'Choose an event, select a category and quantity, then follow the payment instructions. Once payment is verified, the e-ticket is automatically added to your account.',
  },
  {
    q: 'How long does payment verification take?',
    a: 'Manual verification by an admin usually takes up to 24 hours on business days. You can track your order status in the dashboard.',
  },
  {
    q: 'Can I use the e-ticket right away?',
    a: 'Yes. The e-ticket contains a QR code that you simply show at the venue entrance—no printing needed.',
  },
  {
    q: 'What if my ticket hasn’t arrived?',
    a: 'Check your order status first. If it already says "Paid" but the ticket hasn’t appeared, contact the admin and include your order code.',
  },
];

export default async function LandingPage() {
  const [events, categories] = await Promise.all([safeGetEvents(), safeGetCategories()]);

  const featuredEvents = events.slice(0, 6);
  const hasEvents = events.length > 0;
  const hasCategories = categories.length > 0;

  const displayCategories = categories.slice(0, 4);
  const categoryGridClass = displayCategories.length >= 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : displayCategories.length === 3 ? 'sm:grid-cols-2 lg:grid-cols-3' : displayCategories.length === 2 ? 'sm:grid-cols-2' : '';

  const tickerBase = hasEvents ? featuredEvents.map((event) => event.title).filter(Boolean) : ['Concert', 'Festival', 'World tour', 'Official tickets', 'E-ticket'];
  const tickerItems = tickerBase.length >= 4 ? tickerBase : [...tickerBase, 'Official tickets', 'E-ticket', 'No drama'];

  const stats = [
    { value: String(events.length).padStart(2, '0'), label: 'Events listed' },
    { value: String(categories.length).padStart(2, '0'), label: 'Genres' },
    { value: 'QR', label: 'E-ticket' },
    { value: '24/7', label: 'Platform access' },
  ];

  return (
    <main className="relative min-h-screen overflow-x-hidden bg-slate-950 text-white">
      <Navbar />

      <section className="relative overflow-hidden border-b border-slate-800">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(rgba(129,140,248,0.16)_1px,transparent_1px)] bg-[size:24px_24px] [mask-image:radial-gradient(ellipse_75%_65%_at_25%_0%,#000_35%,transparent_100%)]"
        />

        <div className="relative mx-auto grid max-w-[1400px] items-center gap-14 px-6 pb-16 pt-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:pb-24 lg:pt-20">
          <div>
            <div className="flex items-center gap-3 font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">
              <span className="h-1.5 w-1.5 bg-indigo-400" />
              Official tickets · Concerts &amp; festivals
            </div>

            <h1 className="mt-7 font-display text-[clamp(3.4rem,8.5vw,7rem)] uppercase leading-[0.82] tracking-[-0.01em] text-white">
              Don&apos;t
              <br />
              miss
              <br />
              <span className="text-outline">out.</span>
            </h1>

            <p className="mt-8 max-w-md text-sm leading-7 text-slate-400 sm:text-base">Concerts, festivals, and world tours in one place. Pick an event, secure your ticket, and keep your e-ticket—all from one account.</p>

            <div className="mt-9 flex flex-wrap items-center gap-6">
              <a
                href="#events"
                className="group inline-flex items-center gap-3 border border-indigo-500 bg-indigo-600 px-6 py-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:border-indigo-400 hover:bg-indigo-500"
              >
                View schedule
                <span className="transition group-hover:translate-y-0.5">&darr;</span>
              </a>
              <a href="#cara-kerja" className="border-b border-white/30 pb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white transition hover:border-indigo-400 hover:text-indigo-300">
                How to buy tickets
              </a>
            </div>

            <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">Verified payments · QR e-tickets · No box office queues</p>
          </div>

          <div className="relative lg:pl-4">
            <FeaturedHero events={events} />
          </div>
        </div>
      </section>

      <AnimateOnScroll delay={60}>
        <section className="border-b border-slate-800">
          <div className="mx-auto grid max-w-[1400px] grid-cols-2 gap-px bg-slate-800 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.label} className="bg-slate-950 px-6 py-8">
                <div className="font-display text-4xl leading-none text-white">{stat.value}</div>
                <div className="mt-3 font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </section>
      </AnimateOnScroll>

      <section className="overflow-hidden border-y border-indigo-500/60 bg-indigo-600 text-white">
        <div className="animate-marquee flex w-max items-center py-3">
          {[0, 1].map((copy) => (
            <div key={copy} className="flex items-center" aria-hidden={copy === 1}>
              {tickerItems.map((item, index) => (
                <span key={`${copy}-${index}`} className="flex items-center font-mono text-[11px] font-semibold uppercase tracking-[0.25em]">
                  <span className="px-6">{item}</span>
                  <span className="text-white/40">&#10035;</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>

      <AnimateOnScroll delay={60}>
        <LandingEvents events={events} categories={categories} />
      </AnimateOnScroll>

      <AnimateOnScroll delay={60}>
        <section id="kategori" className="scroll-mt-20 border-y border-slate-800 bg-slate-900/40">
          <div className="mx-auto max-w-[1400px] px-6 py-20">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionLabel index="02">Genre</SectionLabel>
                <h2 className="mt-5 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">
                  Pick your vibe<span className="text-indigo-400">.</span>
                </h2>
                <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">From pop to metal—start with the genre you’re most excited about.</p>
              </div>
              <a href="#events" className="font-mono text-[10px] uppercase tracking-[0.25em] text-slate-400 transition hover:text-indigo-300">
                All events &rarr;
              </a>
            </div>

            {hasCategories ? (
              <div className={`mt-12 grid border-l border-t border-slate-800 ${categoryGridClass}`}>
                {displayCategories.map((category, index) => (
                  <a id={`category-${category.id}`} key={category.id} href="#events" className="group flex min-h-[220px] flex-col justify-between border-b border-r border-slate-800 bg-slate-950/60 p-7 transition hover:bg-indigo-600">
                    <div className="flex items-start justify-between font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 transition group-hover:text-indigo-100">
                      <span>{String(index + 1).padStart(2, '0')}</span>
                      <span className="transition group-hover:translate-x-1">&nearr;</span>
                    </div>
                    <div>
                      <h3 className="font-display text-3xl uppercase leading-none tracking-wide text-white">{category.name}</h3>
                      {category.description && <p className="mt-3 line-clamp-2 text-xs leading-5 text-slate-400 transition group-hover:text-indigo-100/80">{category.description}</p>}
                      <span className="mt-5 inline-block font-mono text-[10px] uppercase tracking-[0.25em] text-indigo-300 transition group-hover:text-white">View events</span>
                    </div>
                  </a>
                ))}
                {displayCategories.length === 3 && (
                  <a href="#events" className="group hidden min-h-[220px] flex-col justify-between border-b border-r border-slate-800 bg-slate-950/60 p-7 transition hover:bg-indigo-600 sm:flex lg:hidden">
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400 transition group-hover:text-indigo-100">More</span>
                    <span className="font-display text-3xl uppercase leading-none tracking-wide text-white">
                      View all
                      <br />
                      events <span className="text-indigo-300 transition group-hover:text-white">&rarr;</span>
                    </span>
                  </a>
                )}
              </div>
            ) : (
              <div className="mt-12 border border-dashed border-slate-800 px-6 py-14 text-center">
                <p className="font-display text-2xl uppercase tracking-wide text-white">Genres coming soon</p>
                <p className="mt-2 text-sm text-slate-400">Event categories will appear here.</p>
              </div>
            )}
          </div>
        </section>
      </AnimateOnScroll>

      <AnimateOnScroll delay={60}>
        <section id="cara-kerja" className="scroll-mt-20 border-b border-slate-800">
          <div className="mx-auto max-w-[1400px] px-6 py-20">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <SectionLabel index="03">How to buy</SectionLabel>
                <h2 className="mt-5 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">
                  Three steps,
                  <br />
                  tickets secured<span className="text-indigo-400">.</span>
                </h2>
              </div>
              <p className="max-w-xs text-sm leading-6 text-slate-400 sm:text-right">No hidden steps. Everything is clear from choosing an event to getting your QR code.</p>
            </div>

            <div className="mt-12 grid gap-px bg-slate-800 lg:grid-cols-3">
              {steps.map((step, index) => (
                <div key={step.title} className="bg-slate-950 p-8">
                  <div className="text-outline-indigo font-display text-6xl leading-none">0{index + 1}</div>
                  <h3 className="mt-8 font-display text-2xl uppercase tracking-wide text-white">{step.title}</h3>
                  <p className="mt-3 max-w-xs text-sm leading-6 text-slate-400">{step.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      <AnimateOnScroll delay={60}>
        <section className="border-b border-slate-800 bg-slate-900/40">
          <div className="mx-auto grid max-w-[1400px] gap-14 px-6 py-20 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionLabel index="04">Why ChiNauTIX</SectionLabel>
              <h2 className="mt-5 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">
                Official tickets.
                <br />
                No drama<span className="text-indigo-400">.</span>
              </h2>
              <p className="mt-5 max-w-sm text-sm leading-6 text-slate-400">Built for fans: quick to use, clear status, and no confusion in the final minutes.</p>
            </div>

            <div className="border-t border-slate-800">
              {reasons.map((reason, index) => (
                <div key={reason.title} className="flex gap-6 border-b border-slate-800 py-6">
                  <span className="font-mono text-[10px] tracking-[0.2em] text-indigo-400">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-xl uppercase tracking-wide text-white">{reason.title}</h3>
                    <p className="mt-2 max-w-md text-sm leading-6 text-slate-400">{reason.copy}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      <AnimateOnScroll delay={60}>
        <section id="faq" className="scroll-mt-20 border-b border-slate-800">
          <div className="mx-auto max-w-4xl px-6 py-20">
            <SectionLabel index="05">FAQ</SectionLabel>
            <h2 className="mt-5 font-display text-4xl uppercase leading-[0.9] tracking-wide text-white sm:text-5xl">
              Ask first,
              <br />
              stay safe<span className="text-indigo-400">.</span>
            </h2>

            <div className="mt-10 border-t border-slate-800">
              {faqs.map((faq) => (
                <details key={faq.q} className="group border-b border-slate-800">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                    <span className="font-display text-lg uppercase tracking-wide text-white transition group-hover:text-indigo-300 sm:text-xl">{faq.q}</span>
                    <span className="relative flex h-7 w-7 shrink-0 items-center justify-center border border-slate-800 text-white transition group-open:border-indigo-500 group-open:bg-indigo-600 group-open:text-white">
                      <span className="absolute h-px w-3 bg-current" />
                      <span className="absolute h-3 w-px bg-current transition-transform duration-300 group-open:rotate-90" />
                    </span>
                  </summary>
                  <p className="max-w-2xl pb-6 pr-10 text-sm leading-7 text-slate-400">{faq.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </AnimateOnScroll>

      <section className="bg-indigo-600 text-white">
        <div className="mx-auto grid max-w-[1400px] gap-10 px-6 py-20 lg:grid-cols-[1.3fr_1fr] lg:items-end">
          <h2 className="font-display text-[clamp(2.8rem,7vw,6rem)] uppercase leading-[0.85] tracking-wide">
            Secure
            <br />
            your best seats.
          </h2>
          <div>
            <p className="max-w-sm text-sm leading-7 text-indigo-100">Create a free account, browse the schedule, and start with your first ticket. No need to wait for the full lineup.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href="/register" className="border border-slate-950 bg-slate-950 px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-slate-950">
                Create free account
              </Link>
              <Link href="/login" className="border border-white/60 px-7 py-3.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white transition hover:bg-white hover:text-slate-950">
                Log in
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-slate-950">
        <div className="mx-auto max-w-[1400px] px-6 py-14">
          <div className="grid gap-10 border-b border-slate-800 pb-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr]">
            <div>
              <div className="font-display text-2xl tracking-wide text-white">
                ChiNauTIX<span className="text-indigo-400">.</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-6 text-slate-400">Concerts, festivals, and world tours—without the hassle.</p>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">Explore</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a href="#events" className="text-slate-300 transition hover:text-indigo-300">
                    Events
                  </a>
                </li>
                <li>
                  <a href="#kategori" className="text-slate-300 transition hover:text-indigo-300">
                    Genre
                  </a>
                </li>
                <li>
                  <a href="#cara-kerja" className="text-slate-300 transition hover:text-indigo-300">
                    How to buy
                  </a>
                </li>
                <li>
                  <a href="#faq" className="text-slate-300 transition hover:text-indigo-300">
                    FAQ
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-slate-400">Account</p>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link href="/login" className="text-slate-300 transition hover:text-indigo-300">
                    Log in
                  </Link>
                </li>
                <li>
                  <Link href="/register" className="text-slate-300 transition hover:text-indigo-300">
                    Sign up
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-6 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <span>&copy; {new Date().getFullYear()} ChiNauTIX</span>
            <span>Official tickets. No drama.</span>
          </div>
        </div>
      </footer>
    </main>
  );
}
