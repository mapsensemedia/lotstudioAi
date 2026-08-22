'use client';

import { useState } from 'react';
import BeforeAfter from './BeforeAfter';

export type Sample = {
  key: string;
  label: string;
  caption: string;
  before: string;
  after: string;
};

/**
 * Landing-page showcase: one large drag-to-compare slider with a squared
 * tab row for switching vehicle. Presentation only.
 */
export default function SampleShowcase({ samples }: { samples: Sample[] }) {
  const [active, setActive] = useState(0);
  const sample = samples[active];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Choose a sample vehicle"
        className="flex flex-wrap border border-slate-300 bg-white"
      >
        {samples.map((s, i) => (
          <button
            key={s.key}
            role="tab"
            aria-selected={i === active}
            onClick={() => setActive(i)}
            className={`min-h-[48px] flex-1 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.12em] transition ${
              i === active ? 'bg-indigo-700 text-white' : 'text-slate-700 hover:bg-slate-50'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        <BeforeAfter
          key={sample.key}
          beforeUrl={sample.before}
          afterUrl={sample.after}
          shotType="exterior"
        />
      </div>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-2">
        <p className="text-sm text-slate-600">{sample.caption}</p>
        <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-500">
          Drag to compare
        </p>
      </div>
    </div>
  );
}
