import Link from 'next/link';
import Reveal from '@/components/Reveal';
import TrustBand from '@/components/TrustBand';
import SampleShowcase from '@/components/SampleShowcase';

const SAMPLES = [
  {
    key: 'suv',
    label: 'SUV',
    caption: 'Audi Q8 — dealership forecourt replaced with Studio White.',
    before: '/samples/suv-before.webp',
    after: '/samples/suv-after.webp',
  },
  {
    key: 'sedan',
    label: 'Sedan',
    caption: 'Nissan Sentra SR — parking lot replaced with Studio White.',
    before: '/samples/sedan-before.webp',
    after: '/samples/sedan-after.webp',
  },
  {
    key: 'truck',
    label: 'Truck',
    caption: 'Ram 1500 — construction yard replaced with Studio White.',
    before: '/samples/truck-before.webp',
    after: '/samples/truck-after.webp',
  },
];

const FEATURES = [
  {
    title: 'Bulk background replacement',
    body: 'Drop dozens of inventory shots and get studio backgrounds back, ready for your VDPs.',
    icon: (
      <path d="M3 7h13M3 12h13M3 17h9M19 7v10M16 14l3 3 3-3" />
    ),
  },
  {
    title: 'Vehicle pixels preserved',
    body: 'Per-image audit confirms the vehicle is byte-identical to the source — only the backdrop changes.',
    icon: (
      <path d="M12 3l8 4v6c0 4-3.5 7.5-8 8-4.5-.5-8-4-8-8V7l8-4zM9 12l2 2 4-4" />
    ),
  },
  {
    title: 'ZIP export with audit',
    body: 'Approve the shots you want and download a single ZIP including per-image audit metadata.',
    icon: (
      <path d="M4 4h12l4 4v12H4zM14 4v4h4M9 12v6M6 15h6" />
    ),
  },
  {
    title: 'Dealership-friendly workflow',
    body: 'Approvals, filters, and presets built around how a sales lot actually moves inventory.',
    icon: (
      <path d="M3 12l2-7h14l2 7M5 12h14v7H5zM8 16h2M14 16h2" />
    ),
  },
];

const STATS = [
  { value: '4', label: 'Dealership brands running LotStudio AI' },
  { value: '100%', label: 'Of vehicle pixels preserved per export audit' },
  { value: 'Seconds', label: 'Per image on most batches' },
  { value: 'Every export', label: 'Ships with per-image audit metadata' },
];

const PRESETS = [
  { name: 'Studio White', body: 'A clean white sweep with a soft contact shadow.' },
  { name: 'Studio Gray', body: 'Neutral grey seamless for darker inventory.' },
  { name: 'Showroom', body: 'Polished floor and diffused overhead light.' },
  { name: 'Outdoor Lot', body: 'An even, uncluttered forecourt setting.' },
  { name: 'Luxury Showroom', body: 'Photoreal scene for premium listings.' },
  { name: 'Marble Luxury', body: 'Photoreal scene with a stone floor finish.' },
];

const UNTOUCHED = [
  'Badges, emblems, and model names',
  'Wheels, tires, and ride height',
  'Paint, body panels, and trim',
  'License plates and dealer stickers',
  'Headlights, taillights, and mirrors',
  'The stance and framing you shot',
];

/**
 * First-party accounts. Mainland Motors, EV Studio, and Shift to Drive are all
 * operated by MAP SENSE MEDIA CORP., which also builds LotStudio AI. That
 * affiliation is disclosed in the section itself — presenting these as
 * independent customer endorsements would be a misleading representation.
 *
 * Swap [NAME] for a real person at each rooftop before this goes live.
 */
const TESTIMONIALS = [
  {
    company: 'Mainland Motors — Surrey & Abbotsford',
    quote:
      'Two rooftops, one look. Before this, our Surrey and Abbotsford listings never matched — different lots, different light, different weather. Now every car lands on the same backdrop no matter which store shot it.',
    name: '[NAME]',
    role: 'Inventory Manager',
  },
  {
    company: 'EV Studio',
    quote:
      'Our cars are the product, so the lot behind them was never doing us any favours. We shoot where the car is parked and the backdrop gets handled after — and the plate frame comes back clean without anyone touching the car.',
    name: '[NAME]',
    role: 'Operations Lead',
  },
  {
    company: 'Shift to Drive',
    quote:
      'We upload the whole batch, run through the grid, approve what works, and pull one ZIP. The part that sold us is that nothing about the car changes — same wheels, same badges, same plate.',
    name: '[NAME]',
    role: 'General Manager',
  },
];

const STEPS = [
  { n: '01', title: 'Upload', body: 'Drag in your lot photos — JPG or PNG.' },
  { n: '02', title: 'Pick background', body: 'Choose a studio backdrop preset per batch.' },
  { n: '03', title: 'Review', body: 'Approve or reject results in a fast grid.' },
  { n: '04', title: 'Export', body: 'Download a ZIP with audit metadata included.' },
];

