# Linking LotStudio to your Lovable site

This folder is **reference code for your Lovable / Supabase project** — it is not part
of the LotStudio app itself. It lets a "Clean photo" button on your website send an
inventory car image to LotStudio, get back a studio-cleaned version, and save it to
your inventory.

```
Lovable button → Supabase Edge Function (clean-photo) → LotStudio /api/integrations/clean
                          ↑ holds the secret key            ↓ returns cleaned PNG
                 uploads cleaned PNG to Supabase Storage ←──┘
```

The secret API key lives **only** inside the Edge Function, never in browser code.

---

## Step 1 — Set the shared secret on LotStudio (Render)

1. Generate a long random key:
   ```bash
   openssl rand -hex 32
   ```
2. In the Render dashboard → your `lotstudio-ai` service → **Environment**, add:
   - `INTEGRATION_API_KEY` = the value from step 1
3. Commit & push the LotStudio repo changes (the new `/api/integrations/clean` route)
   to `main` so Render redeploys. Or trigger the deploy hook.

## Step 2 — Add the Edge Function in Lovable's Supabase

1. Copy `supabase/functions/clean-photo/index.ts` (in this folder) into your Lovable
   project's Supabase functions. Easiest path: open Lovable, ask it to
   **"add a Supabase Edge Function named `clean-photo`"**, then paste the file.
   (Or with the CLI: `supabase functions deploy clean-photo`.)
2. Set the function's secrets (Supabase → Project Settings → Edge Functions → Secrets):
   - `LOTSTUDIO_URL` = `https://<your-lotstudio>.onrender.com`
   - `LOTSTUDIO_API_KEY` = the same key from Step 1
   (`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically.)

## Step 3 — Wire the button in your Lovable UI

Tell Lovable something like:

> On each car in the inventory, add a **"Clean photo"** button. When clicked, call the
> `clean-photo` Edge Function with the car's image URL, show a loading spinner, then
> replace the displayed image with the returned cleaned URL.

The underlying call it should generate:

```ts
const { data, error } = await supabase.functions.invoke('clean-photo', {
  body: {
    image_url: car.image_url,                 // existing public URL of the photo
    target_bucket: 'inventory',               // your Storage bucket
    target_path: `cleaned/${car.id}.png`,     // where to save the cleaned copy
    preset: 'studio_white',                   // see presets below
    shot_type: 'exterior',                    // 'exterior' | 'interior' | 'detail'
  },
});

if (error) {
  // show an error toast
} else {
  const cleanedUrl = data.url;
  // update the car row, e.g.:
  // await supabase.from('cars').update({ image_url: cleanedUrl }).eq('id', car.id);
}
```

> Tip: save to a **new** path (`cleaned/...`) rather than overwriting the original, so
> you always keep the source photo.

---

## Options

**Presets** (`preset`): `studio_white`, `studio_gray`, `showroom`, `outdoor`,
`neutral_white`, `ai_showroom`, `ai_outdoor`, `ai_luxury`, and three Mainland Motors
branded scenes: `mainland_branded` (grey studio, shield only), `mainland_daylight`
(sunlit showroom, shield + MAINLAND MOTORS lettering) and `mainland_arch` (warm plaster
studio with a glowing arch, shield + MAINLAND MOTORS lettering). The logo or sign is
added by LotStudio; nothing extra to send.

**Shot type** (`shot_type`):
- `exterior` — replaces the background with the studio scene; output is 1536×1152 (4:3) for the three Mainland presets, 1536×1024 otherwise.
- `interior` / `detail` — cleans clutter/reflections but keeps the original framing.

## Notes & limits

- **Timing:** one image takes ~20–90s (occasionally up to ~3 min). The browser shows a
  spinner while it runs. If you ever process many at once, queue them one at a time.
- **The car is never altered** — only the background/surroundings change. That's enforced
  by LotStudio's prompt.
- **Cost:** each clean is one OpenAI image-edit call, billed on the OpenAI key set in Render.
- **Security:** never put `LOTSTUDIO_API_KEY` in client/browser code — only in the
  Edge Function secrets. If it ever leaks, rotate it in both Render and Supabase.

---

# Pushing photos back: the site's `inventory-sync` endpoint

`clean-photo` is pull-based — the website sends a photo out to be cleaned.
The dealership site also exposes its own endpoint for the other direction, so
LotStudio can read a vehicle and write its photo list back.

EV Studio implements this at `https://evstudio.ca/api/public/inventory-sync`
as a normal server route (not a Supabase Edge Function):

- `GET  ?stock_number=A4821&status=all&limit=1` — returns the vehicle
- `POST { vehicles: [{ stock_number, images }] }` — writes whitelisted fields
  (`images`, `images_360`, `video_360_url`, `price`, `mileage`, `status`,
  `description`, colours) and returns a per-item result list
- Auth: `x-api-key` or `Authorization: Bearer`, constant-time compared
  against the site's `LOTSTUDIO_SYNC_KEY`

## Configuring LotStudio

Set the matching pair on Render → Environment:

| Site | URL variable | Key variable |
|---|---|---|
| EV Studio | `INVENTORY_EV_URL` | `INVENTORY_EV_KEY` |
| Mainland Abbotsford | `INVENTORY_MAINLAND_ABBOTSFORD_URL` | `INVENTORY_MAINLAND_ABBOTSFORD_KEY` |

`INVENTORY_EV_URL` is `https://evstudio.ca/api/public/inventory-sync`, and
`INVENTORY_EV_KEY` must be the same string as the site's `LOTSTUDIO_SYNC_KEY`.
A site missing either value is simply not offered in the dashboard, so this can
be rolled out one rooftop at a time.

## What works today

Reordering, setting a primary photo, and removing a photo all work: they only
rewrite the `images` array, which the endpoint accepts.

**Sending a new photo does not work yet.** The endpoint writes the `images`
field but does not accept image files, so a processed photo needs a public home
before its URL can be added. See "Hosting the photos" below.

## Notes on behaviour

**Ordering is array order.** `images[0]` is the primary photo, so "make
primary" is a move to index 0. No ordering column is needed.

**Writes are last-writer-wins.** The endpoint replaces the field wholesale and
has no compare-and-swap, so LotStudio re-reads the vehicle immediately before
every write and refuses with a conflict if the array changed since the operator
last saw it. That narrows the race window; it does not close it. Two edits
inside the same second can still collide.

**A reorder that is not a permutation is rejected** by LotStudio before it is
sent, so a stale client cannot delete photos by submitting a short list.

## Hosting the photos

Unresolved. LotStudio currently stores processed images on its own 1GB Render
disk and serves them from `/api/files/...`, which sits behind the session gate —
so those URLs cannot be loaded by a public listing page. One of these needs to
happen before "send to inventory" can attach anything:

1. **The site accepts image bytes.** Add base64 (or multipart) upload to the
   endpoint, so it stores the file in its own `vehicle-images` bucket and
   appends the resulting URL. Keeps storage and credentials on the site side.
2. **LotStudio uploads to the site's bucket directly**, using a Supabase
   storage key held by LotStudio.
3. **LotStudio hosts the images publicly.** Simplest to build and the worst of
   the three: the 1GB disk fills, and deleting a job would break a live listing.

Option 1 is the recommendation.
