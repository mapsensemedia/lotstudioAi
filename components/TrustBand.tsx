const LOGOS = [
  'MAINLAND MOTORS SURREY',
  'MAINLAND MOTORS ABBOTSFORD',
  'EV STUDIO',
  'SHIFT TO DRIVE',
];

// Repeat the roster so the rail fills wide viewports, then double the whole
// set — the -50% translate lands exactly on the seam for a seamless loop.
const SET = [...LOGOS, ...LOGOS, ...LOGOS];

/**
 * These are MAP SENSE MEDIA CORP.'s own dealership brands, not third-party
 * customers. The lead-in label says so — an unlabelled logo marquee reads as
 * a customer wall, which would misrepresent the relationship.
 */
export default function TrustBand() {
  const track = [...SET, ...SET];
  return (
    <section
      aria-label="Dealership brands operated by MAP SENSE MEDIA CORP."
      className="border-b border-slate-200 bg-white"
    >
      <div className="shell flex flex-col gap-3 py-6 md:flex-row md:items-center md:gap-8 md:py-7">
        <div className="eyebrow shrink-0 md:border-r md:border-slate-200 md:pr-8">
          Our dealership brands
        </div>
        <div className="relative -mx-5 overflow-hidden px-5 md:mx-0 md:flex-1 md:px-0">
          <div className="marquee-track flex w-max animate-marquee-fast items-center gap-12 md:animate-marquee md:gap-20">
            {track.map((name, i) => (
              <span
                key={`${name}-${i}`}
                aria-hidden={i >= LOGOS.length}
                className="flex h-6 shrink-0 items-center whitespace-nowrap font-display text-[13px] font-semibold uppercase tracking-[0.18em] text-slate-500 opacity-60 transition-opacity duration-200 hover:opacity-100"
              >
                {name}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
