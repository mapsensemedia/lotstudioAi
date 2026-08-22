import Link from 'next/link';
import Reveal from '@/components/Reveal';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ',
  description:
    'What LotStudio AI does, how vehicle integrity works, and how exports come back.',
};

type Item = { q: string; a: string };

const PRODUCT: Item[] = [
  {
    q: 'What does LotStudio AI actually do?',
    a: 'It replaces the background of a vehicle photo with a studio backdrop you pick. The vehicle in your shot stays exactly as photographed.',
  },
  {
    q: 'What does it not do?',
    a: 'It does not retouch, recolor, reshape, or otherwise modify the vehicle. It does not add or remove parts, badges, or trim. It only swaps the background.',
  },
  {
    q: 'Which backgrounds are available?',
    a: 'Studio White, Studio Gray, Showroom, Outdoor Lot, plus a few photoreal scene presets. Group plans can request custom backdrops.',
  },
  {
    q: 'Can I see results before I export?',
    a: 'Yes. Every job lands in a review grid where you can approve or reject individual results before exporting.',
  },
];

const INTEGRITY: Item[] = [
  {
    q: 'How do I know the vehicle was not changed?',
    a: 'Every export includes per-image audit metadata that verifies the vehicle pixels in the output match the source photo within strict tolerances.',
  },
  {
    q: 'What about badges, model names, and trim?',
    a: 'Untouched. Badges, emblems, model names, and trim shapes are preserved as they appear in your photo.',
  },
  {
    q: 'Wheels, ride height, and stance?',
    a: 'Preserved. We do not modify wheels, tires, or how the car sits in frame.',
  },
  {
    q: 'License plates and dealer stickers?',
    a: 'Left as you photographed them. If you want them removed, do it before upload — we do not edit the vehicle.',
  },
];

const OPERATIONS: Item[] = [
  {
    q: 'What file formats do you accept?',
    a: 'JPG and PNG, up to 25MB per file.',
  },
  {
    q: 'What format do exports come back in?',
    a: 'A single ZIP archive containing one image per approved job plus a per-image audit file.',
  },
  {
    q: 'What is inside the ZIP?',
    a: 'The processed images named to match your source files, and a manifest with audit metadata for each image.',
  },
  {
    q: 'How long does a batch take?',
    a: 'Most batches process in seconds per image. Larger batches stream into the review grid as they finish.',
  },
];

function Group({ title, items, eyebrow }: { title: string; items: Item[]; eyebrow: string }) {
  return (
    <section className="section-sm">
      <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-4">
          <span className="eyebrow">{eyebrow}</span>
          <h2 className="h2 mt-4 font-display text-slate-900">{title}</h2>
        </Reveal>
        <Reveal className="lg:col-span-8">
          <div className="border-t border-slate-200">
            {items.map((it) => (
              <details key={it.q} className="group border-b border-slate-200">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-base font-medium text-slate-900">
                  <span>{it.q}</span>
                  <span
                    aria-hidden
                    className="relative h-4 w-4 shrink-0 text-indigo-500"
                  >
                    <span className="absolute left-0 top-1/2 h-[1.5px] w-4 -translate-y-1/2 bg-current" />
                    <span className="absolute left-1/2 top-0 h-4 w-[1.5px] -translate-x-1/2 bg-current transition-opacity group-open:opacity-0" />
                  </span>
                </summary>
                <div className="measure pb-6 text-sm text-slate-600">{it.a}</div>
              </details>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

export default function FaqPage() {
  return (
    <div className="bg-white">
      <section className="section-sm pt-16 md:pt-28">
        <div className="shell">
          <Reveal className="max-w-3xl">
            <span className="eyebrow">Support</span>
            <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-slate-900">
              Frequently asked questions
            </h1>
            <p className="measure mt-6 text-lg text-slate-600">
              What LotStudio AI does, how vehicle integrity works, and how exports come back.
            </p>
          </Reveal>
        </div>
      </section>

      <Group eyebrow="What it does" title="Product" items={PRODUCT} />
      <Group eyebrow="Guarantees" title="Vehicle integrity" items={INTEGRITY} />
      <Group eyebrow="Day to day" title="Operations" items={OPERATIONS} />

      {/* Closing CTA — full-bleed primary band. */}
      <section className="section mt-8 bg-indigo-700 text-white">
        <div className="shell">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow text-indigo-200">Still stuck?</span>
            <h2 className="h2 mt-4 font-display text-white">Ask us directly</h2>
            <p className="mx-auto mt-4 max-w-measure text-indigo-100">
              If your question is not here, send it over. We reply within one business day.
            </p>
            <div className="mt-10">
              <Link href="/contact" className="btn-on-dark">
                Contact us
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
