/**
 * Canonical public origin. Set NEXT_PUBLIC_SITE_URL in the environment;
 * the fallback keeps local development and previews working.
 */
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? 'https://lotstudio.ai'
).replace(/\/$/, '');
