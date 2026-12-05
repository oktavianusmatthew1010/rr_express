import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Boxes, CalendarCheck, Clock, FileCheck2, FileText, Globe2, Headphones,
  MapPin, Navigation, Package, Route, ShieldCheck, Ship, Stethoscope, Timer, Truck, Zap,
  type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CtaBand, PageHero, Paragraphs, SectionHeader, eyebrow, ghostBtn, h2, primaryBtn, wrap } from "@/components/marketing";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";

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

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">
        <PageHero name={page.name} heading={page.heading} tagline={tagline || "Courier & Logistics"} intro={introRest.join(" ")}
          image="/images/rr-source-about-2.webp" imageAlt="Container ship and cranes at a busy cargo port"
          cardLabel="Since 2013" cardText="Singapore courier, freight & logistics — locally and worldwide."
          actions={<>
            <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
            <a href="#all-services" className={ghostBtn}>View all services</a>
          </>}
          facts={[["365,000+", "Clients served"], ["15+ years", "Delivery experience"], ["2 hours", "Fastest urgent service"], ["SG ⇄ MY", "Cross-border trucking"]]} />

        {!!children.length && <ServiceCatalogue paths={children} />}

        {copySections.map((section, index) => {
          const meta = featureMeta[index] ?? { id: `section-${index}`, label: "Services", image: content.heroImage, imageAlt: "" };
          return <FeatureSection key={index} section={section} {...meta} reverse={index % 2 === 1} tinted={index % 2 === 0} />;
        })}

        {/* Assurances */}
        <section aria-labelledby="why-heading" className="bg-white py-20 sm:py-24">
          <div className={wrap}>
            <SectionHeader id="why-heading" center label="Why RR Express" title="Built for businesses that can’t afford a missed delivery" />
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

        {cta && <CtaBand heading={cta.heading || "Ready to ship?"} body={cta.body} action={cta.action || content.contactLabel}
          to={cta.link || "/contact-us#contact-form"} phone={content.phone} />}
      </main>
      <Footer />
    </div>
  );
}
