import Link from 'next/link';
import Reveal from '@/components/Reveal';

import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Pricing',
  description:
    'Per-vehicle plans for single rooftops and dealer groups. Every plan includes the per-image audit.',
};

/**
 * PRICING MODEL — all figures below derive from these assumptions.
 *
 *   COST_PER_IMAGE      what one generation costs us (OpenAI + infrastructure)
 *   IMAGES_PER_VEHICLE  typical shot count for one listing
 *
 * VERIFY COST_PER_IMAGE against the real OpenAI bill before publishing:
 * take last month's spend and divide by images processed. Every price here
 * targets a ~70-75% gross margin, which is what covers support, retries,
 * and rejected results that cost money but earn nothing.
 *
 *   Starter     1,000 images ≈ $50 cost   → $199  (75% margin, $4.98/vehicle)
 *   Dealership  3,750 images ≈ $188 cost  → $649  (71% margin, $4.33/vehicle)
 */
const COST_PER_IMAGE = 0.05; // USD — assumption, verify against billing
const IMAGES_PER_VEHICLE = 25;
void COST_PER_IMAGE;
void IMAGES_PER_VEHICLE;

const PLANS = [
  {
    name: 'Starter',
    price: '$199',
    cadence: '/mo',
    unit: 'about $5 per vehicle',
    blurb: 'For a single rooftop listing a few cars a day.',
    features: [
      '40 vehicles / mo — around 1,000 images',
      'All studio background presets',
      'Review and approve before export',
      'ZIP export with per-image audit',
      'Email support',
    ],
    cta: 'Start with Starter',
    popular: false,
  },
  {
    name: 'Dealership',
    price: '$649',
    cadence: '/mo',
    unit: 'about $4.30 per vehicle',
    blurb: 'For an active lot moving inventory every day.',
    features: [
      '150 vehicles / mo — around 3,750 images',
      'All studio background presets',
      'Bulk upload, approvals, and bulk delete',
      'Priority processing',
      'Integration API access',
      'Email + chat support',
    ],
    cta: 'Choose Dealership',
    popular: true,
  },
  {
    name: 'Group',
    price: 'Custom',
    cadence: '',
    unit: 'volume rates by rooftop',
    blurb: 'For dealer groups running multiple rooftops.',
    features: [
      'Unlimited vehicles',
      'Multi-location workspaces',
      'SSO + role-based access',
      'Custom backdrops on request',
      'Dedicated success manager',
    ],
    cta: 'Talk to sales',
    popular: false,
  },
];

const COMPARE_ROWS: { feature: string; values: [string, string, string] }[] = [
  { feature: 'Vehicles per month', values: ['40', '150', 'Unlimited'] },
  { feature: 'Approximate images per month', values: ['1,000', '3,750', 'Unlimited'] },
  { feature: 'Additional vehicles', values: ['$6 each', '$5 each', 'Volume rate'] },
  { feature: 'Studio background presets', values: ['All', 'All', 'All + custom'] },
  { feature: 'Bulk upload and approvals', values: ['—', 'Yes', 'Yes'] },
  { feature: 'Per-image audit in export', values: ['Yes', 'Yes', 'Yes'] },
  { feature: 'Integration API', values: ['—', 'Yes', 'Yes'] },
  { feature: 'Priority processing', values: ['—', 'Yes', 'Yes'] },
  { feature: 'Multi-location workspaces', values: ['—', '—', 'Yes'] },
  { feature: 'SSO + roles', values: ['—', '—', 'Yes'] },
  { feature: 'Support', values: ['Email', 'Email + chat', 'Dedicated'] },
];

const INCLUDED = [
  { title: 'Per-image audit', body: 'Every export carries metadata verifying the vehicle pixels match your source photo.' },
  { title: 'Review before export', body: 'Approve or reject each result in the grid. Rejected results do not count toward your total.' },
  { title: 'ZIP delivery', body: 'One archive per export, named to match your source files, with the audit manifest included.' },
  { title: 'No vehicle edits', body: 'Badges, wheels, paint, and trim are never altered. Only the background is replaced.' },
];

const FAQS = [
  {
    q: 'What counts toward my plan?',
    a: 'Plans are sized by vehicle, assuming around 25 photos per listing. Results you reject do not count toward your allowance, and we alert you in-app before any additional vehicles are charged.',
  },
  {
    q: 'Do you store my photos?',
    a: 'Source photos are kept only as long as needed to process and export your jobs. You can request deletion at any time, and Group plans include configurable retention.',
  },
  {
    q: 'Can I cancel?',
    a: 'Yes. Monthly plans can be canceled any time from your account — you keep access through the end of the billing period.',
  },
  {
    q: 'What about overages?',
    a: 'If you exceed your monthly allowance we will alert you in-app before charging anything. We will help you size into the right plan.',
  },
];

