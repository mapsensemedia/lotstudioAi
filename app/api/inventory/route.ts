import { NextRequest, NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { callDestination, getDestination, listDestinations } from '@/lib/inventory';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 120;

/** Which destinations are configured — drives the picker in the dashboard. */
export async function GET() {
  return NextResponse.json({ destinations: listDestinations() });
}

/**
 * Proxies one action to a dealership site's inventory-sync function.
 * Sits behind the session gate in middleware, so the destination keys never
 * reach the browser.
 *
 * Actions: lookup | attach | reorder | remove
 * `attach` takes a jobId; the processed output is read from disk here rather
 * than round-tripping image bytes through the browser.
 */
export async function POST(req: NextRequest) {
  let body: {
    destination?: string;
    action?: 'lookup' | 'attach' | 'reorder' | 'remove';
    stock_number?: string;
    jobId?: string;
    images?: string[];
    expected_images?: string[];
    url?: string;
    delete_object?: boolean;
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

  if (body.action === 'attach') {
    // Imported lazily: only `attach` needs a job, and pulling in the native
    // sqlite binding at module scope would take the whole route down with it.
    const { getJob } = await import('@/lib/db');
    const job = body.jobId ? getJob(body.jobId) : undefined;
    if (!job) return NextResponse.json({ error: 'job_not_found' }, { status: 404 });
    if (job.status !== 'done' || !job.output_path) {
      return NextResponse.json({ error: 'job_not_ready' }, { status: 409 });
    }
    let buf: Buffer;
    try {
      buf = await fs.readFile(job.output_path);
    } catch {
      return NextResponse.json({ error: 'output_missing_on_disk' }, { status: 410 });
    }
    const ext = path.extname(job.output_path).toLowerCase();
    const contentType =
      ext === '.png' ? 'image/png' : ext === '.webp' ? 'image/webp' : 'image/jpeg';

    const { status, body: out } = await callDestination(dest, {
      action: 'attach',
      stock_number: stock,
      image_base64: buf.toString('base64'),
      content_type: contentType,
    });
    return NextResponse.json(out, { status });
  }

  const { status, body: out } = await callDestination(dest, {
    action: body.action,
    stock_number: stock,
    images: body.images,
    expected_images: body.expected_images,
    url: body.url,
    delete_object: body.delete_object,
  });
  return NextResponse.json(out, { status });
}
