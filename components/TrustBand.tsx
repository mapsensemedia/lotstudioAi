// TODO: replace with client photography / real dealer-group logos.
const LOGOS = [
  'NORTHSIDE AUTO GROUP',
  'MERIDIAN MOTORS',
  'CROSSROADS AUTO',
  'HARBOR CITY CARS',
  'PINE RIDGE AUTOMOTIVE',
  'LAKEVIEW MOTOR CO',
];

export default function TrustBand() {
  const track = [...LOGOS, ...LOGOS];
  return (
    <section aria-label="Dealer groups using LotStudio AI" className="border-b border-slate-200 bg-white">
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
