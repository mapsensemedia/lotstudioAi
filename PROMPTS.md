# LotStudio AI — Prompts Reference

Source of truth: `lib/pipeline/openai.ts`. This file is a human-readable mirror — keep it in sync when you edit prompts.

Three prompts are used for "replace background" jobs (chosen by the **Photo type** field on upload), plus one for Magic Eraser inpainting.

---

## 1. Exterior — `buildPrompt(preset)`

Used when **Photo type = Exterior**. Replaces the background with the chosen preset while constraining the model to leave the vehicle alone.

```
TASK: Clean and professionalize this vehicle listing photo.

ABSOLUTE RULE — VEHICLE IS IMMUTABLE:
Treat the vehicle in the input image as a fixed, locked, untouchable object. Reproduce the vehicle pixel-accurately — same outline, same paint, same wheels, same badges, same lights, same trim, same windows, same mirrors, same panel gaps, same reflections that are already on it, same position in the frame, same scale, same camera angle.
The vehicle in the output MUST be visually indistinguishable from the vehicle in the input.

STRICT REQUIREMENTS:
- Preserve the EXACT vehicle shape and geometry
- Preserve all manufacturer details and badges (every emblem, every letter, every logo identical)
- Preserve exact wheel/rim design (same spoke count, same finish, same brake calipers)
- Preserve exact paint color and finish (do not shift hue, do not change gloss, do not re-saturate)
- Preserve headlights, taillights, mirrors, trim, and body lines (every contour identical)
- Preserve license plate position and shape (text may be left blank or kept as-is, but do not relocate it)
- Preserve window tint exactly
- Preserve ride height and wheel position exactly
- Do NOT redesign, restyle, or "improve" the vehicle in any way
- Do NOT change perspective, framing, or camera angle
- Do NOT alter proportions
- Do NOT add aftermarket modifications, spoilers, decals, or accessories
- Do NOT hallucinate new reflections, highlights, or features on the body
- Do NOT change panel gaps, contours, or sheet-metal lines
- Do NOT make the car look CGI, plastic, or rendered
- Do NOT oversaturate, over-sharpen, or over-smooth the vehicle

ALLOWED CHANGES (background and environment ONLY):
- Replace the background with {SCENE[preset]}
- Remove background distractions: other vehicles, people, poles, signs, dealership buildings, dirt, clutter, debris
- Improve overall lighting consistency on the scene
- Reduce harsh ambient shadows in the surroundings
- Add a soft, realistic contact shadow directly under the vehicle to ground it in the new scene
- Slightly enhance sharpness and clarity (do not over-process)
- Clean floor reflections naturally
- Improve overall professionalism

STYLE:
Photorealistic automotive dealership photography. Natural lighting. OEM-accurate appearance. High-end but realistic. Not CGI. Not stylized. Not over-edited.

FINAL CHECK BEFORE OUTPUT:
If you cannot reproduce the vehicle exactly, prefer leaving it untouched. The background may change; the vehicle may NOT.
```

### Scene fragment `{SCENE[preset]}` per preset

| preset value     | substituted text |
|------------------|------------------|
| `studio_white`   | a clean neutral pure white dealership photography studio with a soft natural floor reflection |
| `studio_gray`    | a clean neutral light gray dealership photography studio with soft even lighting |
| `showroom`       | a clean modern car dealership showroom interior with a polished light floor and soft overhead lights |
| `outdoor`        | a clean empty outdoor dealership lot with smooth asphalt and a soft natural sky |
| `neutral_white`  | a clean neutral pure white dealership studio background |
| `ai_showroom`    | a photorealistic professional car dealership showroom interior with polished concrete floor and soft overhead studio lighting |
| `ai_outdoor`     | a photorealistic outdoor dealership lot with smooth asphalt and soft natural daylight |
| `ai_luxury`      | a photorealistic luxury dealership showroom with polished marble floor and warm accent spotlights |
| `mainland_branded` | a light grey 3D cyclorama studio with fluted upper wall panelling, a recessed light cove, polished pale concrete floor and the Mainland Motors emblem as a dimensional wall sign above the roofline (full text in `lib/pipeline/openai.ts`) |
| `mainland_daylight` | the sunlit architectural showroom with the Mainland Motors wall sign that is defined under SCENE SPECIFICATION below |
| `mainland_arch` | the warm plaster studio with a glowing light arch and the Mainland Motors wall sign that is defined under SCENE SPECIFICATION below |

