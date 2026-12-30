import sharp from 'sharp';
import { BRAND_LOGO_PNG, type LogoBrand } from './brandLogos';

export type Preset =
  | 'studio_white'
  | 'studio_gray'
  | 'showroom'
  | 'outdoor'
  | 'neutral_white'
  | 'ai_showroom'
  | 'ai_outdoor'
  | 'ai_luxury'
  | 'mainland_branded'
  | 'mainland_daylight'
  | 'mainland_arch';

const SCENE: Record<Preset, string> = {
  studio_white:
    'a clean neutral pure white dealership photography studio with a soft natural floor reflection',
  studio_gray:
    'a clean neutral light gray dealership photography studio with soft even lighting',
  showroom:
    'a clean modern car dealership showroom interior with a polished light floor and soft overhead lights',
  outdoor:
    'a clean empty outdoor dealership lot with smooth asphalt and a soft natural sky',
  neutral_white:
    'a clean neutral pure white dealership studio background',
  ai_showroom:
    'a photorealistic professional car dealership showroom interior with polished concrete floor and soft overhead studio lighting',
  ai_outdoor:
    'a photorealistic outdoor dealership lot with smooth asphalt and soft natural daylight',
  ai_luxury:
    'a photorealistic luxury dealership showroom with polished marble floor and warm accent spotlights',
  mainland_branded:
    'a photorealistic premium dealership photo studio built as real 3D architecture and seen from the exact camera position, height and angle of the original photo: ' +
    'a seamless curved cyclorama wall in soft warm light grey, not white, sweeping smoothly into the floor with no corners or seams; ' +
    'a band of slightly darker grey vertical fluted panelling along the upper wall with real depth and a fine shadow in each groove; ' +
    'and a continuous recessed light cove where the wall meets the ceiling, giving soft, even, daylight-balanced light from above. ' +
    'The floor is smooth polished pale grey concrete showing a faint, physically correct reflection of the vehicle and a tight dark contact shadow under each tyre. ' +
    'Mounted on the wall directly behind the vehicle and above its roofline is the dealership emblem from the second attached image, built as a physical dimensional sign about 8 cm thick with satin painted faces, standing slightly off the wall with a soft shadow beneath and a faint warm halo behind. ' +
    'Reproduce that emblem exactly as supplied, with the same shield shape and proportions, maroon red upper pieces and green lower pieces, and the M formed by the gap between them. ' +
    'Show it once only, at about one eighth of the image height, in correct perspective for the wall and slightly softer in focus than the vehicle. ' +
    'Keep the entire emblem visible above the roof with clear wall on all sides. It must never overlap, touch, reflect on or appear on the vehicle. ' +
    'No other text, lettering, signage, logos, props, furniture, people or other vehicles anywhere in the scene',
  mainland_daylight:
    'the sunlit architectural showroom with the Mainland Motors wall sign that is defined under SCENE SPECIFICATION below',
  mainland_arch:
    'the warm plaster studio with a glowing light arch and the Mainland Motors wall sign that is defined under SCENE SPECIFICATION below',
};

// Presets whose scene references a brand emblem or wall sign. For these the
// reference is sent to the model as a second input image.
const PRESET_LOGO: Partial<Record<Preset, LogoBrand>> = {
  mainland_branded: 'mainland_motors',
  mainland_daylight: 'mainland_motors_sign',
  mainland_arch: 'mainland_motors_sign',
};

// ---------------------------------------------------------------------------
// Detailed scene specifications
//
// One sentence is enough for a plain studio. An architectural scene with a wall
// sign needs every element pinned down, or the model builds a different room for
// each photo of the same car. Presets listed in SCENE_SPEC therefore get their
// own labelled SCENE SPECIFICATION section (camera, architecture, light, floor,
// sign, finish) instead of a single sentence.
//
// The layout follows OpenAI's image prompting guidance: labelled sections in the
// order scene, subject, details, constraints; every input image identified by
// number and purpose; required wording quoted, spelled out and limited to
// "exactly once"; "real photograph" with named materials, light and colour
// temperature rather than mood words; photorealistic contact shadows.
// ---------------------------------------------------------------------------

const MAINLAND_SIGN_TEXT = 'MAINLAND MOTORS';

