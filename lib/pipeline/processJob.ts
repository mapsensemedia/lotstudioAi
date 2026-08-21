import sharp from 'sharp';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { getJob, updateJob } from '@/lib/db';
import { editImageWithOpenAI, type Preset } from './openai';

const PIPELINE_VERSION = '0.5.0-openai-strict';
const STORAGE = './storage';

async function ensureDirs() {
  for (const d of ['outputs', 'thumbs', 'audits']) {
    await fs.mkdir(path.join(STORAGE, d), { recursive: true });
  }
}

export async function processJob(jobId: string): Promise<void> {
  try {
    const job = getJob(jobId);
    if (!job) throw new Error(`job not found: ${jobId}`);
    updateJob(jobId, { status: 'processing', error: null });
    await ensureDirs();

    const timings: Record<string, number> = {};
    const t0 = Date.now();

    const origBuf = await fs.readFile(job.original_path);
    const original_hash = crypto.createHash('sha256').update(origBuf).digest('hex');
    const meta = await sharp(origBuf).metadata();
    const width = meta.width!;
    const height = meta.height!;
    timings.load = Date.now() - t0;

    const t1 = Date.now();
    const outBuf = await editImageWithOpenAI(origBuf, width, height, job.preset as Preset, job.quality, job.shot_type, job.brand);
    timings.openai = Date.now() - t1;

    const t2 = Date.now();
    // Deliverable is JPEG: these are photographs with no alpha, so PNG stored the
    // same picture ~4x larger. 4:4:4 chroma keeps saturated paint and lamp colour
    // crisp; mozjpeg buys a further ~10% at identical quality.
    const outputPath = path.join(STORAGE, 'outputs', `${jobId}.jpg`);
    await sharp(outBuf)
      .jpeg({ quality: 92, chromaSubsampling: '4:4:4', mozjpeg: true })
      .toFile(outputPath);

    // Thumbnail never leaves the dashboard grid, so it can use the efficient format.
    const thumbPath = path.join(STORAGE, 'thumbs', `${jobId}.webp`);
    await sharp(outBuf)
      .resize({ width: 512, height: 512, fit: 'inside' })
      .webp({ quality: 80 })
      .toFile(thumbPath);
    timings.write = Date.now() - t2;
    timings.total = Date.now() - t0;

    const audit = {
      jobId,
      preset: job.preset,
      brand: job.brand,
      shot_type: job.shot_type,
      dimensions: { width, height },
      original_hash,
      pipeline_version: PIPELINE_VERSION,
      model: 'gpt-image-2',
      timings,
      createdAt: new Date().toISOString(),
    };
    const auditPath = path.join(STORAGE, 'audits', `${jobId}.json`);
    await fs.writeFile(auditPath, JSON.stringify(audit, null, 2));

    updateJob(jobId, {
      status: 'done',
      mask_path: null,
      output_path: outputPath,
      thumb_path: thumbPath,
      audit_path: auditPath,
      safety_score: null,
      error: null,
    });
  } catch (err) {
    // Log the real cause server-side; surface only a generic message to users.
    const real = err instanceof Error ? err.message : String(err);
    console.error('[pipeline] job failed:', real);
    try {
      updateJob(jobId, { status: 'failed', error: 'Processing failed. Please try again.' });
    } catch {
      // ignore
    }
  }
}
