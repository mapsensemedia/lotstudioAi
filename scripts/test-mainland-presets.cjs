// Offline regression: capture the actual multipart request without contacting OpenAI.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const sharp = require('sharp');

const root = path.resolve(__dirname, '..');
process.chdir(root);
const source = path.join(root, 'lib/pipeline/openai.ts');
const compiled = ts.transpileModule(fs.readFileSync(source, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, esModuleInterop: true },
}).outputText;
const mod = new Module(source, module);
mod.filename = source;
mod.paths = Module._nodeModulePaths(path.dirname(source));
mod._compile(compiled, source);
const { editImageWithOpenAI } = mod.exports;

(async () => {
  const input = await sharp({ create: { width: 48, height: 32, channels: 3, background: '#777' } }).png().toBuffer();
  const logo = fs.readFileSync(path.join(root, 'lib/pipeline/assets/mainland-emblem.png'));
  const oldKey = process.env.OPENAI_API_KEY;
  const oldFetch = global.fetch;
  process.env.OPENAI_API_KEY = 'offline-test-not-a-real-key';
  let captured;
  global.fetch = async (url, options) => {
    assert.equal(url, 'https://api.openai.com/v1/images/edits');
    captured = options.body;
    return new Response(JSON.stringify({ data: [{ b64_json: input.toString('base64') }] }), { status: 200 });
  };
  try {
    for (const [preset, scene] of [
      ['mainland_branded', 'pearl-light-gray'],
      ['mainland_concrete', 'Scandinavian light concrete'],
      ['mainland_graphite', 'premium graphite'],
      ['mainland_gallery', 'warm light-greige'],
    ]) {
      await editImageWithOpenAI(input, 48, 32, preset);
      const images = captured.getAll('image[]');
      assert.equal(images.length, 2);
      assert.equal(captured.getAll('image').length, 0);
      assert.equal(images[0].name, 'input.png');
      assert.equal(images[1].name, 'mainland-emblem.png');
      assert.deepEqual(Buffer.from(await images[1].arrayBuffer()), logo);
      assert.match(captured.get('prompt'), /MAINLAND MOTORS/);
      assert.ok(captured.get('prompt').includes(scene));
      assert.ok(captured.get('prompt').includes('Image 1'));
    }
    for (const [preset, shot] of [['studio_white', 'exterior'], ['mainland_branded','interior'], ['mainland_branded','interior_white'], ['mainland_branded','detail']]) {
      await editImageWithOpenAI(input, 48, 32, preset, 'medium', shot);
      assert.equal(captured.getAll('image').length, 1);
      assert.equal(captured.getAll('image[]').length, 0);
      assert.ok(!captured.get('prompt').includes('MAINLAND MOTORS'));
    }
    console.log('PASS: all four branded exterior presets and four unaffected single-image paths');
  } finally {
    global.fetch = oldFetch;
    if (oldKey === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = oldKey;
  }
})().catch((err) => { console.error(err); process.exitCode = 1; });