const SPEC_CAMERA =
  "- Camera: keep the original photo's camera exactly: same position, height, tilt and lens. Draw the room in that same eye-level perspective, with verticals that agree with the vehicle, so the floor plane runs under the tyres and the wall-to-floor line sits where a wall about 6 metres behind the vehicle would appear from that camera.";

// Mainland inventory cards and the dealer feed use a 4:3 frame.
const SPEC_FRAMING =
  '- Framing: compose a full 4:3 landscape listing photo. Keep the entire visible vehicle centred horizontally, leaving at least 8% of the frame width clear on EACH side and 9% of the height as floor below the tyres. Keep the top third for the wall sign, with at least 10% of the image height as clear wall ABOVE the shield and a visible gap below the sign before the roof. If the input is tight, extend the background and fit the whole vehicle uniformly into that space. Never crop or stretch the vehicle, invent missing parts, clip or omit the sign, or add borders.';

// `shadow` says where the sign's own shadow falls, which depends on the scene's light.
function specSign(shadow: string): string[] {
  return [
    `- Wall sign: the dealership sign shown in image 2: the shield emblem with the words "${MAINLAND_SIGN_TEXT}" in one line directly beneath it. Build it as real dimensional signage fixed to the back wall: the shield as one solid sign about 4 cm thick with satin painted faces, and each letter as a separate solid letter about 3 cm thick in satin dark charcoal (colour close to #2B2B2B), all pin-mounted about 2 cm off the wall so that ${shadow}. Light it with the same light as the wall around it.`,
    `- Sign accuracy: copy the emblem and the lettering exactly from image 2: the same shield outline, the same maroon-red upper pieces, black M and green lower piece, the same bold geometric sans-serif capitals, the same letter spacing and the same size relationship between emblem and lettering. The lettering must read exactly "${MAINLAND_SIGN_TEXT}" (M-A-I-N-L-A-N-D, one space, M-O-T-O-R-S), correctly spelled. Do not redraw, restyle, recolour, simplify, outline or add anything to the emblem or the lettering. The sign appears exactly once.`,
    '- Sign placement: mount the complete shield and lettering together on the back wall, centred above the roofline in the wall’s perspective. Aim for 29–32% of the frame width. Reduce the entire sign proportionally if needed to fit within the framing margins. Keep every edge of the shield and every letter visible, clear of the vehicle.',
  ];
}

const SPEC_FINISH =
  '- Photographic finish: the result must read as one real photograph taken with the same camera as the vehicle photo, not a render. Give the room the same exposure, white balance, contrast, sharpness and fine sensor grain as the vehicle, and a deep depth of field with the back wall only very slightly softer than the vehicle. No haze, glow, bloom, lens flare, vignette, HDR look, colour grading or heavy retouching.';

const SPEC_NOTHING_ELSE =
  '- Nothing else: apart from the sign there is no text, lettering, signage, logo, poster, screen, plant, furniture, prop, person or other vehicle anywhere in the scene, and no light fitting other than what is specified above.';

