import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import { SectionHeader, primaryBtn, wrap } from "@/components/marketing";
import { destinations } from "@/lib/destinations";
import { usePublicContent } from "@/lib/public-content";
import { mapCountries, mapHeight, mapWidth, otherLand } from "@/lib/world-map";

const nameOf = (code: string) => destinations.names[code] ?? mapCountries[code].name;
const origin = mapCountries[destinations.origin];
const served = [...new Set(destinations.countries)]
  .filter((code) => code !== destinations.origin && mapCountries[code])
  .map((code) => ({ code, ...mapCountries[code], name: nameOf(code) }))
  .sort((a, b) => a.name.localeCompare(b.name));
const servedCodes = new Set(served.map(({ code }) => code));
const land = [...otherLand, ...Object.entries(mapCountries).flatMap(([code, { d }]) => (d && !servedCodes.has(code) ? [d] : []))].join("");

/** Route line from the origin, bowed upwards in proportion to its length. */
function route({ x, y }: { x: number; y: number }) {
  const lift = Math.hypot(x - origin.x, y - origin.y) * 0.25;
  return `M${origin.x} ${origin.y}Q${(x + origin.x) / 2} ${(y + origin.y) / 2 - lift} ${x} ${y}`;
}

export default function DestinationsMap() {
  const content = usePublicContent();
  const [active, setActive] = useState<string | null>(null);
  const current = served.find(({ code }) => code === active);

  return (
    <section aria-labelledby="destinations-heading" className="bg-white pb-20 sm:pb-24">
      <div className={wrap}>
        <SectionHeader id="destinations-heading" label={destinations.label} title={destinations.heading} intro={destinations.intro} />
        <div className="mt-10 overflow-hidden rounded-3xl border border-navy/10 bg-periwinkle-soft">
          <div className="relative p-3 sm:p-8">
            <svg viewBox={`0 0 ${mapWidth} ${mapHeight}`} role="img" className="h-auto w-full"
              aria-label={`World map showing delivery from ${nameOf(destinations.origin)} to ${served.map(({ name }) => name).join(", ")}`}>
              <path d={land} className="fill-navy/15 stroke-white" strokeWidth={0.6} />
              {served.map(({ code, d, x, y }) => {
                const className = `transition-colors ${active === code ? "fill-express" : "fill-navy"}`;
                const hover = { onMouseEnter: () => setActive(code), onMouseLeave: () => setActive(null) };
                return d
                  ? <path key={code} d={d} className={`${className} stroke-white`} strokeWidth={0.6} {...hover} />
                  : <circle key={code} cx={x} cy={y} r={4} className={`${className} stroke-white`} strokeWidth={1} {...hover} />;
              })}
              <g fill="none" className="pointer-events-none stroke-express" strokeLinecap="round">
                {served.map((country) => (
                  <path key={country.code} d={route(country)} strokeWidth={active === country.code ? 2.5 : 1.5}
                    strokeDasharray={active === country.code ? undefined : "4 4"} opacity={active && active !== country.code ? 0.25 : 1} />
                ))}
              </g>
              <g className="pointer-events-none">
                <circle cx={origin.x} cy={origin.y} r={9} className="fill-express/25" />
                <circle cx={origin.x} cy={origin.y} r={4.5} className="fill-express stroke-white" strokeWidth={1.5} />
              </g>
            </svg>
            {current && (
              <span aria-hidden className="pointer-events-none absolute left-4 top-4 rounded-full bg-navy px-4 py-2 text-sm font-bold text-white sm:left-8 sm:top-8">
                {nameOf(destinations.origin)} to {current.name}
              </span>
            )}
          </div>
          <div className="border-t border-navy/10 bg-white p-5 sm:p-8">
            <p className="flex items-center gap-2 text-sm font-semibold text-navy">
              <MapPin aria-hidden size={17} className="text-express" /> Shipping from {nameOf(destinations.origin)} to
            </p>
            <ul className="mt-4 flex flex-wrap gap-2.5">
              {served.map(({ code, name }) => (
                <li key={code}>
                  <button type="button" aria-pressed={active === code}
                    onMouseEnter={() => setActive(code)} onMouseLeave={() => setActive(null)}
                    onFocus={() => setActive(code)} onBlur={() => setActive(null)} onClick={() => setActive(code)}
                    className={`min-h-11 rounded-full border px-5 py-2 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-express ${active === code ? "border-express bg-express text-white" : "border-navy/15 bg-periwinkle-soft text-navy"}`}>
                    {name}
                  </button>
                </li>
              ))}
            </ul>
            <div className="mt-7 flex flex-col gap-4 border-t border-navy/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-lg font-semibold text-navy">
                {destinations.missing}{" "}
                <Link to={`/contact-us?subject=${encodeURIComponent(destinations.missingSubject)}#contact-form`}
                  className="whitespace-nowrap font-bold text-express underline decoration-2 underline-offset-4 hover:text-express-deep">{destinations.missingLink}</Link>
              </p>
              <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
