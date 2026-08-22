/**
 * Signed public links for processed photos.
 *
 * A dealership site stores the photo URL on its listing and its visitors load
 * that URL directly, so these links must work with no session cookie and must
 * keep working for as long as the listing does. They are therefore unguessable
 * rather than expiring: the filename is signed with HMAC-SHA256 and the
 * signature travels in the query string.
 *
 * That means a link, once handed to a dealership site, is effectively public
 * forever. Rotating PHOTO_LINK_SECRET invalidates every link ever issued —
 * which also breaks the photos already published on listings — so rotate only
 * to revoke, and expect to re-send the affected vehicles afterwards.
 */
import crypto from 'node:crypto';
import { SITE_URL } from './site';

function secret(): string | null {
  // Falls back to the integration key so an existing deployment gains public
  // photo links without a second secret to provision.
  const value = process.env.PHOTO_LINK_SECRET ?? process.env.INTEGRATION_API_KEY ?? '';
  return value.trim() || null;
}

export function signPhotoName(name: string): string | null {
  const key = secret();
  if (!key) return null;
  return crypto.createHmac('sha256', key).update(`outputs/${name}`).digest('hex').slice(0, 32);
}

export function verifyPhotoSignature(name: string, sig: string): boolean {
  const expected = signPhotoName(name);
  if (!expected || sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
}

/**
 * Absolute URL a dealership site can load. Null when no secret is configured,
 * or when the origin is still localhost — a link nobody outside this machine
 * can fetch is worse than no link, because it would publish a broken photo.
 */
export function publicPhotoUrl(name: string): string | null {
  const sig = signPhotoName(name);
  if (!sig) return null;
  const origin = SITE_URL;
  if (/^https?:\/\/(localhost|127\.0\.0\.1|\[::1\])(:|$)/i.test(origin)) return null;
  return `${origin}/api/public/photo/${encodeURIComponent(name)}?sig=${sig}`;
}