const SCENE_SPEC: Partial<Record<Preset, string[]>> = {
  // Sunlit gallery: tall panelled micro-cement wall, window wall at one side,
  // raking daylight. Daylight suits lot photos, which are shot outdoors.
  mainland_daylight: [
    SPEC_CAMERA,
    SPEC_FRAMING,
    '- Back wall: a tall wall, about 5 metres high and continuing above the top of the frame, in smooth light warm-grey micro-cement plaster (colour close to #D8D4CE) with a fine natural trowel texture and no gloss. It is divided into large full-height vertical panels of varying widths by thin recessed shadow-gap joints, and some panels stand a few centimetres proud of their neighbours as shallow full-height piers, so the wall has real depth and soft vertical shadow lines. No horizontal joints.',
    '- Windows: at the left edge of the frame (use the right edge instead only if the vehicle is clearly lit from the right), a side wall of floor-to-ceiling glazing with slim matte-black mullions and one thin horizontal transom, seen at a steep angle so it fills no more than about one eighth of the image width. Through the glass: bright, softly overexposed daylight and out-of-focus green trees. No buildings, vehicles, people or text outside.',
    '- Light: natural daylight from those windows is the only light source, daylight-balanced (about 5500 K). It rakes across the back wall as broad, soft-edged diagonal bands of sunlight alternating with the soft shadows of the window frames, brightest near the windows and fading away from them, and it lays long soft window-shaped patches of light across the floor. Its direction, softness and colour temperature must agree with the light already on the vehicle. The vehicle itself stands in bright open shade between the sun patches: do not add sun patches, shadow bands, highlights or reflections to the vehicle.',
    '- Floor: polished pale grey concrete with a satin sheen, not a mirror, with subtle natural mottling and no tiles, lines, joints, drains or markings. It carries a faint, blurred, physically correct reflection of the vehicle and of the bright windows, a tight dark photorealistic contact shadow under each tyre, and a soft shadow under the body that falls away from the window side.',
    ...specSign('each piece casts a short soft shadow on the wall, falling away from the window light'),
    SPEC_FINISH,
    SPEC_NOTHING_ELSE,
  ],
  // Warm plaster studio: one rounded portal recess outlined by a concealed
  // warm LED line. The line is placed in image space (near the top and one side
  // edge) so there is always clear wall for the sign above the roofline.
  mainland_arch: [
    SPEC_CAMERA,
    SPEC_FRAMING,
    '- Back wall: one seamless wall of smooth warm greige plaster (colour close to #D5CCBE), matte, with a very fine hand-trowelled texture, continuing above the top of the frame. No panel joints and no windows.',
    '- Light arch: built into that wall is a single large shallow recess, a few centimetres deep, shaped like a wide portal with generously rounded upper corners, large enough that the vehicle and the sign sit well inside it. A concealed LED strip runs continuously around the inner edge of the recess and grazes the plaster, so the outline shows as one unbroken, even line of warm-white light (about 2800 K) with a soft glow that fades smoothly a short way onto the wall on both sides. In the image, the top run of the outline lies close to the top edge of the frame, one upright rises from the floor close to the left edge of the frame, a large-radius rounded corner joins them, and the outline continues out of frame on the right. No visible LED dots, no tube, no second line and no colour other than warm white. Keep the line continuous, smooth and geometrically clean, with clear plaster between it and the sign.',
    '- Light: the room is lit by a large, soft, neutral-white source overhead and out of frame, whose direction, softness and colour temperature agree with the light already on the vehicle. The glowing outline is only an accent: it warms the plaster beside it and leaves a faint warm sheen on the floor at the foot of the wall, but it must not tint, relight or reflect on the vehicle.',
    '- Floor: smooth warm-grey micro-cement (colour close to #A9A196) with a matte-satin finish, seamless, with no tiles, lines, joints, drains or markings. It carries only a faint, blurred reflection of the vehicle, a tight dark photorealistic contact shadow under each tyre, and a soft shadow under the body.',
    ...specSign('each piece casts a short soft shadow on the wall directly below it'),
    SPEC_FINISH,
    SPEC_NOTHING_ELSE,
  ],
};

