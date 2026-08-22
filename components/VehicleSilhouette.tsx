export type BodyType = 'sedan' | 'suv' | 'pickup' | 'van';

export const BODY_TYPES: { value: BodyType; label: string }[] = [
  { value: 'sedan', label: 'Sedan' },
  { value: 'suv', label: 'SUV' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'van', label: 'Van' },
];

/**
 * Framing guides drawn in a 1536 x 1024 space — the same 3:2 the exterior
 * pipeline outputs, so what the guide frames is what survives the crop.
 * Sill line y=690, wheel centres y=710 r=110, tyres resting on y=820.
 */
const SHAPES: Record<BodyType, { body: string; glass: string; wheels: number[] }> = {
  sedan: {
    body: `M 140 690 L 142 616 C 150 578 186 562 240 556 L 452 544
           C 480 540 496 532 512 508 L 588 412 C 610 384 636 372 674 370
           L 968 370 C 1006 372 1032 386 1050 414 L 1130 528
           C 1144 548 1162 558 1188 562 L 1348 578 C 1378 584 1392 600 1392 630
           L 1390 690 L 1254 690 A 112 112 0 0 0 1030 690
           L 520 690 A 112 112 0 0 0 296 690 Z`,
    glass: `M 646 414 L 960 414 L 1020 532 L 570 532 Z`,
    wheels: [408, 1142],
  },
  suv: {
    body: `M 122 700 L 124 604 C 130 568 162 556 214 550 L 396 534
           C 424 530 442 522 458 496 L 534 388 C 556 360 584 348 624 346
           L 1076 346 C 1118 348 1146 362 1164 392 L 1238 502
           C 1252 524 1270 532 1300 536 L 1398 548 C 1426 554 1436 572 1436 606
           L 1434 700 L 1276 700 A 130 130 0 0 0 1016 700
           L 516 700 A 130 130 0 0 0 256 700 Z`,
    glass: `M 598 394 L 1068 394 L 1142 512 L 512 512 Z`,
    wheels: [386, 1146],
  },
  pickup: {
    body: `M 120 700 L 122 600 C 128 564 158 552 208 546 L 380 530
           C 408 526 426 518 442 492 L 516 386 C 538 358 566 346 606 344
           L 928 344 C 948 346 960 358 960 382 L 960 528
           L 1420 528 C 1438 530 1446 542 1446 564 L 1444 700
           L 1290 700 A 130 130 0 0 0 1030 700 L 508 700 A 130 130 0 0 0 248 700 Z`,
    glass: `M 588 392 L 898 392 L 898 510 L 500 510 Z`,
    wheels: [378, 1160],
  },
  van: {
    body: `M 118 700 L 120 586 C 126 546 158 532 212 526 L 356 510
           C 384 506 400 496 416 468 L 490 364 C 512 338 540 326 582 324
           L 1322 324 C 1374 326 1406 342 1420 378 L 1436 520
           C 1444 552 1446 580 1446 620 L 1444 700
           L 1292 700 A 130 130 0 0 0 1032 700 L 496 700 A 130 130 0 0 0 236 700 Z`,
    glass: `M 560 374 L 1312 374 L 1330 492 L 470 492 Z`,
    wheels: [366, 1162],
  },
};

/**
 * Every stroke is drawn twice: a dark translucent halo underneath and a white
 * line on top. A single-colour guide disappears against a white car or against
 * asphalt, and the operator is looking at a live camera feed, not a fixed page.
 */
export default function VehicleSilhouette({
  bodyType,
  className = '',
}: {
  bodyType: BodyType;
  className?: string;
}) {
  const shape = SHAPES[bodyType];
  const wheels = shape.wheels;

  return (
    <svg
      viewBox="0 0 1536 1024"
      className={className}
      fill="none"
      aria-hidden
      preserveAspectRatio="xMidYMid meet"
    >
      <g
        stroke="rgba(15,23,42,0.55)"
        strokeWidth={20}
        strokeLinejoin="round"
        strokeLinecap="round"
      >
        <path d={shape.body} />
        <path d={shape.glass} />
        {wheels.map((cx) => (
          <circle key={`h-${cx}`} cx={cx} cy={710} r={110} />
        ))}
      </g>
      <g stroke="#ffffff" strokeWidth={9} strokeLinejoin="round" strokeLinecap="round">
        <path d={shape.body} />
        <path d={shape.glass} strokeWidth={7} />
        {wheels.map((cx) => (
          <circle key={`w-${cx}`} cx={cx} cy={710} r={110} strokeWidth={7} />
        ))}
      </g>
    </svg>
  );
}
