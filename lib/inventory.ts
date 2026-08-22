/**
 * Inventory destinations — the dealership sites LotStudio can push photos to.
 *
 * Speaks the site's own public API (as built for EV Studio at
 * https://evstudio.ca/api/public/inventory-sync):
 *
 *   GET  ?stock_number=A4821&status=all   -> the vehicle
 *   POST { vehicles: [{ stock_number, images }] }  -> writes whitelisted fields
 *
 * Auth is `x-api-key`, compared constant-time on the site side against its
 * LOTSTUDIO_SYNC_KEY. Keys live only in LotStudio's environment, never in the
 * browser.
 *
 * Configure per destination:
 *   INVENTORY_EV_URL / INVENTORY_EV_KEY
 *   INVENTORY_MAINLAND_ABBOTSFORD_URL / INVENTORY_MAINLAND_ABBOTSFORD_KEY
 *
 * A destination missing either value is not offered in the UI.
 */
export type DestinationId = 'ev_studio' | 'mainland_abbotsford';

export type Destination = {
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

export type Vehicle = {
  id?: string | number;
  stock_number?: string;
  vin?: string;
  images: string[];
  description: string;
  raw: Record<string, any>;
};

const DESCRIPTORS = ['year', 'make', 'model', 'trim', 'title', 'name'];

function describe(row: Record<string, any>): string {
  const parts = DESCRIPTORS.filter((k) => row[k]).map((k) => String(row[k]));
  return parts.join(' ').trim() || (row.vin ? `VIN ${row.vin}` : 'Vehicle');
}

/** The site may return a bare array or wrap it; accept the common shapes. */
function extractRows(body: any): Record<string, any>[] {
  if (Array.isArray(body)) return body;
  for (const key of ['vehicles', 'data', 'results', 'items']) {
    if (Array.isArray(body?.[key])) return body[key];
  }
  if (body && typeof body === 'object' && (body.stock_number || body.vin || body.id)) {
    return [body];
  }
  return [];
}

async function request(
  dest: Destination,
  init: { method: 'GET' | 'POST'; query?: Record<string, string>; body?: unknown },
  timeoutMs = 60_000,
): Promise<{ status: number; body: any }> {
  const url = new URL(dest.url);
  for (const [k, v] of Object.entries(init.query ?? {})) url.searchParams.set(k, v);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url.toString(), {
      method: init.method,
      headers: {
        'x-api-key': dest.key,
        authorization: `Bearer ${dest.key}`,
        ...(init.body ? { 'content-type': 'application/json' } : {}),
      },
      body: init.body ? JSON.stringify(init.body) : undefined,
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

/** Look a vehicle up by stock number. status=all so sold cars are reachable. */
export async function findVehicle(
  dest: Destination,
  stockNumber: string,
): Promise<{ status: number; vehicle: Vehicle | null; error?: string }> {
  const { status, body } = await request(dest, {
    method: 'GET',
    query: { stock_number: stockNumber, status: 'all', limit: '1' },
  });
  if (status === 401) return { status, vehicle: null, error: 'unauthorized' };
  if (status >= 400) return { status, vehicle: null, error: body?.error ?? 'lookup_failed' };

  const rows = extractRows(body);
  const row = rows.find(
    (r) => String(r.stock_number ?? '').trim().toLowerCase() === stockNumber.trim().toLowerCase(),
  );
  if (!row) return { status: 404, vehicle: null, error: 'vehicle_not_found' };

  return {
    status: 200,
    vehicle: {
      id: row.id,
      stock_number: row.stock_number,
      vin: row.vin,
      images: Array.isArray(row.images) ? row.images.filter((u: unknown) => typeof u === 'string') : [],
      description: describe(row),
      raw: row,
    },
  };
}

/**
 * Write the images array back.
 *
 * The site API replaces whitelisted fields wholesale and has no compare-and-
 * swap, so this re-reads immediately before writing and refuses when the array
 * has changed since the caller last saw it. That narrows the window rather
 * than closing it — two writes inside the same second can still race.
 */
export async function writeImages(
  dest: Destination,
  stockNumber: string,
  images: string[],
  expected?: string[],
): Promise<{ status: number; images?: string[]; error?: string }> {
  if (expected) {
    const check = await findVehicle(dest, stockNumber);
    if (check.status !== 200 || !check.vehicle) {
      return { status: check.status, error: check.error ?? 'lookup_failed' };
    }
    if (JSON.stringify(check.vehicle.images) !== JSON.stringify(expected)) {
      return { status: 409, images: check.vehicle.images, error: 'conflict' };
    }
  }

  const { status, body } = await request(dest, {
    method: 'POST',
    body: { vehicles: [{ stock_number: stockNumber, images }] },
  });
  if (status >= 400) return { status, error: body?.error ?? 'write_failed' };

  // Per-item results: surface a failure on our single vehicle rather than
  // trusting the 200 on the envelope.
  const results = extractRows(body);
  const item = results[0];
  if (item && (item.ok === false || item.success === false || item.error)) {
    return { status: 422, error: String(item.error ?? 'write_rejected') };
  }
  return { status: 200, images };
}