function buildPrompt(preset: Preset, neutralizePlate: boolean): string {
  // The number-plate holder / frame around the plate can carry a dealership's
  // branding. When a photo belongs to a brand whose policy is "neutralize"
  // (e.g. an EV Studio car wearing a Mainland Motors frame), strip that branding
  // to a plain frame instead of the usual "leave the plate exactly as-is".
  const plateLines = neutralizePlate
    ? [
        '- Keep the license plate itself — its position, size, shape and any registration characters — exactly as-is; do not relocate, resize, or restyle the plate',
        '- REMOVE all dealership branding from the number-plate holder / surround / frame around the plate: erase any dealership name, logo, website, phone number, or other printed text on that frame, leaving a plain, clean, unbranded frame of the same shape and colour',
        '- Do NOT invent or add any new text, logo, or branding of your own on the plate or its frame',
      ]
    : [
        '- Preserve license plate position and shape (text may be left blank or kept as-is, but do not relocate it)',
      ];
  const sceneSpec = SCENE_SPEC[preset];
  const hasReference = Boolean(PRESET_LOGO[preset]);
  // Presets with a full scene specification name the input images up front and
  // carry their own light and perspective rules, so the three generic branded
  // lines below are only used by the one-sentence branded scene.
  const inputLines =
    sceneSpec && hasReference
      ? [
          'INPUT IMAGES:',
          '- Image 1 is the vehicle photo to edit. The vehicle in it is the subject and must be preserved exactly as described below.',
          '- Image 2 is only a reference for the wall sign. Nothing from image 2 may appear on, in front of or reflected in the vehicle, and its plain background is not part of the scene.',
          '',
        ]
      : [];
  const specLines = sceneSpec
    ? ['', 'SCENE SPECIFICATION (build the new background exactly like this):', ...sceneSpec]
    : [];
  const brandedLines = hasReference && !sceneSpec
    ? [
        '- The FIRST attached image is the vehicle photo to edit. The SECOND attached image is only a reference for the wall emblem; never place it on the vehicle',
        "- Match the studio's light direction, softness and colour temperature to the light already on the vehicle. Do not relight the vehicle",
        '- Keep the floor line and wall perspective consistent with the original camera height and angle',
        SPEC_FRAMING,
      ]
    : [];
  return [
    'TASK: Clean and professionalize this vehicle listing photo.',
    '',
    ...inputLines,
    'ABSOLUTE RULE — VEHICLE IS IMMUTABLE:',
    'Treat the vehicle in the input image as a fixed, locked, untouchable object. Reproduce the vehicle pixel-accurately — same outline, same paint, same wheels, same badges, same lights, same trim, same windows, same mirrors, same panel gaps, same reflections that are already on it, ' +
      (hasReference ? 'same camera angle.' : 'same position in the frame, same scale, same camera angle.'),
    'The vehicle in the output MUST be visually indistinguishable from the vehicle in the input.',
    '',
    'STRICT REQUIREMENTS:',
    '- Preserve the EXACT vehicle shape and geometry',
    '- Preserve all manufacturer details and badges (every emblem, every letter, every logo identical)',
    '- Preserve exact wheel/rim design (same spoke count, same finish, same brake calipers)',
    '- Preserve exact paint color and finish (do not shift hue, do not change gloss, do not re-saturate)',
    '- Preserve headlights, taillights, mirrors, trim, and body lines (every contour identical)',
    ...plateLines,
    '- Preserve window tint exactly',
    '- Preserve ride height and wheel position exactly',
    '- Do NOT redesign, restyle, or "improve" the vehicle in any way',
    hasReference
      ? '- Do NOT change perspective or camera angle. Only uniform scaling and translation of the whole vehicle together are allowed to leave the specified margins.'
      : '- Do NOT change perspective, framing, or camera angle',
    '- Do NOT alter proportions',
    '- Do NOT add aftermarket modifications, spoilers, decals, or accessories',
    '- Do NOT hallucinate new reflections, highlights, or features on the body',
    '- Do NOT change panel gaps, contours, or sheet-metal lines',
    '- Do NOT make the car look CGI, plastic, or rendered',
    '- Do NOT oversaturate, over-sharpen, or over-smooth the vehicle',
    '',
    'ALLOWED CHANGES (background and environment ONLY):',
    `- Replace the background with ${SCENE[preset]}`,
    ...brandedLines,
    '- Remove background distractions: other vehicles, people, poles, signs, dealership buildings, dirt, clutter, debris',
    '- Improve overall lighting consistency on the scene',
    '- Reduce harsh ambient shadows in the surroundings',
    '- Add a soft, realistic contact shadow directly under the vehicle to ground it in the new scene',
    '- Slightly enhance sharpness and clarity (do not over-process)',
    '- Clean floor reflections naturally',
    '- Improve overall professionalism',
    ...specLines,
    '',
    'STYLE:',
    'Photorealistic automotive dealership photography. Natural lighting. OEM-accurate appearance. High-end but realistic. Not CGI. Not stylized. Not over-edited.',
    '',
    'FINAL CHECK BEFORE OUTPUT:',
    'If you cannot reproduce the vehicle exactly, prefer leaving it untouched. The background may change; the vehicle may NOT.',
  ].join('\n');
}

function pickSize(width: number, height: number): '1024x1024' | '1536x1024' | '1024x1536' {
  const aspect = width / height;
  if (aspect > 1.2) return '1536x1024';
  if (aspect < 0.83) return '1024x1536';
  return '1024x1024';
}

