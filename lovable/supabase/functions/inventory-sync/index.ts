// Supabase Edge Function: inventory-sync
// ---------------------------------------------------------------------------
// Deploy this in a DEALERSHIP site's Supabase project (EV Studio, Mainland
// Abbotsford, ...), not in the LotStudio repo. It is the write-side companion
// to `clean-photo`: LotStudio pushes finished photos onto a vehicle here.
//
// Schema this targets (EV Studio):
//   public.vehicles
//     stock_number  text, nullable, UNIQUE
//     images        text[] NOT NULL DEFAULT empty   <- ordered; images[0] is primary
//   Storage bucket: vehicle-images (public)
//
// If another rooftop's schema differs, change THIS FILE for that project.
// LotStudio only ever speaks this contract, so it never learns any site's
// schema and never holds a service-role key.
//
// Required secrets (Project Settings -> Edge Functions -> Secrets):
//   LOTSTUDIO_SYNC_KEY   shared secret; LotStudio sends it as x-api-key
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are injected automatically.
// ---------------------------------------------------------------------------

import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const BUCKET = 'vehicle-images';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers':
    'authorization, x-client-info, apikey, content-type, x-api-key',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'content-type': 'application/json' },
  });
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Fields surfaced so the operator can confirm the right car before writing. */
const DESCRIPTORS = ['year', 'make', 'model', 'trim', 'title', 'name'];

function describe(row: Record<string, unknown>): string {
  const parts = DESCRIPTORS.filter((k) => row[k]).map((k) => String(row[k]));
  const label = parts.join(' ').trim();
  return label || (row.vin ? `VIN ${String(row.vin)}` : 'Vehicle');
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'method_not_allowed' }, 405);

  const expected = (Deno.env.get('LOTSTUDIO_SYNC_KEY') ?? '').trim();
  if (!expected) return json({ error: 'server_not_configured' }, 500);
  const provided = (req.headers.get('x-api-key') ?? '').trim();
  if (!provided || !timingSafeEqual(provided, expected)) {
    return json({ error: 'unauthorized' }, 401);
  }

  let body: {
    action?: 'lookup' | 'attach' | 'reorder' | 'remove';
    stock_number?: string;
    image_base64?: string;
    content_type?: string;
    images?: string[];
    expected_images?: string[];
    url?: string;
    delete_object?: boolean;
  };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'invalid_json' }, 400);
  }

  const stock = (body.stock_number ?? '').trim();
  if (!body.action) return json({ error: 'missing_action' }, 400);
  if (!stock) return json({ error: 'missing_stock_number' }, 400);

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL')!,
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
  );

  // stock_number is UNIQUE but nullable. Matching an empty string would hit no
  // rows rather than every NULL row, and the guard above rejects blanks anyway.
  const { data: vehicle, error: findErr } = await supabase
    .from('vehicles')
    .select('*')
    .eq('stock_number', stock)
    .maybeSingle();

  if (findErr) return json({ error: 'lookup_failed', detail: findErr.message }, 500);
  if (!vehicle) return json({ error: 'vehicle_not_found', stock_number: stock }, 404);

  const current: string[] = Array.isArray(vehicle.images) ? vehicle.images : [];

  // ---- lookup -------------------------------------------------------------
  if (body.action === 'lookup') {
    return json({
      stock_number: stock,
      id: vehicle.id ?? null,
      description: describe(vehicle),
      images: current,
    });
  }

  // ---- attach -------------------------------------------------------------
  if (body.action === 'attach') {
    if (!body.image_base64) return json({ error: 'missing_image_base64' }, 400);
    const contentType = body.content_type || 'image/jpeg';
    const ext = contentType.includes('png')
      ? 'png'
      : contentType.includes('webp')
        ? 'webp'
        : 'jpg';
    const safeStock = stock.replace(/[^a-zA-Z0-9._-]/g, '-');
    const path = `${safeStock}/${crypto.randomUUID()}.${ext}`;

    let bytes: Uint8Array;
    try {
      bytes = Uint8Array.from(atob(body.image_base64), (c) => c.charCodeAt(0));
    } catch {
      return json({ error: 'invalid_base64' }, 400);
    }

    const { error: upErr } = await supabase.storage
      .from(BUCKET)
      .upload(path, bytes, { contentType, upsert: false });
    if (upErr) return json({ error: 'upload_failed', detail: upErr.message }, 500);

    const { data: pub } = supabase.storage.from(BUCKET).getPublicUrl(path);
    const url = pub.publicUrl;

    // Re-read immediately before writing so a concurrent edit made during the
    // upload is not clobbered by a stale array.
    const { data: fresh } = await supabase
      .from('vehicles')
      .select('images')
      .eq('stock_number', stock)
      .maybeSingle();
    const base: string[] = Array.isArray(fresh?.images) ? fresh!.images : current;
    const next = [...base, url];

    const { error: updErr } = await supabase
      .from('vehicles')
      .update({ images: next })
      .eq('stock_number', stock);
    if (updErr) {
      await supabase.storage.from(BUCKET).remove([path]);
      return json({ error: 'attach_failed', detail: updErr.message }, 500);
    }
    return json({ ok: true, url, images: next, position: next.length - 1 });
  }

  // ---- reorder ------------------------------------------------------------
  // Compare-and-swap. The caller sends the array it believes is current; if the
  // site changed underneath, refuse rather than silently discarding that edit.
  if (body.action === 'reorder') {
    const next = body.images;
    if (!Array.isArray(next)) return json({ error: 'missing_images' }, 400);
    const expectedNow = body.expected_images;
    if (
      Array.isArray(expectedNow) &&
      JSON.stringify(expectedNow) !== JSON.stringify(current)
    ) {
      return json({ error: 'conflict', images: current }, 409);
    }
    const samePermutation =
      next.length === current.length &&
      [...next].sort().join(' ') === [...current].sort().join(' ');
    if (!samePermutation) {
      return json({ error: 'reorder_must_be_a_permutation', images: current }, 400);
    }

    const { error: updErr } = await supabase
      .from('vehicles')
      .update({ images: next })
      .eq('stock_number', stock);
    if (updErr) return json({ error: 'reorder_failed', detail: updErr.message }, 500);
    return json({ ok: true, images: next });
  }

  // ---- remove -------------------------------------------------------------
  if (body.action === 'remove') {
    const url = body.url;
    if (!url) return json({ error: 'missing_url' }, 400);
    if (!current.includes(url)) return json({ error: 'image_not_on_vehicle' }, 404);

    // Removes the first match only, so a duplicated URL keeps its other copies.
    const idx = current.indexOf(url);
    const next = [...current.slice(0, idx), ...current.slice(idx + 1)];

    const { error: updErr } = await supabase
      .from('vehicles')
      .update({ images: next })
      .eq('stock_number', stock);
    if (updErr) return json({ error: 'remove_failed', detail: updErr.message }, 500);

    // Unlink by default. Only drop the stored object when explicitly asked and
    // nothing in the array still points at it.
    let objectDeleted = false;
    if (body.delete_object && !next.includes(url)) {
      const marker = `/${BUCKET}/`;
      const at = url.indexOf(marker);
      if (at !== -1) {
        const path = decodeURIComponent(url.slice(at + marker.length));
        const { error: delErr } = await supabase.storage.from(BUCKET).remove([path]);
        objectDeleted = !delErr;
      }
    }
    return json({ ok: true, images: next, object_deleted: objectDeleted });
  }

  return json({ error: 'unknown_action' }, 400);
});
