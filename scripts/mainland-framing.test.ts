// Offline: tsc scripts/mainland-framing.test.ts --target es2022 --module commonjs --esModuleInterop --skipLibCheck --outDir .next/frame-test && node --test .next/frame-test/scripts/mainland-framing.test.js
import assert from 'node:assert/strict';
import test from 'node:test';
import sharp from 'sharp';
import { editImageWithOpenAI, type Preset, type ShotType } from '../lib/pipeline/openai';

test('Mainland exterior feed and existing non-Mainland paths', async t => {
  const key = process.env.OPENAI_API_KEY;
  process.env.OPENAI_API_KEY = 'offline-test';
  t.after(() => {
    if (key === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = key;
  });
  let form: FormData;
  let rendered: Buffer;
  t.mock.method(globalThis, 'fetch', async (_url: string, init: RequestInit) => {
    form = init.body as FormData;
    return Response.json({ data: [{ b64_json: rendered.toString('base64') }] });
  });
  async function run(preset: Preset, shot: ShotType, width: number, height: number) {
    // Four edge markers catch vertical and horizontal centre crops.
    rendered = await sharp({ create: { width: width - 32, height: height - 32, channels: 3, background: 'black' } })
      .extend({ top: 16, bottom: 16, background: 'red' })
      .png().toBuffer();
    rendered = await sharp(rendered).extend({ left: 16, right: 16, background: 'blue' }).png().toBuffer();
    return editImageWithOpenAI(rendered, width, height, preset, 'medium', shot);
  }
  for (const [preset, width, height] of [
    ['mainland_daylight', 1536, 1152], ['mainland_arch', 1536, 1024], ['mainland_branded', 1024, 1024],
  ] as const) {
    const out = await run(preset, 'exterior', width, height);
    assert.equal(form!.get('size'), '1536x1152');
    assert.equal(form!.getAll('image[]').length, 2);
    const prompt = String(form!.get('prompt'));
    assert.match(prompt, /10%.*ABOVE the shield/);
    assert.doesNotMatch(prompt, /same scale|leave the sign out|may be partly hidden/);
    if (preset !== 'mainland_branded') assert.match(prompt, /MAINLAND MOTORS/);
    const { data, info } = await sharp(out).removeAlpha().raw().toBuffer({ resolveWithObject: true });
    assert.deepEqual([info.width, info.height], [1536, 1152]);
    const pixel = (x: number, y: number) => data.readUIntBE((y * info.width + x) * 3, 3);
    const dx = width === height ? 192 : 0;
    const dy = height === 1024 && width > height ? 64 : 0;
    assert.equal(pixel(768, dy + 5), 0xff0000);
    assert.equal(pixel(768, 1151 - dy - 5), 0xff0000);
    assert.equal(pixel(dx + 5, 576), 0x0000ff);
    assert.equal(pixel(1535 - dx - 5, 576), 0x0000ff);
  }
  for (const shot of ['exterior', 'interior', 'interior_white', 'detail'] as const) {
    const exterior = shot === 'exterior';
    const out = await run(exterior ? 'studio_white' : 'mainland_daylight', shot, 1024, 1536);
    assert.equal(form!.get('size'), exterior ? '1536x1024' : '1024x1536');
    assert.ok(form!.has('image') && !form!.has('image[]'));
    const { width, height } = await sharp(out).metadata();
    assert.deepEqual([width, height], exterior ? [1536, 1024] : [1024, 1536]);
  }
});