// Default delivered dimensions for exterior background-replacement.
const OUTPUT_W = 1536;
const OUTPUT_H = 1024;
// All OpenAI calls forced to medium quality — this gave the sharpest, cleanest
// output in testing. (High + "smooth/even" prompt wording softened the whole image.)
const FIXED_QUALITY: Quality = 'medium';
// Default exterior and Magic Eraser size.
const FIXED_GEN_SIZE = '1536x1024' as const;
const MAINLAND_H = 1152; // 1536 × 1152 = 4:3
// Hard cap so a hung upstream call can't leave a job stuck on "processing".
const UPSTREAM_TIMEOUT_MS = 180_000;

export type Quality = 'low' | 'medium' | 'high';
export type ShotType = 'exterior' | 'interior' | 'detail' | 'interior_white';

// Dealership identity attached to a job (supplied by the calling site, e.g. Lovable).
export type Brand = 'ev_studio' | 'mainland_motors';

// Per-brand policy for the number-plate holder / frame.
//   'neutralize' → strip any dealership branding on the frame to a plain frame
//   'keep'       → leave the plate and its frame exactly as-is (current behaviour)
// Only applies to exterior shots (interior/detail have no visible plate).
export const PLATE_POLICY: Record<Brand, 'neutralize' | 'keep'> = {
  ev_studio: 'neutralize',
  mainland_motors: 'keep',
};

function buildInteriorPrompt(): string {
  return [
    'TASK: Clean up this vehicle interior photo for a dealership listing.',
    '',
    'ABSOLUTE RULE — VEHICLE INTERIOR IS IMMUTABLE:',
    'Reproduce every dashboard surface, control, screen, gauge, seat, panel, stitching, leather/cloth texture, and trim element pixel-accurately. Treat the entire vehicle interior shown in the input as a fixed, locked, untouchable object.',
    '',
    'ALLOWED CHANGES (distractions only):',
    '- Remove printed papers, dealer cards, floor mats with logos or text, paperwork, or any non-OEM printed materials lying on seats, floors, dashboards, or center console',
    '- Remove dust, fingerprints, smudges, and light dirt from glass, screens, and plastic surfaces',
    '- Remove harsh ambient reflections of the surrounding shop / building visible in windows, screens, or chrome',
    '- Remove any people, hands, or photographer reflections visible in glass',
    '- Even out lighting on interior surfaces slightly',
    '',
    'DO NOT:',
    '- Change the steering wheel, gear lever, dashboard layout, screens, infotainment UI, instrument cluster readings, button labels, or seat design',
    '- Re-color any surface, stitching, or trim',
    '- Move, rotate, or rescale any control',
    '- Replace OEM badges, logos, or screen graphics',
    '- Make the interior look CGI, plastic, or rendered',
    '- Invent new surfaces, new reflections, or new lighting that wasn\'t there',
    '',
    'STYLE: Photorealistic OEM-accurate vehicle interior photography. Natural even lighting. Not CGI.',
  ].join('\n');
}

function buildInteriorWhitePrompt(): string {
  return [
    'TASK: Clean up this vehicle interior photo for a dealership listing, and replace ONLY the outdoor scene visible through the glass with a clean white background.',
    '',
    'ABSOLUTE RULE — VEHICLE INTERIOR IS IMMUTABLE:',
    'Reproduce every dashboard surface, control, screen, gauge, seat, panel, stitching, leather/cloth texture, and trim element pixel-accurately. Treat the entire vehicle interior shown in the input as a fixed, locked, untouchable object.',
    '',
    'BACKGROUND REPLACEMENT (glass regions ONLY):',
    '- Replace whatever is visible OUTSIDE the vehicle through the windshield, side windows, rear glass, and any open door opening with a clean, evenly lit, pure white background (no gradient, no sky, no trees, no other cars, no buildings, no lot).',
    '- Keep the window frames, pillars, A-pillars, door edges, mirrors, glass edges, and any dashboard elements in front of the glass exactly as the original pixels.',
    '- Do NOT let the white bleed onto the dashboard, screens, trim, or any cabin surface. The boundary between the white glass area and the cabin must stay crisp and match the original window openings exactly.',
    '',
    'ALLOWED CHANGES (distractions only, inside the cabin):',
    '- Remove printed papers, dealer cards, floor mats with logos or text, paperwork, or any non-OEM printed materials lying on seats, floors, dashboards, or center console',
    '- Remove dust, fingerprints, smudges, and light dirt from glass, screens, and plastic surfaces',
    '- Remove any people, hands, or photographer reflections visible in glass',
    '- Even out lighting on interior surfaces slightly',
    '',
    'DO NOT:',
    '- Change the steering wheel, gear lever, dashboard layout, screens, infotainment UI, instrument cluster readings, button labels, or seat design',
    '- Repaint or "fix" the display screens — leave every on-screen graphic, map, and readout exactly as the original pixels, even if it reflects the old outdoor scene',
    '- Re-color any surface, stitching, or trim',
    '- Move, rotate, or rescale any control',
    '- Replace OEM badges, logos, or screen graphics',
    '- Make the interior look CGI, plastic, or rendered',
    '- Invent new surfaces, new reflections, or new lighting that wasn\'t there',
    '',
    'STYLE: Photorealistic OEM-accurate vehicle interior photography with a clean pure-white through-glass background. Natural even lighting. Not CGI.',
  ].join('\n');
}

