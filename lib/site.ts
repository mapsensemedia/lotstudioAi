/**
 * Canonical public origin, used by metadataBase, robots.txt, and sitemap.xml.
 *
 * These run at build time, so a malformed NEXT_PUBLIC_SITE_URL would throw
 * inside `new URL()` and fail the whole build. Normalise defensively instead:
 * accept a bare host ("lotstudio.ai"), tolerate whitespace and trailing
 * slashes, and fall back to the default rather than throwing.
 */
const FALLBACK = 'https://lotstudio.ai';

function normalise(raw: string | undefined): string {
  const value = (raw ?? '').trim().replace(/\/+$/, '');
  if (!value) return FALLBACK;
  const withScheme = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    return new URL(withScheme).origin;
  } catch {
    return FALLBACK;
  }
}

export const SITE_URL = normalise(process.env.NEXT_PUBLIC_SITE_URL);
