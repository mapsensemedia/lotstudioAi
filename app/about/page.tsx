import Link from 'next/link';
import Reveal from '@/components/Reveal';
import TrustBand from '@/components/TrustBand';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Why we built LotStudio AI, and the commitments built into every job we run.',
};

const STATS = [
  { value: '100%', label: 'of vehicle pixels preserved per export audit' },
  { value: 'Seconds', label: 'to swap in a studio backdrop' },
  { value: 'Bulk-ready', label: 'exports with per-image audit metadata' },
];

const CLIENTS = [
  {
    name: 'Mainland Motors Surrey',
    body: 'Daily inventory shot on the lot, exported with the dealer plate frame left as photographed.',
  },
  {
    name: 'Mainland Motors Abbotsford',
    body: 'Second rooftop running the same presets, so both stores list against one look.',
  },
  {
    name: 'EV Studio',
    body: 'Studio backdrops for an all-electric line-up, with plate-frame branding neutralized on export.',
  },
  {
    name: 'Shift to Drive',
    body: 'Bulk batches reviewed and approved in the grid before the ZIP goes to the listing site.',
  },
];

const PROMISES = [
  'The vehicle in the output is the same vehicle from your photo — same body, same trim, same paint.',
  'No badge, emblem, or model name is changed, added, or removed.',
  'Wheels, tires, and ride height stay exactly as photographed.',
  'License plates, dealer stickers, and window text are left as they appear.',
  'Headlights, taillights, mirrors, and trim keep their original shape and finish.',
  'Only the background behind and around the vehicle is replaced.',
];

export default function AboutPage() {
  return (
    <div>
      {/* Page head — left-anchored. */}
      <section className="section-sm bg-white pt-16 md:pt-28">
        <div className="shell">
          <Reveal className="max-w-3xl">
            <span className="eyebrow">About LotStudio AI</span>
            <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-slate-900">
              Built for car dealerships
            </h1>
            <p className="measure mt-6 text-lg text-slate-600">
              LotStudio AI gives sales teams a fast way to put a clean studio backdrop behind
              every inventory photo — without ever touching the vehicle itself.
            </p>
          </Reveal>
        </div>
      </section>

      {/* STATS STRIP — equal cells split by 1px vertical hairlines. */}
      <section className="border-y border-slate-200 bg-white">
        <div className="shell">
          <Reveal>
            <dl className="grid grid-cols-2 md:grid-cols-3">
              {STATS.map((s, i) => (
                <div
                  key={s.label}
                  className={`px-5 py-10 md:py-14 ${
                    i === 0 ? 'md:pr-8' : i === STATS.length - 1 ? 'md:pl-8' : 'md:px-8'
                  } ${
                    i > 0 ? 'md:border-l md:border-slate-200' : ''
                  } ${i % 2 === 1 ? 'border-l border-slate-200 md:border-l' : ''} ${
                    i === 2 ? 'col-span-2 border-t border-slate-200 md:col-span-1 md:border-t-0' : ''
                  }`}
                >
                  <dt className="sr-only">{s.label}</dt>
                  <dd>
                    <div className="font-display text-3xl font-semibold leading-none text-slate-900 md:text-5xl">
                      {s.value}
                    </div>
                    <div className="mt-4 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.12em] text-slate-600">
                      {s.label}
                    </div>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* WHO WE WORK WITH */}
      <section className="section bg-white">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Our dealerships</span>
            <h2 className="h2 mt-4 font-display text-slate-900">
              We built this for our own lots first
            </h2>
            <p className="measure mt-4 text-slate-600">
              MAP SENSE MEDIA CORP. operates four rooftops across three brands. Every one of them
              runs on LotStudio AI, which is why the product is shaped around how a lot actually
              works rather than how software usually does.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <dl className="grid border-t border-slate-200 sm:grid-cols-2 sm:gap-x-12">
              {CLIENTS.map((client) => (
                <div key={client.name} className="border-b border-slate-200 py-6">
                  <dt className="font-display text-base font-semibold text-slate-900">
                    {client.name}
                  </dt>
                  <dd className="mt-2 text-sm text-slate-600">{client.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      <TrustBand />

      {/* Why we built it — asymmetric split. */}
      <section className="section bg-white">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Background</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Why we built it</h2>
          </Reveal>
          <Reveal className="lg:col-span-7 lg:col-start-6">
            <div className="measure space-y-6 text-slate-700">
              <p>
                Walk any dealership lot and you'll see the same problem in every listing: gravel,
                other inventory, dumpsters, harsh shadows, a competitor's sign in the frame.
                Buyers scroll past those photos. Sales teams know it, but reshooting every car in
                a real studio isn't realistic.
              </p>
              <p>
                We built LotStudio AI to fix that one specific thing — the background. Upload the
                shot you already have, pick a studio backdrop, and get back a version of the same
                vehicle on a clean background. No retouching. No "enhancement." No changes to the
                car.
              </p>
              <p>
                Every export ships with an audit so your team and your compliance group can
                verify that the vehicle pixels in the final image match the vehicle pixels in the
                source. The background is replaced. Everything else is the photo you took.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Our promise — tinted full-bleed band. */}
      <section className="section bg-indigo-50">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Commitments</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Our promise</h2>
            <p className="measure mt-4 text-slate-600">
              Dealership listings are regulated and reputational. These are the commitments built
              into every job we run.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <ul className="grid gap-x-12 border-t border-slate-200 sm:grid-cols-2">
              {PROMISES.map((p) => (
                <li
                  key={p}
                  className="flex items-start gap-4 border-b border-slate-200 py-6 text-sm text-slate-700"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="mt-0.5 h-5 w-5 shrink-0 text-indigo-500"
                  >
                    <path d="M5 12l4 4L19 7" />
                  </svg>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* CTA — full-bleed primary band. */}
      <section className="section bg-indigo-700 text-white">
        <div className="shell">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow text-indigo-200">Try it</span>
            <h2 className="h2 mt-4 font-display text-white">See it on your own inventory</h2>
            <p className="mx-auto mt-4 max-w-measure text-indigo-100">
              Upload a batch and review the results in minutes. Your vehicle, new backdrop.
            </p>
            <div className="mt-10">
              <Link href="/dashboard" className="btn-on-dark">
                Open dashboard
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
