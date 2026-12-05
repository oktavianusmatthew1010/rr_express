import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Boxes, CalendarCheck, ChevronRight, Clock, FileCheck2, FileText, Globe2, Headphones,
  MapPin, Navigation, Package, PhoneCall, Route, ShieldCheck, Ship, Stethoscope, Timer, Truck, Zap,
  type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";

const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const eyebrow = "font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-express";
const h2 = "font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-4xl";
const primaryBtn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-express px-6 py-3 text-sm font-bold text-white shadow-lg shadow-express/20 transition hover:bg-express-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-express";
const ghostBtn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-navy/15 bg-white px-6 py-3 text-sm font-bold text-navy transition hover:border-navy/30 hover:bg-periwinkle-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy";

const serviceIcons: Record<string, LucideIcon> = {
  "domestic-delivery": Package,
  "international-delivery": Globe2,
  "freight-forwarding": Ship,
  "truck-delivery": Truck,
  "on-demand-delivery": Zap,
  "next-day-delivery": CalendarCheck,
  "same-day-delivery": Timer,
  "medical-specialised-delivery": Stethoscope,
  "cross-border-delivery": Route,
};

const featureIcons: [RegExp, LucideIcon][] = [
  [/distribution|500/i, Boxes],
  [/urgent|hour/i, Zap],
  [/priority|same.?day/i, Clock],
  [/document|parcel/i, FileText],
  [/zone|airport|island/i, MapPin],
  [/ftz|clearance|permit/i, FileCheck2],
  [/insurance/i, ShieldCheck],
  [/land|cross|border/i, Route],
  [/sea|freight services|air/i, Ship],
  [/freight|truck/i, Truck],
  [/courier/i, Globe2],
];

const iconFor = (title: string) => featureIcons.find(([pattern]) => pattern.test(title))?.[1] ?? Package;

/** Admin copy is "intro line, then title/description line pairs". Returns null if it doesn't fit that shape. */
function parseFeatureList(body: string) {
  const lines = body.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length < 3 || (lines.length - 1) % 2 !== 0) return null;
  const items = [];
  for (let i = 1; i < lines.length; i += 2) items.push({ title: lines[i].replace(/:$/, ""), description: lines[i + 1] });
  return { intro: lines[0], items };
}

function Paragraphs({ body }: { body: string }) {
  return (
    <div className="space-y-3 text-base leading-relaxed text-ink-variant">
      {body.split("\n").map((line) => line.trim()).filter(Boolean).map((line, i) => <p key={i}>{line}</p>)}
    </div>
  );
}

function SectionHeader({ label, title, intro, center }: { label: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={`max-w-2xl space-y-4 ${center ? "mx-auto text-center" : ""}`}>
      <p className={eyebrow}>{label}</p>
      <h2 className={h2}>{title}</h2>
      {intro && <p className="text-lg leading-relaxed text-ink-variant">{intro}</p>}
    </div>
  );
}

