/**
 * Inventory destinations — the dealership sites LotStudio can push photos to.
 *
 * Each site runs its own `inventory-sync` Edge Function, which owns that site's
 * schema. LotStudio only speaks the shared contract, so it never holds a
 * service-role key and never needs to know how a given site stores photos.
 *
 * Configure per destination in the environment:
 *   INVENTORY_EV_URL / INVENTORY_EV_KEY
 *   INVENTORY_MAINLAND_ABBOTSFORD_URL / INVENTORY_MAINLAND_ABBOTSFORD_KEY
 *
 * A destination with no URL or key configured is simply not offered in the UI.
 */
export type DestinationId = 'ev_studio' | 'mainland_abbotsford';

type Destination = {
  id: DestinationId;
  label: string;
  url: string;
  key: string;
};

const CANDIDATES: { id: DestinationId; label: string; urlEnv: string; keyEnv: string }[] = [
  {
    id: 'ev_studio',
    label: 'EV Studio',
    urlEnv: 'INVENTORY_EV_URL',
    keyEnv: 'INVENTORY_EV_KEY',
  },
  {
    id: 'mainland_abbotsford',
    label: 'Mainland Motors Abbotsford',
    urlEnv: 'INVENTORY_MAINLAND_ABBOTSFORD_URL',
    keyEnv: 'INVENTORY_MAINLAND_ABBOTSFORD_KEY',
  },
];

export function listDestinations(): { id: DestinationId; label: string }[] {
  return CANDIDATES.filter(
    (c) => (process.env[c.urlEnv] ?? '').trim() && (process.env[c.keyEnv] ?? '').trim(),
  ).map((c) => ({ id: c.id, label: c.label }));
}

export function getDestination(id: string): Destination | null {
  const c = CANDIDATES.find((x) => x.id === id);
  if (!c) return null;
  const url = (process.env[c.urlEnv] ?? '').trim();
  const key = (process.env[c.keyEnv] ?? '').trim();
  if (!url || !key) return null;
  return { id: c.id, label: c.label, url: url.replace(/\/+$/, ''), key };
}

/** Calls a destination's inventory-sync function. Keys stay server-side. */
export async function callDestination(
  dest: Destination,
  payload: Record<string, unknown>,
  timeoutMs = 60_000,
): Promise<{ status: number; body: any }> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(dest.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-api-key': dest.key },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    let body: any;
    try {
      body = text ? JSON.parse(text) : {};
    } catch {
      body = { error: 'bad_response', detail: text.slice(0, 300) };
    }
    return { status: res.status, body };
  } catch (err) {
    const aborted = err instanceof Error && err.name === 'AbortError';
    return {
      status: aborted ? 504 : 502,
      body: { error: aborted ? 'destination_timeout' : 'destination_unreachable' },
    };
  } finally {
    clearTimeout(timer);
  }
}
