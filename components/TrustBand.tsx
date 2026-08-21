const LOGOS = [
  'MAINLAND MOTORS SURREY',
  'MAINLAND MOTORS ABBOTSFORD',
  'EV STUDIO',
  'SHIFT TO DRIVE',
];

// Repeat the roster so the rail fills wide viewports, then double the whole
// set — the -50% translate lands exactly on the seam for a seamless loop.
const SET = [...LOGOS, ...LOGOS, ...LOGOS];

export default function TrustBand() {
  const track = [...SET, ...SET];
  return (
    <section
      aria-label="Dealerships using LotStudio AI"
      className="border-b border-slate-200 bg-white"
    >
      <div className="relative overflow-hidden py-6 md:py-7">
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
    </section>
  );
}