export default function HomePage() {
  return (
    <div>
      {/* HERO — full-coverage photograph, bottom-up scrim, left-anchored. */}
      <section className="relative flex min-h-[560px] items-end overflow-hidden bg-slate-900 md:min-h-[calc(100vh-4rem)]">
        <picture>
          <source
            media="(min-width: 768px)"
            type="image/webp"
            srcSet="/hero/showroom-1280.webp 1280w, /hero/showroom.webp 1672w"
            sizes="100vw"
          />
          <img
            src="/hero/showroom-mobile.webp"
            srcSet="/hero/showroom-mobile-800.webp 800w, /hero/showroom-mobile.webp 1122w"
            sizes="100vw"
            alt="A dark grey SUV parked on polished concrete in a daylit showroom"
            width={1672}
            height={941}
            fetchPriority="high"
            decoding="async"
            className="absolute inset-0 h-full w-full object-cover object-center"
          />
        </picture>
        {/* Scrim: bottom-up base, plus a left wash so the copy column holds
            contrast over the bright window wall. */}
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(to top, rgba(15,23,42,0.82) 0%, rgba(15,23,42,0.55) 35%, rgba(15,23,42,0) 80%)',
          }}
        />
        <div
          aria-hidden
          className="absolute inset-0 md:hidden"
          style={{ background: 'rgba(15,23,42,0.32)' }}
        />
        <div
          aria-hidden
          className="absolute inset-0 hidden md:block"
          style={{
            background:
              'linear-gradient(to right, rgba(15,23,42,0.78) 0%, rgba(15,23,42,0.38) 45%, rgba(15,23,42,0) 72%)',
          }}
        />
        <div className="shell relative w-full pb-16 pt-24 md:pb-24 md:pt-32">
          <Reveal className="max-w-3xl">
            <span className="eyebrow text-indigo-200">
              New: bulk export with per-image audit
            </span>
            <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-white">
              Showroom-ready photos for your inventory
            </h1>
            <p className="measure mt-6 text-lg text-slate-200">
              Swap messy lot backgrounds for a clean studio backdrop in seconds. Built for
              dealerships that want consistent, professional listings — your vehicle, new
              backdrop.
            </p>
            <div className="mt-10">
              <Link href="/dashboard" className="btn-on-dark">
                Open dashboard
              </Link>
            </div>
            <p className="mt-8 text-sm text-slate-300">
              Your vehicle pixels are preserved — only the background is replaced.
            </p>
          </Reveal>
        </div>
      </section>

      {/* TRUST BAND */}
      <TrustBand />

      {/* STATS STRIP — equal cells split by 1px vertical hairlines. */}
      <section className="border-b border-slate-200 bg-white">
        <div className="shell">
          <Reveal>
            <dl className="grid grid-cols-2 lg:grid-cols-4">
              {STATS.map((stat, i) => (
                <div
                  key={stat.label}
                  className={`px-5 py-10 md:py-14 ${i % 2 === 1 ? 'border-l border-slate-200' : ''} ${
                    i > 1 ? 'border-t border-slate-200 lg:border-t-0' : ''
                  } ${i > 0 ? 'lg:border-l lg:border-slate-200' : ''} ${
                    i === 0 ? 'lg:pr-8' : i === STATS.length - 1 ? 'lg:pl-8' : 'lg:px-8'
                  }`}
                >
                  <dt className="sr-only">{stat.label}</dt>
                  <dd>
                    <div className="font-display text-2xl font-semibold leading-none text-slate-900 md:text-4xl">
                      {stat.value}
                    </div>
                    <div className="mt-4 text-[11px] font-semibold uppercase leading-relaxed tracking-[0.12em] text-slate-600">
                      {stat.label}
                    </div>
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Sample gallery — drag-to-compare slider. */}
      <section className="section bg-white">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Sample results</span>
            <h2 className="h2 mt-4 font-display text-slate-900">
              Before and after, side by side
            </h2>
            <p className="measure mt-4 text-slate-600">
              The vehicle is the same on both sides of the handle. Only the background is
              replaced — every badge, wheel, and plate is exactly as photographed.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <SampleShowcase samples={SAMPLES} />
          </Reveal>
        </div>
      </section>

      {/* BACKGROUND PRESETS — tinted band, grid. */}
      <section className="section bg-indigo-50">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Backgrounds</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Pick the backdrop per batch</h2>
            <p className="measure mt-4 text-slate-600">
              Every preset is applied behind and around the vehicle. The car itself is the one
              you photographed.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <dl className="grid border-t border-slate-200 sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-3">
              {PRESETS.map((preset) => (
                <div key={preset.name} className="border-b border-slate-200 py-6">
                  <dt className="font-display text-base font-semibold text-slate-900">
                    {preset.name}
                  </dt>
                  <dd className="mt-2 text-sm text-slate-600">{preset.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Features — white band, single centred column head + grid. */}
      <section className="section bg-white">
        <div className="shell">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow">Capabilities</span>
            <h2 className="h2 mt-4 font-display text-slate-900">
              Built for dealership inventory pipelines
            </h2>
            <p className="mx-auto mt-4 max-w-measure text-slate-600">
              Background replacement only. Nothing about the vehicle changes.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <div className="snap-rail -mx-5 flex gap-5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="snap-item card flex w-[78vw] shrink-0 flex-col p-8 md:w-auto"
                >
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="h-7 w-7 text-indigo-500"
                  >
                    {f.icon}
                  </svg>
                  <h3 className="h3 mt-6 font-display text-slate-900">{f.title}</h3>
                  <p className="mt-3 text-sm text-slate-600">{f.body}</p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* VEHICLE INTEGRITY — tinted band, two-column hairline list. */}
      <section className="section bg-indigo-50">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Vehicle integrity</span>
            <h2 className="h2 mt-4 font-display text-slate-900">What stays untouched</h2>
            <p className="measure mt-4 text-slate-600">
              The background is the only thing that changes. Every export carries the audit that
              proves it.
            </p>
            <div className="mt-8">
              <Link href="/faq" className="btn-secondary btn-sm">
                Read the FAQ
              </Link>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <ul className="grid border-t border-slate-200 sm:grid-cols-2 sm:gap-x-12">
              {UNTOUCHED.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-4 border-b border-slate-200 py-5 text-sm text-slate-700"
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
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* How it works — asymmetric split: heading left, steps right. */}
      <section className="section bg-white">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Process</span>
            <h2 className="h2 mt-4 font-display text-slate-900">How it works</h2>
            <p className="measure mt-4 text-slate-600">
              From parking lot to product page in four steps.
            </p>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-2">
              {STEPS.map((s) => (
                <li key={s.n}>
                  <div className="font-display text-4xl font-medium leading-none text-indigo-500 md:text-5xl">
                    {s.n}
                  </div>
                  <div className="mt-4 font-display text-lg font-semibold text-slate-900">
                    {s.title}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{s.body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>

      {/* Testimonials — tinted band. */}
      <section className="section bg-indigo-50">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">From our own lots</span>
            <h2 className="h2 mt-4 font-display text-slate-900">
              We run our own inventory through it
            </h2>
            <p className="measure mt-4 text-slate-600">
              LotStudio AI was built for our dealerships before it was built for anyone
              else&rsquo;s. Every car across all three brands goes through the same pipeline you
              would be using.
            </p>
          </Reveal>
          <Reveal className="mt-12 md:mt-16">
            <div className="grid gap-8 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <figure key={t.company} className="flex flex-col border-t-2 border-indigo-700 pt-6">
                  <blockquote className="flex-1 font-display text-lg leading-snug text-slate-900">
                    {t.quote}
                  </blockquote>
                  <figcaption className="mt-6 border-t border-slate-200 pt-4">
                    <div className="text-sm font-semibold text-slate-900">{t.name}</div>
                    <div className="mt-1 text-sm text-slate-600">{t.role}</div>
                    <div className="eyebrow mt-3">{t.company}</div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </Reveal>
          <Reveal className="mt-10">
            <p className="measure border-t border-slate-200 pt-6 text-sm text-slate-600">
              Mainland Motors, EV Studio, and Shift to Drive are operated by MAP SENSE MEDIA
              CORP., which also builds LotStudio AI. These are our own teams, not independent
              customer reviews.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Pricing teaser — hairline-separated split. */}
      <section className="bg-white">
        <div className="shell">
          <div className="hairline">
            <Reveal className="flex flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between md:py-16">
              <div>
                <span className="eyebrow">Pricing</span>
                <div className="mt-3 font-display text-xl font-semibold text-slate-900">
                  Simple per-vehicle pricing
                </div>
                <div className="mt-2 text-sm text-slate-600">
                  Plans sized by the number of cars you list each month, from about $4 a vehicle.
                </div>
              </div>
              <Link href="/pricing" className="btn-secondary btn-sm shrink-0">
                See pricing →
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Bottom CTA — full-bleed primary band. */}
      <section className="section bg-indigo-700 text-white">
        <div className="shell">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow text-indigo-200">Get started</span>
            <h2 className="h2 mt-4 font-display text-white">
              Ready to upgrade your listing photos?
            </h2>
            <p className="mx-auto mt-4 max-w-measure text-indigo-100">
              Start replacing backgrounds in your inventory shots today. Your vehicle, new
              backdrop.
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