`mainland_branded` is a branded preset: the Mainland Motors logo (`lib/pipeline/brandLogos.ts`) is sent as a second input image, and three extra lines are added under ALLOWED CHANGES (first image is the vehicle / second is only the emblem reference, match the studio light to the light already on the vehicle, keep floor line and wall perspective consistent with the original camera). It is opt-in: callers must send `preset: "mainland_branded"`; the default stays `studio_white`.

### Mainland exterior framing

All three Mainland exterior presets use native **1536×1152 (4:3)** for the dealer feed. They keep the camera angle but omit the fixed position and scale clause. Instead of locking framing, they use the following rule and composition (under ALLOWED CHANGES for the emblem-only studio and in SCENE SPECIFICATION for the other two). A non-matching render is fitted without cutting off any edge. Existing published photos must be replaced separately.

- Do NOT change perspective or camera angle. Only uniform scaling and translation of the whole vehicle together are allowed to leave the specified margins.
- Framing: compose a full 4:3 landscape listing photo. Keep the entire visible vehicle centred horizontally, leaving at least 8% of the frame width clear on EACH side and 9% of the height as floor below the tyres. Keep the top third for the wall sign, with at least 10% of the image height as clear wall ABOVE the shield and a visible gap below the sign before the roof. If the input is tight, extend the background and fit the whole vehicle uniformly into that space. Never crop or stretch the vehicle, invent missing parts, clip or omit the sign, or add borders.

### Scene-specification presets: `mainland_daylight` and `mainland_arch`

These two branded presets describe a whole room and a wall sign, which one sentence cannot pin down, so they are built differently from the presets above:

- The sign reference `mainland_motors_sign` (`lib/pipeline/brandLogos.ts`: the shield with the words MAINLAND MOTORS beneath it) is sent as the second input image.
- An `INPUT IMAGES` section is added straight after `TASK`, naming each image by number and purpose.
- A labelled `SCENE SPECIFICATION` section is added after `ALLOWED CHANGES` (camera, framing, architecture, light, floor, sign, finish). The three generic branded lines used by `mainland_branded` are not added, because the specification carries its own light and perspective rules.
- The shared lines (camera, framing, wall sign, sign accuracy, sign placement, photographic finish, nothing else) come from constants in `openai.ts`, so both scenes stay in step.

Both are opt-in: callers must send `preset: "mainland_daylight"` or `preset: "mainland_arch"`.

`INPUT IMAGES` (both presets):

```
INPUT IMAGES:
- Image 1 is the vehicle photo to edit. The vehicle in it is the subject and must be preserved exactly as described below.
- Image 2 is only a reference for the wall sign. Nothing from image 2 may appear on, in front of or reflected in the vehicle, and its plain background is not part of the scene.
```

`SCENE SPECIFICATION` for `mainland_daylight` (sunlit showroom):

