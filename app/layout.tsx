import './globals.css';
import type { Metadata } from 'next';
import { Montserrat, Poppins } from 'next/font/google';
import Link from 'next/link';
import { ToastProvider } from '@/components/Toast';
import { getSupabaseServer } from '@/lib/supabase/server';
import { SITE_URL } from '@/lib/site';

const montserrat = Montserrat({
  subsets: ['latin'],
  weight: ['500', '600'],
  variable: '--font-montserrat',
  display: 'swap',
});

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-poppins',
  display: 'swap',
});

const DESCRIPTION =
  'Showroom-ready photos for your inventory — replace the background, keep the vehicle.';

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'LotStudio AI — Showroom-ready photos for your inventory',
    template: '%s — LotStudio AI',
  },
  description: DESCRIPTION,
  applicationName: 'LotStudio AI',
  openGraph: {
    type: 'website',
    siteName: 'LotStudio AI',
    title: 'LotStudio AI — Showroom-ready photos for your inventory',
    description: DESCRIPTION,
    url: SITE_URL,
    locale: 'en_CA',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'LotStudio AI — Showroom-ready photos for your inventory',
    description: DESCRIPTION,
  },
  robots: { index: true, follow: true },
};

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

const FOOTER_COLS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: 'Product',
    links: [
      { label: 'Dashboard', href: '/dashboard' },
      { label: 'Magic Eraser', href: '/erase' },
      { label: 'Pricing', href: '/pricing' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'About', href: '/about' },
      { label: 'Contact', href: '/contact' },
      { label: 'FAQ', href: '/faq' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Terms', href: '/terms' },
      { label: 'Privacy', href: '/privacy' },
      { label: 'DPA', href: '/dpa' },
      { label: 'Security', href: '/security' },
    ],
  },
];

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const year = new Date().getFullYear();
  const supabase = getSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return (
    <html lang="en" className={`${montserrat.variable} ${poppins.variable}`}>
      <body>
        <ToastProvider>
          <header className="sticky top-0 z-40 border-b border-slate-200 bg-white">
            <div className="shell flex h-14 items-center justify-between gap-3 md:h-16 md:gap-6">
              <Link
                href="/"
                className="shrink-0 font-display text-base font-semibold tracking-tight min-[360px]:text-lg sm:text-xl md:text-[1.6rem]"
              >
                LotStudio<span className="text-indigo-700"> AI</span>
              </Link>
              <nav className="hidden items-center gap-8 text-sm text-slate-700 lg:flex">
                {NAV_LINKS.map((l) => (
                  <Link
                    key={l.href}
                    href={l.href}
                    className="py-2 transition-colors hover:text-indigo-700"
                  >
                    {l.label}
                  </Link>
                ))}
              </nav>
              <div className="flex shrink-0 items-center gap-1.5 min-[360px]:gap-2 md:gap-4">
                <Link
                  href="/erase"
                  className="hidden items-center px-1 py-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-700 md:inline-flex"
                >
                  Magic Eraser
                </Link>
                {user ? (
                  <form action="/api/auth/signout" method="post">
                    <button
                      type="submit"
                      className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                      title={user.email ?? ''}
                    >
                      Sign out
                    </button>
                  </form>
                ) : (
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center px-1 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
                  >
                    Sign in
                  </Link>
                )}
                <Link href="/dashboard" className="btn-primary btn-compact whitespace-nowrap">
                  Open dashboard
                </Link>
              </div>
            </div>
          </header>

          <main>{children}</main>

          <footer className="border-t border-slate-200 bg-white text-slate-700">
            <div className="shell py-16 md:py-24">
              <div className="grid grid-cols-2 gap-10 md:grid-cols-4 md:gap-8">
                <div className="col-span-2 md:col-span-1">
                  <Link
                    href="/"
                    className="font-display text-2xl font-semibold tracking-tight md:text-[1.75rem]"
                  >
                    LotStudio<span className="text-indigo-700"> AI</span>
                  </Link>
                  <p className="mt-4 max-w-[16rem] text-sm text-slate-600">
                    Studio backgrounds for dealership inventory photos. Vehicle pixels stay
                    untouched.
                  </p>
                </div>
                {FOOTER_COLS.map((col) => (
                  <div key={col.title}>
                    <div className="eyebrow">{col.title}</div>
                    <ul className="mt-4 space-y-3 text-sm">
                      {col.links.map((l) => (
                        <li key={l.label}>
                          <Link
                            href={l.href}
                            className="inline-flex min-h-[44px] items-center text-slate-600 transition-colors hover:text-indigo-700 md:min-h-0"
                          >
                            {l.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
            <div className="hairline">
              <div className="shell flex flex-col items-start justify-between gap-2 py-6 text-xs text-slate-500 sm:flex-row sm:items-center">
                <div>© {year} LotStudio AI. All rights reserved.</div>
                <div>Built for car dealerships.</div>
              </div>
            </div>
          </footer>
        </ToastProvider>
      </body>
    </html>
  );
}