function buildDetailPrompt(): string {
  return [
    'TASK: Clean up this vehicle detail close-up for a dealership listing.',
    '',
    'ABSOLUTE RULE — THE SUBJECT IS IMMUTABLE:',
    'The detail part (e.g. gear lever, instrument cluster, badge, control, wheel, infotainment screen) must be reproduced pixel-accurately. Same shape, same color, same labels, same readings, same reflections that are already on it.',
    '',
    'ALLOWED CHANGES:',
    '- Remove dust, fingerprints, smudges, fibers, and lint',
    '- Remove distracting background clutter visible at the edges of the frame',
    '- Remove harsh ambient reflections of the surrounding shop on glass or chrome',
    '- Even out lighting slightly',
    '',
    'DO NOT:',
    '- Change any text, label, readout, number, or icon on the detail part',
    '- Re-color any surface',
    '- Resize, rotate, or recompose the detail part',
    '- Make it look CGI, plastic, or rendered',
    '- Invent new reflections, highlights, or features',
    '',
    'STYLE: Photorealistic OEM-accurate close-up automotive photography. Natural lighting. Not CGI.',
  ].join('\n');
}

export async function editImageWithOpenAI(
  origBuf: Buffer,
  width: number,
  height: number,
  preset: Preset,
  quality: Quality = 'medium',
  shotType: ShotType = 'exterior',
  brand: Brand | null = null,
): Promise<Buffer> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('service_misconfigured');

  // Neutralize the plate holder only for brands whose policy says so (exterior only).
  const neutralizePlate = brand != null && PLATE_POLICY[brand] === 'neutralize';

  // Downscale large inputs to ~1536px max edge — gpt-image accepts up to 1536,
  // and smaller inputs upload + process faster without affecting output quality
  // (the model renders at the requested `size` regardless of input dims).
  const maxEdge = 1536;
  const needsResize = Math.max(width, height) > maxEdge;
  const pngBuf = needsResize
    ? await sharp(origBuf).resize({ width: maxEdge, height: maxEdge, fit: 'inside' }).png().toBuffer()
    : await sharp(origBuf).png().toBuffer();

  const prompt =
    shotType === 'interior' ? buildInteriorPrompt() :
    shotType === 'interior_white' ? buildInteriorWhitePrompt() :
    shotType === 'detail' ? buildDetailPrompt() :
    buildPrompt(preset, neutralizePlate);

  // Interior/detail must preserve the input aspect — forcing landscape makes the
  // model invent missing area, which can hallucinate an exterior car. Exterior
  // background-replacement intentionally stays locked to landscape.
  const logoBrand = shotType === 'exterior' ? PRESET_LOGO[preset] : undefined;
  const genSize = shotType !== 'exterior' ? pickSize(width, height)
    : logoBrand ? `${OUTPUT_W}x${MAINLAND_H}` : FIXED_GEN_SIZE;

  const form = new FormData();
  form.append('model', 'gpt-image-2');
  form.append('prompt', prompt);
  form.append('size', genSize);
  form.append('n', '1');
  form.append('quality', FIXED_QUALITY);
  if (logoBrand) {
    // Multi-image edit: the vehicle photo first (the image being edited), then
    // the brand emblem or sign lockup as a reference for the wall sign.
    form.append('image[]', new Blob([pngBuf], { type: 'image/png' }), 'input.png');
    form.append('image[]', new Blob([BRAND_LOGO_PNG[logoBrand]()], { type: 'image/png' }), 'logo.png');
  } else {
    form.append('image', new Blob([pngBuf], { type: 'image/png' }), 'input.png');
  }
  void quality;

  const ac = new AbortController();
  const timeout = setTimeout(() => ac.abort(), UPSTREAM_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: ac.signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw new Error('upstream_timeout');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`upstream_${res.status}:${errText.slice(0, 200)}`);
  }
  const data = (await res.json()) as { data: Array<{ b64_json?: string; url?: string }> };
  const item = data.data[0];
  let outBuf: Buffer;
  if (item.b64_json) {
    outBuf = Buffer.from(item.b64_json, 'base64');
  } else if (item.url) {
    const imgRes = await fetch(item.url);
    outBuf = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new Error('empty_response');
  }
  // Keep every edge of the Mainland render, even if the provider sends an
  // unexpected aspect ratio. Native 4:3 needs no padding or centre crop.
  if (logoBrand) {
    return sharp(outBuf)
      .resize(OUTPUT_W, MAINLAND_H, { fit: 'contain', background: '#d8d4ce' })
      .png().toBuffer();
  }
  // Only exterior gets reframed to a fixed landscape size. Interior/detail keep
  // whatever the model returned at the requested aspect so we don't crop the subject.
  if (shotType === 'exterior') {
    return sharp(outBuf).resize(OUTPUT_W, OUTPUT_H, { fit: 'cover' }).png().toBuffer();
  }
  return sharp(outBuf).png().toBuffer();
}

