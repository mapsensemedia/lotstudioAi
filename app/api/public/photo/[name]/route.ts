import { NextResponse } from 'next/server';
import fs from 'node:fs/promises';
import path from 'node:path';
import { verifyPhotoSignature } from '@/lib/photo-links';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MIME: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
};

/**
 * Serves one processed photo to anyone holding a valid signature — the
 * dealership site and its visitors have no session here. Outputs only; the
 * signature covers the filename, so it cannot be pointed at another folder.
 */
export async function GET(req: Request, { params }: { params: { name: string } }) {
  const name = params.name;
  if (!name || name.includes('..') || name.includes('/') || name.includes('\\')) {
    return NextResponse.json({ error: 'invalid_name' }, { status: 400 });
  }
  const ext = path.extname(name).toLowerCase();
  if (!MIME[ext]) return NextResponse.json({ error: 'invalid_name' }, { status: 400 });

  const sig = new URL(req.url).searchParams.get('sig') ?? '';
  if (!verifyPhotoSignature(name, sig)) {
    return NextResponse.json({ error: 'bad_signature' }, { status: 403 });
  }

  // Same root the pipeline writes to and /api/files reads from.
  const baseDir = path.resolve('storage', 'outputs');
  const filePath = path.resolve(baseDir, name);
  if (!filePath.startsWith(baseDir + path.sep)) {
    return NextResponse.json({ error: 'invalid_name' }, { status: 400 });
  }

  let buf: Buffer;
  try {
    buf = await fs.readFile(filePath);
  } catch {
    return NextResponse.json({ error: 'not_found' }, { status: 404 });
  }

  return new NextResponse(buf, {
    status: 200,
    headers: {
      'Content-Type': MIME[ext],
      'Content-Length': String(buf.length),
      // Immutable: the signature is tied to the name, and outputs are written once.
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  });
}