function ServiceCatalogue({ paths }: { paths: EditorialPath[] }) {
  const { data } = useContentQuery();
  return (
    <section id="all-services" aria-labelledby="all-services-heading" className="scroll-mt-28 bg-white py-20 sm:py-24">
      <div className={wrap}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl space-y-4">
            <p className={eyebrow}>What we deliver</p>
            <h2 id="all-services-heading" className={h2}>Our services</h2>
            <p className="text-lg leading-relaxed text-ink-variant">
              One partner for every shipment — from a single urgent document to full truckloads and international freight.
            </p>
          </div>
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-navy/50">
            {String(paths.length).padStart(2, "0")} services
          </p>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((path, index) => {
            const page = resolveSection(editorialKeys[path], data?.[editorialKeys[path]]);
            const Icon = serviceIcons[path.split("/").pop() ?? ""] ?? Package;
            return (
              <li key={path} className="bg-white">
                <Link to={path}
                  className="group relative flex h-full flex-col gap-5 p-7 transition-colors hover:bg-periwinkle-soft focus-visible:bg-periwinkle-soft focus-visible:outline-none sm:p-8">
                  <span aria-hidden className="absolute inset-x-0 top-0 h-0.5 origin-left scale-x-0 bg-express transition-transform duration-300 group-hover:scale-x-100" />
                  <div className="flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white transition-colors group-hover:bg-express">
                      <Icon aria-hidden size={22} strokeWidth={1.75} />
                    </span>
                    <span className="font-mono text-xs font-bold text-navy/30">{String(index + 1).padStart(2, "0")}</span>
                  </div>
                  <div className="flex-1 space-y-2">
                    <h3 className="font-display text-xl font-bold text-navy">{page.name}</h3>
                    <p className="text-sm leading-relaxed text-ink-variant">{page.description}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors group-hover:text-express">
                    Learn more <span className="sr-only">about {page.name}</span>
                    <ArrowUpRight aria-hidden size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function FeatureSection({ section, id, label, image, imageAlt, reverse, tinted }: {
  section: EditorialPage["sections"][number]; id: string; label: string; image: string; imageAlt: string; reverse?: boolean; tinted?: boolean;
}) {
  const parsed = parseFeatureList(section.body);
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={`scroll-mt-28 py-20 sm:py-24 ${tinted ? "bg-periwinkle" : "bg-white"}`}>
      <div className={`${wrap} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className={`lg:col-span-5 ${reverse ? "lg:order-2" : ""}`}>
          <div className="space-y-6 lg:sticky lg:top-32">
            <p className={eyebrow}>{label}</p>
            <h2 id={`${id}-heading`} className={h2}>{section.heading}</h2>
            {parsed ? <p className="text-lg leading-relaxed text-ink-variant">{parsed.intro}</p> : null}
            <div className="relative overflow-hidden rounded-3xl">
              <img src={image} alt={imageAlt} loading="lazy" className="aspect-[4/3] w-full object-cover" />
              <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent" />
            </div>
            <Link to="/contact-us#contact-form" className={ghostBtn}>
              {section.action || "Get a quote"} <ArrowRight aria-hidden size={17} />
            </Link>
          </div>
        </div>
        <div className={`lg:col-span-7 ${reverse ? "lg:order-1" : ""}`}>
          {parsed ? (
            <ul className="grid gap-4 sm:grid-cols-2">
              {parsed.items.map(({ title, description }, i) => {
                const Icon = iconFor(title);
                const lastOdd = parsed.items.length % 2 === 1 && i === parsed.items.length - 1;
                return (
                  <li key={title} className={`${lastOdd ? "sm:col-span-2" : ""} flex flex-col gap-4 rounded-2xl border border-navy/10 bg-white p-6 shadow-[0_1px_2px_rgba(0,22,65,0.04)] transition hover:border-navy/20 hover:shadow-[0_12px_32px_-12px_rgba(0,22,65,0.18)]`}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-express/10 text-express">
                      <Icon aria-hidden size={21} strokeWidth={1.75} />
                    </span>
                    <div className="space-y-1.5">
                      <h3 className="font-display text-lg font-bold leading-snug text-navy">{title}</h3>
                      <p className="text-sm leading-relaxed text-ink-variant">{description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="rounded-2xl border border-navy/10 bg-white p-8"><Paragraphs body={section.body} /></div>
          )}
        </div>
      </div>
    </section>
  );
}

const assurances: { icon: LucideIcon; title: string; text: string }[] = [
  { icon: Navigation, title: "Live vehicle tracking", text: "GPS on every vehicle, so you can see where each shipment is at any time." },
  { icon: Clock, title: "2 & 4-hour urgent runs", text: "Fast-track options for time-critical documents and parcels across Singapore." },
  { icon: FileCheck2, title: "Proof of delivery", text: "Electronic POD, online tracking and e-invoicing through our web portal." },
  { icon: Headphones, title: "Dedicated support", text: "A responsive team that knows your account and your delivery requirements." },
];

export function ServicesOverview({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const children = childPages(path);
  const canonical = `${canonicalOrigin}${path}`;
  const [tagline, ...introRest] = page.intro.split("\n").map((line) => line.trim()).filter(Boolean);
  const copySections = page.sections.filter((section) => section.kind !== "cta");
  const cta = page.sections.find((section) => section.kind === "cta");
  const featureMeta = [
    { id: "local-services", label: "Local services · Singapore", image: "/images/rr-source-feature-3.webp", imageAlt: "RR Express courier handing a parcel to a customer" },
    { id: "worldwide-services", label: "Worldwide services", image: "/images/rr-source-about-3.webp", imageAlt: "Aerial view of a cargo ship berthed at a port" },
  ];
  const phoneHref = `tel:${content.phone.replace(/[^+\d]/g, "")}`;

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="relative isolate overflow-hidden pb-16 pt-32 sm:pb-20 sm:pt-40 periwinkle-gradient">
          <div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-navy-fixed/60 blur-3xl" />
          <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12`}>
            <div className="space-y-7 lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-semibold text-navy/60">
                <Link to="/" className="hover:text-express">Home</Link>
                <ChevronRight aria-hidden size={14} />
                <span aria-current="page" className="text-navy">{page.name}</span>
              </nav>
              <p className="inline-flex items-center gap-2 rounded-full border border-express/15 bg-white px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-express">
                <span className="h-1.5 w-1.5 rounded-full bg-express" /> {tagline || "Courier & Logistics"}
              </p>
              <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-navy sm:text-6xl">
                {page.heading}
              </h1>
              {!!introRest.length && <p className="max-w-xl text-lg leading-relaxed text-navy/75">{introRest.join(" ")}</p>}
              <div className="flex flex-wrap gap-3">
                <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
                <a href="#all-services" className={ghostBtn}>View all services</a>
              </div>
            </div>
            <div className="relative lg:col-span-5">
              <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-navy/20">
                <img src="/images/rr-source-about-2.webp" alt="Container ship and cranes at a busy cargo port" fetchPriority="high"
                  className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
                <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 p-5 backdrop-blur">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-express">Since 2013</p>
                  <p className="mt-1 font-display text-lg font-bold leading-snug text-navy">
                    Singapore courier, freight &amp; logistics — locally and worldwide.
                  </p>
                </div>
              </div>
            </div>
          </div>
          {/* Quick facts */}
          <div className={`${wrap} mt-14`}>
            <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-navy/10 bg-navy/10 lg:grid-cols-4">
              {[
                ["365,000+", "Clients served"],
                ["15+ years", "Delivery experience"],
                ["2 hours", "Fastest urgent service"],
                ["SG ⇄ MY", "Cross-border trucking"],
              ].map(([value, label]) => (
                <div key={label} className="bg-white/90 px-5 py-6 sm:px-7">
                  <dt className="text-sm text-ink-variant">{label}</dt>
                  <dd className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {!!children.length && <ServiceCatalogue paths={children} />}

        {copySections.map((section, index) => {
          const meta = featureMeta[index] ?? { id: `section-${index}`, label: "Services", image: content.heroImage, imageAlt: "" };
          return <FeatureSection key={index} section={section} {...meta} reverse={index % 2 === 1} tinted={index % 2 === 0} />;
        })}

        {/* Assurances */}
        <section aria-labelledby="why-heading" className="bg-white py-20 sm:py-24">
          <div className={wrap}>
            <div id="why-heading"><SectionHeader center label="Why RR Express" title="Built for businesses that can’t afford a missed delivery" /></div>
            <ul className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {assurances.map(({ icon: Icon, title, text }) => (
                <li key={title} className="space-y-3 border-t-2 border-navy/10 pt-6">
                  <Icon aria-hidden size={24} strokeWidth={1.75} className="text-express" />
                  <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
                  <p className="text-sm leading-relaxed text-ink-variant">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* CTA */}
        {cta && (
          <section className="pb-20 sm:pb-24">
            <div className={wrap}>
              <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-12 sm:py-16">
                <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-express/30 blur-3xl" />
                <div aria-hidden className="absolute -bottom-32 -left-16 -z-10 h-80 w-80 rounded-full bg-navy-soft/40 blur-3xl" />
                <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
                  <div className="max-w-2xl space-y-3">
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">Talk to our team</p>
                    {cta.heading && <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{cta.heading}</h2>}
                    {cta.body && <p className="text-lg leading-relaxed text-white/80">{cta.body}</p>}
                  </div>
                  <div className="flex flex-wrap gap-3">
                    <Link to={cta.link || "/contact-us#contact-form"}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-express px-6 py-3 text-sm font-bold text-white transition hover:bg-express-container">
                      {cta.action || content.contactLabel}<ArrowRight aria-hidden size={17} />
                    </Link>
                    <a href={phoneHref}
                      className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                      <PhoneCall aria-hidden size={17} /> Call us
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