export default function PricingPage() {
  return (
    <div>
      {/* Page head */}
      <section className="section-sm bg-white pt-16 md:pt-28">
        <div className="shell">
          <Reveal className="max-w-3xl">
            <span className="eyebrow">Plans</span>
            <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-slate-900">
              Simple pricing for inventory teams
            </h1>
            <p className="measure mt-6 text-lg text-slate-600">
              Pick the volume that fits your lot. Every plan includes the per-image audit so you
              can verify the vehicle was not altered.
            </p>
          </Reveal>
        </div>
      </section>

      {/* Plan cards — equal heights, squared, snap rail on mobile. */}
      <section className="section-sm bg-white">
        <div className="shell">
          <Reveal>
            <div className="snap-rail -mx-5 flex items-stretch gap-5 overflow-x-auto px-5 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-8 lg:overflow-visible lg:px-0 lg:pb-0">
              {PLANS.map((p) => (
                <div
                  key={p.name}
                  className={`snap-item relative flex w-[80vw] shrink-0 flex-col bg-white p-8 shadow-card lg:w-auto ${
                    p.popular ? 'border-2 border-indigo-700' : 'border border-slate-200'
                  }`}
                >
                  {p.popular && (
                    <div className="absolute -top-[1px] left-0 bg-indigo-700 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white">
                      Most popular
                    </div>
                  )}
                  <div className={p.popular ? 'mt-6' : ''}>
                    <span className="eyebrow">{p.name}</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="font-display text-4xl font-semibold leading-none tracking-tight text-slate-900">
                      {p.price}
                    </span>
                    {p.cadence && <span className="text-sm text-slate-600">{p.cadence}</span>}
                  </div>
                  <div className="mt-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-500">
                    {p.unit}
                  </div>
                  <p className="mt-4 text-sm text-slate-600">{p.blurb}</p>
                  <ul className="mt-8 flex-1 space-y-3 text-sm text-slate-700">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-3">
                        <svg
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500"
                        >
                          <path d="M5 12l4 4L19 7" />
                        </svg>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={p.name === 'Group' ? '/contact' : '/dashboard'}
                    className={`mt-10 w-full ${p.popular ? 'btn-primary' : 'btn-secondary'} btn-sm`}
                  >
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Included in every plan — hairline grid. */}
      <section className="section-sm bg-white">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Every plan</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Included at every tier</h2>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <dl className="grid border-t border-slate-200 sm:grid-cols-2 sm:gap-x-12 lg:grid-cols-4">
              {INCLUDED.map((item) => (
                <div key={item.title} className="border-b border-slate-200 py-6">
                  <dt className="font-display text-base font-semibold text-slate-900">
                    {item.title}
                  </dt>
                  <dd className="mt-2 text-sm text-slate-600">{item.body}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Compare plans — tinted band. */}
      <section className="section bg-indigo-50">
        <div className="shell">
          <Reveal className="max-w-2xl">
            <span className="eyebrow">Side by side</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Compare plans</h2>
          </Reveal>
          <Reveal className="mt-10 md:mt-14">
            <div className="overflow-x-auto border border-slate-200 bg-white">
              <table className="w-full min-w-[560px] text-sm">
                <thead className="border-b border-slate-200 text-slate-700">
                  <tr>
                    <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em]">
                      Feature
                    </th>
                    <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em]">
                      Starter
                    </th>
                    <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em]">
                      Dealership
                    </th>
                    <th className="px-5 py-4 text-left text-[11px] font-semibold uppercase tracking-[0.12em]">
                      Group
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {COMPARE_ROWS.map((row) => (
                    <tr key={row.feature}>
                      <td className="px-5 py-4 text-slate-900">{row.feature}</td>
                      {row.values.map((v, i) => (
                        <td key={i} className="px-5 py-4 text-slate-600">
                          {v}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Pricing questions — hairline rows, asymmetric split. */}
      <section className="section bg-white">
        <div className="shell grid gap-8 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">Billing</span>
            <h2 className="h2 mt-4 font-display text-slate-900">Pricing questions</h2>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <dl className="border-t border-slate-200">
              {FAQS.map((f) => (
                <div key={f.q} className="border-b border-slate-200 py-6">
                  <dt className="font-display text-base font-semibold text-slate-900">{f.q}</dt>
                  <dd className="measure mt-3 text-sm text-slate-600">{f.a}</dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* Closing CTA — full-bleed primary band. */}
      <section className="section bg-indigo-700 text-white">
        <div className="shell">
          <Reveal className="mx-auto max-w-2xl text-center">
            <span className="eyebrow text-indigo-200">Next step</span>
            <h2 className="h2 mt-4 font-display text-white">Not sure which plan fits?</h2>
            <p className="mx-auto mt-4 max-w-measure text-indigo-100">
              Tell us how many photos your lot shoots in a month and we will size it with you.
            </p>
            <div className="mt-10">
              <Link href="/contact" className="btn-on-dark">
                Talk to sales
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