```
SCENE SPECIFICATION (build the new background exactly like this):
- Camera: keep the original photo's camera exactly: same position, height, tilt and lens. Draw the room in that same eye-level perspective, with verticals that agree with the vehicle, so the floor plane runs under the tyres and the wall-to-floor line sits where a wall about 6 metres behind the vehicle would appear from that camera.
- Framing: compose a full 4:3 landscape listing photo. Keep the entire visible vehicle centred horizontally, leaving at least 8% of the frame width clear on EACH side and 9% of the height as floor below the tyres. Keep the top third for the wall sign, with at least 10% of the image height as clear wall ABOVE the shield and a visible gap below the sign before the roof. If the input is tight, extend the background and fit the whole vehicle uniformly into that space. Never crop or stretch the vehicle, invent missing parts, clip or omit the sign, or add borders.
- Back wall: a tall wall, about 5 metres high and continuing above the top of the frame, in smooth light warm-grey micro-cement plaster (colour close to #D8D4CE) with a fine natural trowel texture and no gloss. It is divided into large full-height vertical panels of varying widths by thin recessed shadow-gap joints, and some panels stand a few centimetres proud of their neighbours as shallow full-height piers, so the wall has real depth and soft vertical shadow lines. No horizontal joints.
- Windows: at the left edge of the frame (use the right edge instead only if the vehicle is clearly lit from the right), a side wall of floor-to-ceiling glazing with slim matte-black mullions and one thin horizontal transom, seen at a steep angle so it fills no more than about one eighth of the image width. Through the glass: bright, softly overexposed daylight and out-of-focus green trees. No buildings, vehicles, people or text outside.
- Light: natural daylight from those windows is the only light source, daylight-balanced (about 5500 K). It rakes across the back wall as broad, soft-edged diagonal bands of sunlight alternating with the soft shadows of the window frames, brightest near the windows and fading away from them, and it lays long soft window-shaped patches of light across the floor. Its direction, softness and colour temperature must agree with the light already on the vehicle. The vehicle itself stands in bright open shade between the sun patches: do not add sun patches, shadow bands, highlights or reflections to the vehicle.
- Floor: polished pale grey concrete with a satin sheen, not a mirror, with subtle natural mottling and no tiles, lines, joints, drains or markings. It carries a faint, blurred, physically correct reflection of the vehicle and of the bright windows, a tight dark photorealistic contact shadow under each tyre, and a soft shadow under the body that falls away from the window side.
- Wall sign: the dealership sign shown in image 2: the shield emblem with the words "MAINLAND MOTORS" in one line directly beneath it. Build it as real dimensional signage fixed to the back wall: the shield as one solid sign about 4 cm thick with satin painted faces, and each letter as a separate solid letter about 3 cm thick in satin dark charcoal (colour close to #2B2B2B), all pin-mounted about 2 cm off the wall so that each piece casts a short soft shadow on the wall, falling away from the window light. Light it with the same light as the wall around it.
- Sign accuracy: copy the emblem and the lettering exactly from image 2: the same shield outline, the same maroon-red upper pieces, black M and green lower piece, the same bold geometric sans-serif capitals, the same letter spacing and the same size relationship between emblem and lettering. The lettering must read exactly "MAINLAND MOTORS" (M-A-I-N-L-A-N-D, one space, M-O-T-O-R-S), correctly spelled. Do not redraw, restyle, recolour, simplify, outline or add anything to the emblem or the lettering. The sign appears exactly once.
- Sign placement: mount the complete shield and lettering together on the back wall, centred above the roofline in the wall’s perspective. Aim for 29–32% of the frame width. Reduce the entire sign proportionally if needed to fit within the framing margins. Keep every edge of the shield and every letter visible, clear of the vehicle.
- Photographic finish: the result must read as one real photograph taken with the same camera as the vehicle photo, not a render. Give the room the same exposure, white balance, contrast, sharpness and fine sensor grain as the vehicle, and a deep depth of field with the back wall only very slightly softer than the vehicle. No haze, glow, bloom, lens flare, vignette, HDR look, colour grading or heavy retouching.
- Nothing else: apart from the sign there is no text, lettering, signage, logo, poster, screen, plant, furniture, prop, person or other vehicle anywhere in the scene, and no light fitting other than what is specified above.
```

`SCENE SPECIFICATION` for `mainland_arch` (warm plaster studio with a glowing arch):

