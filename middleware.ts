import { NextResponse, type NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

// Public paths (everything else is gated).
const PUBLIC_PATHS = [
  '/',
  '/about',
  '/contact',
  '/pricing',
  '/faq',
  '/login',
  '/auth/callback',
  // Legal documents must be reachable without a session — customers and their
  // compliance teams read these before they ever have an account.
  '/terms',
  '/privacy',
  '/dpa',
  '/security',
];

function isPublic(pathname: string): boolean {
  if (PUBLIC_PATHS.includes(pathname)) return true;
  if (pathname.startsWith('/_next')) return true;
  if (pathname.startsWith('/favicon')) return true;
  // Crawlers and social-preview scrapers are unauthenticated — these must
  // never redirect to /login or the site is invisible to search and sharing.
  if (pathname === '/robots.txt' || pathname === '/sitemap.xml') return true;
  if (
    pathname.startsWith('/icon') ||
    pathname.startsWith('/apple-icon') ||
    pathname.startsWith('/opengraph-image') ||
    pathname.startsWith('/twitter-image')
  ) {
    return true;
  }
  // Public marketing images served from /public — no session required.
  if (pathname.startsWith('/samples/')) return true;
  if (pathname.startsWith('/hero/')) return true;
  // Machine-to-machine integration endpoints authenticate via the x-api-key header
  // (checked inside each route), so they bypass the Supabase cookie gate.
  if (pathname.startsWith('/api/integrations/')) return true;
  // Signed photo links are loaded by dealership sites and their visitors, who
  // have no session here. The signature is checked inside the route.
  if (pathname.startsWith('/api/public/')) return true;
  return false;
}

export async function middleware(req: NextRequest) {
  const res = NextResponse.next({ request: req });

  // Public paths short-circuit before any Supabase work: a signed photo link is
  // fetched by a dealership site with no cookies to refresh, and constructing
  // the client throws outright when auth is unconfigured — which would turn
  // every public page into a 500.
  if (isPublic(req.nextUrl.pathname)) return res;

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    (process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)!,
    {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (toSet) => {
          for (const { name, value, options } of toSet) {
            res.cookies.set(name, value, options);
          }
        },
      },
    },
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = req.nextUrl;

  if (!user) {
    // API requests get a clean 401 instead of a redirect to HTML.
    if (pathname.startsWith('/api/')) {
      return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }

  return res;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