const ERASE_PROMPT =
  'Cleanly inpaint the masked area to match the surrounding surfaces, materials, lighting, and reflections. Photorealistic. No people, no text, no logos, no objects.';

export async function inpaintWithMaskOpenAI(
  origBuf: Buffer,
  maskBuf: Buffer,
  width: number,
  height: number,
  quality: Quality = 'medium',
): Promise<Buffer> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('service_misconfigured');

  const maxEdge = 1536;
  const needsResize = Math.max(width, height) > maxEdge;
  const imagePng = needsResize
    ? await sharp(origBuf).resize({ width: maxEdge, height: maxEdge, fit: 'inside' }).png().toBuffer()
    : await sharp(origBuf).png().toBuffer();
  const imgMeta = await sharp(imagePng).metadata();
  const targetW = imgMeta.width!;
  const targetH = imgMeta.height!;

  // Mask must match image dims and have an alpha channel.
  const maskPng = await sharp(maskBuf)
    .resize(targetW, targetH, { fit: 'fill' })
    .ensureAlpha()
    .png()
    .toBuffer();

  const form = new FormData();
  form.append('model', 'gpt-image-2');
  form.append('prompt', ERASE_PROMPT);
  form.append('size', FIXED_GEN_SIZE);
  form.append('n', '1');
  form.append('quality', FIXED_QUALITY);
  form.append('image', new Blob([imagePng], { type: 'image/png' }), 'input.png');
  form.append('mask', new Blob([maskPng], { type: 'image/png' }), 'mask.png');
  void quality; void width; void height;

  const ac = new AbortController();
  const timeout = setTimeout(() => ac.abort(), UPSTREAM_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch('https://api.openai.com/v1/images/edits', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: form,
      signal: ac.signal,
    });
  } catch (err) {
    if ((err as Error).name === 'AbortError') throw new Error('upstream_timeout');
    throw err;
  } finally {
    clearTimeout(timeout);
  }
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`upstream_${res.status}:${errText.slice(0, 200)}`);
  }
  const data = (await res.json()) as { data: Array<{ b64_json?: string; url?: string }> };
  const item = data.data[0];
  let outBuf: Buffer;
  if (item.b64_json) {
    outBuf = Buffer.from(item.b64_json, 'base64');
  } else if (item.url) {
    const imgRes = await fetch(item.url);
    outBuf = Buffer.from(await imgRes.arrayBuffer());
  } else {
    throw new Error('empty_response');
  }
  return sharp(outBuf).resize(OUTPUT_W, OUTPUT_H, { fit: 'cover' }).png().toBuffer();
}
