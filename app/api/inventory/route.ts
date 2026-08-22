import { NextRequest, NextResponse } from 'next/server';
import { findVehicle, getDestination, listDestinations, writeImages } from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

/** Which destinations are configured — drives the picker in the dashboard. */
export async function GET() {
  return NextResponse.json({ destinations: listDestinations() });
}

/**
 * Proxies inventory actions to a dealership site's public API. Sits behind the
 * session gate, so destination keys never reach the browser.
 *
 *   lookup   -> the vehicle and its current photos
 *   reorder  -> rewrite the images array in a new order
 *   remove   -> drop one URL from the images array
 *   attach   -> append photo URLs to the images array
 *
 * `attach` takes URLs, because the site API writes the images field and does
 * not accept image bytes. Whatever calls it must already have the photo hosted
 * somewhere the public site can load.
 */
export async function POST(req: NextRequest) {
  let body: {
    destination?: string;
    action?: 'lookup' | 'attach' | 'reorder' | 'remove';
    stock_number?: string;
    images?: string[];
    urls?: string[];
    expected_images?: string[];
    url?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'invalid_json' }, { status: 400 });
  }

  const dest = getDestination(body.destination ?? '');
  if (!dest) {
    return NextResponse.json({ error: 'unknown_or_unconfigured_destination' }, { status: 400 });
  }
  if (!body.action) return NextResponse.json({ error: 'missing_action' }, { status: 400 });

  const stock = (body.stock_number ?? '').trim();
  if (!stock) return NextResponse.json({ error: 'missing_stock_number' }, { status: 400 });

  const found = await findVehicle(dest, stock);
  if (found.status !== 200 || !found.vehicle) {
    return NextResponse.json(
      { error: found.error ?? 'lookup_failed', stock_number: stock },
      { status: found.status },
    );
  }
  const current = found.vehicle.images;

  if (body.action === 'lookup') {
    return NextResponse.json({
      stock_number: found.vehicle.stock_number ?? stock,
      description: found.vehicle.description,
      images: current,
    });
  }

  if (body.action === 'attach') {
    const urls = (body.urls ?? []).filter((u) => typeof u === 'string' && u.trim());
    if (!urls.length) return NextResponse.json({ error: 'missing_urls' }, { status: 400 });
    const next = [...current, ...urls.filter((u) => !current.includes(u))];
    const res = await writeImages(dest, stock, next, current);
    return NextResponse.json(
      res.status === 200 ? { ok: true, images: next } : { error: res.error, images: res.images },
      { status: res.status },
    );
  }

  if (body.action === 'reorder') {
    const next = body.images;
    if (!Array.isArray(next)) {
      return NextResponse.json({ error: 'missing_images' }, { status: 400 });
    }
    const samePermutation =
      next.length === current.length &&
      [...next].sort().join(' ') === [...current].sort().join(' ');
    if (!samePermutation) {
      return NextResponse.json(
        { error: 'reorder_must_be_a_permutation', images: current },
        { status: 400 },
      );
    }
    const res = await writeImages(dest, stock, next, body.expected_images ?? current);
    return NextResponse.json(
      res.status === 200 ? { ok: true, images: next } : { error: res.error, images: res.images },
      { status: res.status },
    );
  }

  if (body.action === 'remove') {
    const url = body.url;
    if (!url) return NextResponse.json({ error: 'missing_url' }, { status: 400 });
    const idx = current.indexOf(url);
    if (idx === -1) {
      return NextResponse.json({ error: 'image_not_on_vehicle' }, { status: 404 });
    }
    // First match only, so a duplicated URL keeps its other copies.
    const next = [...current.slice(0, idx), ...current.slice(idx + 1)];
    const res = await writeImages(dest, stock, next, current);
    return NextResponse.json(
      res.status === 200 ? { ok: true, images: next } : { error: res.error, images: res.images },
      { status: res.status },
    );
  }

  return NextResponse.json({ error: 'unknown_action' }, { status: 400 });
}