```
SCENE SPECIFICATION (build the new background exactly like this):
- Camera: keep the original photo's camera exactly: same position, height, tilt and lens. Draw the room in that same eye-level perspective, with verticals that agree with the vehicle, so the floor plane runs under the tyres and the wall-to-floor line sits where a wall about 6 metres behind the vehicle would appear from that camera.
- Framing: compose a full 4:3 landscape listing photo. Keep the entire visible vehicle centred horizontally, leaving at least 8% of the frame width clear on EACH side and 9% of the height as floor below the tyres. Keep the top third for the wall sign, with at least 10% of the image height as clear wall ABOVE the shield and a visible gap below the sign before the roof. If the input is tight, extend the background and fit the whole vehicle uniformly into that space. Never crop or stretch the vehicle, invent missing parts, clip or omit the sign, or add borders.
- Back wall: one seamless wall of smooth warm greige plaster (colour close to #D5CCBE), matte, with a very fine hand-trowelled texture, continuing above the top of the frame. No panel joints and no windows.
- Light arch: built into that wall is a single large shallow recess, a few centimetres deep, shaped like a wide portal with generously rounded upper corners, large enough that the vehicle and the sign sit well inside it. A concealed LED strip runs continuously around the inner edge of the recess and grazes the plaster, so the outline shows as one unbroken, even line of warm-white light (about 2800 K) with a soft glow that fades smoothly a short way onto the wall on both sides. In the image, the top run of the outline lies close to the top edge of the frame, one upright rises from the floor close to the left edge of the frame, a large-radius rounded corner joins them, and the outline continues out of frame on the right. No visible LED dots, no tube, no second line and no colour other than warm white. Keep the line continuous, smooth and geometrically clean, with clear plaster between it and the sign.
- Light: the room is lit by a large, soft, neutral-white source overhead and out of frame, whose direction, softness and colour temperature agree with the light already on the vehicle. The glowing outline is only an accent: it warms the plaster beside it and leaves a faint warm sheen on the floor at the foot of the wall, but it must not tint, relight or reflect on the vehicle.
- Floor: smooth warm-grey micro-cement (colour close to #A9A196) with a matte-satin finish, seamless, with no tiles, lines, joints, drains or markings. It carries only a faint, blurred reflection of the vehicle, a tight dark photorealistic contact shadow under each tyre, and a soft shadow under the body.
- Wall sign: the dealership sign shown in image 2: the shield emblem with the words "MAINLAND MOTORS" in one line directly beneath it. Build it as real dimensional signage fixed to the back wall: the shield as one solid sign about 4 cm thick with satin painted faces, and each letter as a separate solid letter about 3 cm thick in satin dark charcoal (colour close to #2B2B2B), all pin-mounted about 2 cm off the wall so that each piece casts a short soft shadow on the wall directly below it. Light it with the same light as the wall around it.
- Sign accuracy: copy the emblem and the lettering exactly from image 2: the same shield outline, the same maroon-red upper pieces, black M and green lower piece, the same bold geometric sans-serif capitals, the same letter spacing and the same size relationship between emblem and lettering. The lettering must read exactly "MAINLAND MOTORS" (M-A-I-N-L-A-N-D, one space, M-O-T-O-R-S), correctly spelled. Do not redraw, restyle, recolour, simplify, outline or add anything to the emblem or the lettering. The sign appears exactly once.
- Sign placement: mount the complete shield and lettering together on the back wall, centred above the roofline in the wall’s perspective. Aim for 29–32% of the frame width. Reduce the entire sign proportionally if needed to fit within the framing margins. Keep every edge of the shield and every letter visible, clear of the vehicle.
- Photographic finish: the result must read as one real photograph taken with the same camera as the vehicle photo, not a render. Give the room the same exposure, white balance, contrast, sharpness and fine sensor grain as the vehicle, and a deep depth of field with the back wall only very slightly softer than the vehicle. No haze, glow, bloom, lens flare, vignette, HDR look, colour grading or heavy retouching.
- Nothing else: apart from the sign there is no text, lettering, signage, logo, poster, screen, plant, furniture, prop, person or other vehicle anywhere in the scene, and no light fitting other than what is specified above.
```

