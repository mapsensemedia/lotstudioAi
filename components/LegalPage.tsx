import Link from 'next/link';

export type LegalSection = {
  id: string;
  heading: string;
  body: React.ReactNode;
};

/**
 * Shared shell for the four legal documents. Left rail carries the section
 * index on desktop; body text stays capped at the reading measure.
 */
export default function LegalPage({
  eyebrow,
  title,
  summary,
  updated,
  sections,
}: {
  eyebrow: string;
  title: string;
  summary: string;
  updated: string;
  sections: LegalSection[];
}) {
  return (
    <div className="bg-white">
      <section className="section-sm pt-16 md:pt-28">
        <div className="shell">
          <span className="eyebrow">{eyebrow}</span>
          <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-slate-900">
            {title}
          </h1>
          <p className="measure mt-6 text-lg text-slate-600">{summary}</p>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-600">
            Last updated {updated}
          </p>
        </div>
      </section>

      <section className="section-sm pb-16 md:pb-24">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <nav aria-label="On this page" className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <div className="eyebrow">On this page</div>
              <ol className="mt-4 border-t border-slate-200">
                {sections.map((s, i) => (
                  <li key={s.id} className="border-b border-slate-200">
                    <a
                      href={`#${s.id}`}
                      className="flex min-h-[44px] items-center gap-3 py-2 text-sm text-slate-600 transition-colors hover:text-indigo-700"
                    >
                      <span className="font-display text-xs text-indigo-500">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span>{s.heading}</span>
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>

          <div className="lg:col-span-8 lg:col-start-5">
            <div className="border-t border-slate-200">
              {sections.map((s, i) => (
                <section key={s.id} id={s.id} className="scroll-mt-24 border-b border-slate-200 py-10">
                  <div className="flex items-baseline gap-4">
                    <span className="font-display text-sm font-medium text-indigo-500">
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <h2 className="h3 font-display font-semibold text-slate-900">{s.heading}</h2>
                  </div>
                  <div className="measure mt-4 space-y-4 text-sm leading-relaxed text-slate-700 [&_a]:text-indigo-700 [&_a]:underline [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5">
                    {s.body}
                  </div>
                </section>
              ))}
            </div>

            <div className="mt-10 border border-slate-200 bg-slate-50 p-6">
              <div className="eyebrow">Questions</div>
              <p className="measure mt-3 text-sm text-slate-700">
                For anything in this document, contact us and we will point you to the right
                person.
              </p>
              <div className="mt-6">
                <Link href="/contact" className="btn-secondary btn-sm">
                  Contact us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
