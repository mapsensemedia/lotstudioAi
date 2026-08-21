'use client';

import { useState } from 'react';
import { useToast } from '@/components/Toast';
import Reveal from '@/components/Reveal';

const NEXT_STEPS = [
  { n: '01', title: 'We read it', body: 'Your note goes straight to the team that runs the product.' },
  { n: '02', title: 'We reply', body: 'Within one business day, Mon–Fri, 9am–6pm CT.' },
  { n: '03', title: 'We size it', body: 'If it is a volume question, we work out the right plan with you.' },
];

export default function ContactPage() {
  const { toast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState('');
  const [dealership, setDealership] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setTimeout(() => {
      toast({
        kind: 'success',
        title: 'Thanks — we’ll follow up shortly.',
        description: 'A teammate will reach out within one business day.',
      });
      setName('');
      setDealership('');
      setEmail('');
      setMessage('');
      setSubmitting(false);
    }, 250);
  }

  return (
    <div className="bg-white">
      <section className="section-sm pt-16 md:pt-28">
        <div className="shell">
          <Reveal className="max-w-3xl">
            <span className="eyebrow">Contact</span>
            <h1 className="h1 mt-5 font-display font-semibold tracking-tight text-slate-900">
              Talk to us
            </h1>
            <p className="measure mt-6 text-lg text-slate-600">
              Questions about bulk pricing, group rollouts, or custom backdrops? Send us a note.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section-sm">
        <div className="shell grid gap-10 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="card space-y-6 p-6 md:p-10">
              <div className="grid gap-6 sm:grid-cols-2">
                <label className="block">
                  <span className="field-label">Name</span>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="field"
                  />
                </label>
                <label className="block">
                  <span className="field-label">Dealership</span>
                  <input
                    required
                    value={dealership}
                    onChange={(e) => setDealership(e.target.value)}
                    className="field"
                  />
                </label>
              </div>
              <label className="block">
                <span className="field-label">Email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="field"
                />
              </label>
              <label className="block">
                <span className="field-label">Message</span>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="field"
                />
              </label>
              <button type="submit" disabled={submitting} className="btn-primary disabled:opacity-50">
                {submitting ? 'Sending…' : 'Send message'}
              </button>
            </form>
          </Reveal>

          <Reveal className="lg:col-span-4 lg:col-start-9">
            <div className="border-t border-slate-200">
              <div className="border-b border-slate-200 py-6">
                <div className="eyebrow">Email</div>
                <a
                  href="mailto:hello@lotstudio.ai"
                  className="mt-2 inline-flex min-h-[44px] items-center text-slate-900 transition-colors hover:text-indigo-700"
                >
                  hello@lotstudio.ai
                </a>
              </div>
              <div className="border-b border-slate-200 py-6">
                <div className="eyebrow">Hours</div>
                <div className="mt-2 text-sm text-slate-700">Mon–Fri, 9am–6pm CT</div>
              </div>
              <div className="border-b border-slate-200 py-6">
                <div className="eyebrow">Response time</div>
                <div className="mt-2 text-sm text-slate-700">
                  We typically reply within 1 business day.
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* What happens next — tinted band, compact process grid. */}
      <section className="section bg-indigo-50">
        <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-4">
            <span className="eyebrow">After you send</span>
            <h2 className="h2 mt-4 font-display text-slate-900">What happens next</h2>
          </Reveal>
          <Reveal className="lg:col-span-8">
            <ol className="grid gap-x-12 gap-y-10 sm:grid-cols-3">
              {NEXT_STEPS.map((step) => (
                <li key={step.n}>
                  <div className="font-display text-4xl font-medium leading-none text-indigo-500">
                    {step.n}
                  </div>
                  <div className="mt-4 font-display text-lg font-semibold text-slate-900">
                    {step.title}
                  </div>
                  <p className="mt-2 text-sm text-slate-600">{step.body}</p>
                </li>
              ))}
            </ol>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