---

## 2. Interior — `buildInteriorPrompt()`

Used when **Photo type = Interior**. No background replacement; cleans dealer cards, glare, reflections inside the cabin.

```
TASK: Clean up this vehicle interior photo for a dealership listing.

ABSOLUTE RULE — VEHICLE INTERIOR IS IMMUTABLE:
Reproduce every dashboard surface, control, screen, gauge, seat, panel, stitching, leather/cloth texture, and trim element pixel-accurately. Treat the entire vehicle interior shown in the input as a fixed, locked, untouchable object.

ALLOWED CHANGES (distractions only):
- Remove printed papers, dealer cards, floor mats with logos or text, paperwork, or any non-OEM printed materials lying on seats, floors, dashboards, or center console
- Remove dust, fingerprints, smudges, and light dirt from glass, screens, and plastic surfaces
- Remove harsh ambient reflections of the surrounding shop / building visible in windows, screens, or chrome
- Remove any people, hands, or photographer reflections visible in glass
- Even out lighting on interior surfaces slightly

DO NOT:
- Change the steering wheel, gear lever, dashboard layout, screens, infotainment UI, instrument cluster readings, button labels, or seat design
- Re-color any surface, stitching, or trim
- Move, rotate, or rescale any control
- Replace OEM badges, logos, or screen graphics
- Make the interior look CGI, plastic, or rendered
- Invent new surfaces, new reflections, or new lighting that wasn't there

STYLE: Photorealistic OEM-accurate vehicle interior photography. Natural even lighting. Not CGI.
```

---

## 3. Detail — `buildDetailPrompt()`

Used when **Photo type = Detail**. For close-ups of a single part (gear lever, instrument cluster, badge, infotainment screen, wheel).

```
TASK: Clean up this vehicle detail close-up for a dealership listing.

ABSOLUTE RULE — THE SUBJECT IS IMMUTABLE:
The detail part (e.g. gear lever, instrument cluster, badge, control, wheel, infotainment screen) must be reproduced pixel-accurately. Same shape, same color, same labels, same readings, same reflections that are already on it.

ALLOWED CHANGES:
- Remove dust, fingerprints, smudges, fibers, and lint
- Remove distracting background clutter visible at the edges of the frame
- Remove harsh ambient reflections of the surrounding shop on glass or chrome
- Even out lighting slightly

DO NOT:
- Change any text, label, readout, number, or icon on the detail part
- Re-color any surface
- Resize, rotate, or recompose the detail part
- Make it look CGI, plastic, or rendered
- Invent new reflections, highlights, or features

STYLE: Photorealistic OEM-accurate close-up automotive photography. Natural lighting. Not CGI.
```

---

## 4. Magic Eraser — `ERASE_PROMPT`

Used by `/erase` / `inpaintWithMaskOpenAI`. Sent alongside a user-drawn mask; the model only fills the brushed area, so the rest of the photo is mathematically preserved by the API itself — the prompt only needs to describe what to put inside the brushed region.

```
Cleanly inpaint the masked area to match the surrounding surfaces, materials, lighting, and reflections. Photorealistic. No people, no text, no logos, no objects.
```

---

## Fixed call parameters

These apply to every job and are not part of the prompt text:

- Exterior dimensions: **1536×1152** for the three Mainland presets; **1536×1024** otherwise. Interior and detail photos retain their existing aspect selection.
- Quality: **medium**
- Single image per call (`n=1`)
- Input image is pre-normalized to PNG and downscaled to a 1536px max edge before sending

## How to tune

If car details still drift, the lever is **specificity in the strict rules**. Add a line that names the exact thing being broken (e.g. "Preserve the chrome ring at the base of the gear lever") — concrete, observable constraints work better than general appeals.

If background replacements look fake, tune the **scene fragment** for the preset (table in §1) and the trailing STYLE line, NOT the strict rules.
