import { Suspense, lazy } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Banknote, Boxes, Building2, CalendarCheck, Camera, CheckCircle2, ChevronDown,
  ChevronRight, Clock, FileCheck2, Gauge, Globe2, Headphones, Layers, Lock, Mail, MapPinned, Moon, Package, PhoneCall,
  Cpu, Factory, Laptop, Plane, Route, ShieldCheck, Ship, Smartphone, Stethoscope, Timer, Truck, Wallet, Watch, Zap,
  type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CtaBand, LogoWall, Paragraphs, SectionHeader, ghostBtn, h2, parseTitledLines, primaryBtn, wrap } from "@/components/marketing";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";

/** Loaded on its own because it carries the world map outlines. */
const DestinationsMap = lazy(() => import("@/components/DestinationsMap"));

type Section = EditorialPage["sections"][number];
type Item = { title: string; description: string };
type Parsed = { intro?: string; items: Item[] };

export type DetailGroup = "/services" | "/industries";

const groupCopy: Record<DetailGroup, { more: string; all: string; label: string }> = {
  "/services": { more: "Explore other services", all: "All services", label: "More from RR Express" },
  "/industries": { more: "Explore other industries", all: "All industries", label: "Sectors we serve" },
};

const icons: Record<string, LucideIcon> = {
  "medical-devices-healthcare": Stethoscope,
  "luxury-watches-branded-goods": Watch,
  "corporate-it-laptop-onboarding": Laptop,
  "electronic-components": Cpu,
  "industrial-engineering": Factory,
  electronics: Smartphone,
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

const images: Record<string, [string, string]> = {
  "medical-devices-healthcare": ["/images/rr-source-feature-4.webp", "Warehouse worker carrying a carton"],
  "luxury-watches-branded-goods": ["/images/rr-source-feature-3.webp", "Courier handing a parcel to a customer"],
  "corporate-it-laptop-onboarding": ["/images/rr-source-feature-3.webp", "Courier handing a parcel to a customer"],
  "electronic-components": ["/images/rr-source-values.webp", "Warehouse aisle with stocked pallet racking"],
  "industrial-engineering": ["/images/rr-source-about-2.webp", "Container ship and cranes at a cargo port"],
  electronics: ["/images/rr-source-feature-4.webp", "Warehouse worker carrying a carton"],
  "domestic-delivery": ["/images/rr-source-feature-3.webp", "Courier handing a parcel to a customer"],
  "international-delivery": ["/images/rr-source-feature-1.webp", "Cargo vessel at sea viewed from above"],
  "freight-forwarding": ["/images/rr-source-about-2.webp", "Container ship and cranes at a cargo port"],
  "truck-delivery": ["/images/rr-source-values.webp", "Warehouse aisle with stocked pallet racking"],
  "on-demand-delivery": ["/images/rr-source-feature-3.webp", "Courier handing a parcel to a customer"],
  "next-day-delivery": ["/images/rr-source-feature-4.webp", "Warehouse worker carrying a carton"],
  "same-day-delivery": ["/images/rr-source-feature-3.webp", "Courier handing a parcel to a customer"],
  "medical-specialised-delivery": ["/images/rr-source-feature-4.webp", "Warehouse worker carrying a carton"],
  "cross-border-delivery": ["/images/rr-source-about-3.webp", "Aerial view of a cargo ship berthed at a port"],
};

const itemIcons: [RegExp, LucideIcon][] = [
  [/expert|experience|year/i, BadgeCheck],
  [/flexible|speed|option/i, Gauge],
  [/track|traceab|visib|gps/i, MapPinned],
  [/secure|safe|reliab/i, ShieldCheck],
  [/business|corporate/i, Building2],
  [/proof|photo|signature/i, Camera],
  [/priority|urgent|time.?critical|fast|rapid|express/i, Zap],
  [/late|overnight|cut.?off/i, Moon],
  [/customs|clearance|document|paperwork|compliance/i, FileCheck2],
  [/global|worldwide|network|international/i, Globe2],
  [/air/i, Plane],
  [/sea|ocean/i, Ship],
  [/route|lane|direct|cross/i, Route],
  [/pric|cost|budget|rate/i, Wallet],
  [/cash|payment/i, Banknote],
  [/support|team|service/i, Headphones],
  [/bulk|volume|consolidat/i, Layers],
  [/capacity|cargo|freight/i, Boxes],
  [/handl|protocol|care/i, Lock],
  [/window|schedul|eta|on.?time/i, Clock],
];
const iconFor = (title: string) => itemIcons.find(([pattern]) => pattern.test(title))?.[1] ?? CheckCircle2;

const lines = (body: string) => body.split("\n").map((line) => line.trim()).filter(Boolean);
const clean = (line: string) => line.replace(/^[*•]\s+/, "").trim();
const isStep = (line: string) => /^(?:[*•]\s+)?step\s*\d+\s*[—–:-]/i.test(line);

/** Title/description items, either "* Title: description" lines or "intro, then title line / description line" pairs. */
function parseItems(body: string): { intro?: string; items: Item[] } | null {
  const titled = parseTitledLines(body);
  if (titled && titled.length >= 2) return { items: titled };
  return parsePairs(body);
}

/** "intro (optional), then title/description pairs". Titles are short; descriptions are sentences. */
function parsePairs(body: string): { intro?: string; items: Item[] } | null {
  const all = lines(body);
  const offset = all.length % 2;
  if (all.length - offset < 4) return null;
  const items: Item[] = [];
  for (let i = offset; i < all.length; i += 2) {
    const title = clean(all[i]).replace(/^step\s*\d+\s*[—–:-]\s*/i, "");
    if (title.length > 70 || /[.!?]$/.test(title)) return null;
    items.push({ title, description: clean(all[i + 1]) });
  }
  return { intro: offset ? all[0] : undefined, items };
}

function Overview({ section, name }: { section: Section; name: string }) {
  const content = usePublicContent();
  const list = lines(section.body);
  const shortList = list.length >= 2 && list.length <= 8 && list.every((line) => line.length < 48 && !/[.!?]$/.test(line));
  return (
    <section aria-labelledby="overview-heading" className="bg-white py-20 sm:py-24">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="space-y-6 lg:col-span-7">
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-express">Overview</p>
          <h2 id="overview-heading" className={h2}>{section.heading}</h2>
          {shortList ? (
            <ul className="grid gap-3 sm:grid-cols-2">
              {list.map((line) => (
                <li key={line} className="flex items-center gap-3 rounded-2xl border border-navy/10 bg-periwinkle-soft px-5 py-4 font-bold text-navy">
                  <Route aria-hidden size={20} strokeWidth={1.75} className="shrink-0 text-express" /> {clean(line)}
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-lg [&_p]:text-lg"><Paragraphs body={section.body} /></div>
          )}
        </div>
        <aside className="lg:col-span-5">
          <div className="space-y-5 rounded-3xl border border-navy/10 bg-periwinkle p-7 sm:p-8 lg:sticky lg:top-32">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-navy/60">Get started</p>
            <h3 className="font-display text-2xl font-extrabold leading-tight text-navy">Get a quote for {name}</h3>
            <p className="text-sm leading-relaxed text-ink-variant">Tell us what you’re sending, where it’s going and when it needs to arrive. We’ll reply with the best option and price.</p>
            <Link to="/contact-us#contact-form" className={`${primaryBtn} w-full`}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
            <div className="space-y-3 border-t border-navy/10 pt-5 text-sm">
              <a href={`tel:${content.phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 font-semibold text-navy hover:text-express">
                <PhoneCall aria-hidden size={17} className="text-express" /> {content.phone}
              </a>
              <a href={`mailto:${content.email}`} className="flex items-center gap-3 font-semibold text-navy hover:text-express">
                <Mail aria-hidden size={17} className="text-express" /> {content.email}
              </a>
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}

function Benefits({ section, parsed }: { section: Section; parsed: Parsed }) {
  return (
    <section aria-labelledby="benefits-heading" className="py-20 periwinkle-gradient sm:py-24">
      <div className={wrap}>
        <SectionHeader id="benefits-heading" label="Why RR Express" title={section.heading} intro={parsed.intro} />
        <ul className="mt-12 flex flex-wrap justify-center gap-4">
          {parsed.items.map(({ title, description }) => {
            const Icon = iconFor(title);
            const width = parsed.items.length === 4 ? "lg:w-[calc(25%-0.75rem)]" : "lg:w-[calc(33.333%-0.667rem)]";
            return (
              <li key={title} className={`w-full sm:w-[calc(50%-0.5rem)] ${width} flex flex-col gap-4 rounded-2xl border border-navy/10 bg-white p-7 transition hover:border-navy/20 hover:shadow-[0_16px_40px_-16px_rgba(0,22,65,0.22)]`}>
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-white">
                  <Icon aria-hidden size={22} strokeWidth={1.75} />
                </span>
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
                  <p className="text-sm leading-relaxed text-ink-variant">{description}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Steps({ section, items }: { section: Section; items: Item[] }) {
  return (
    <section aria-labelledby="steps-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <SectionHeader id="steps-heading" center label="How it works" title={section.heading} />
        <ol className={`relative mt-14 grid gap-10 sm:grid-cols-2 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          <span aria-hidden className="absolute left-[12.5%] right-[12.5%] top-6 hidden h-px bg-gradient-to-r from-navy/0 via-navy/20 to-navy/0 lg:block" />
          {items.map(({ title, description }, i) => (
            <li key={title} className="relative text-center">
              <span className="relative mx-auto flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-express font-mono text-sm font-bold text-white shadow-lg shadow-express/25">
                {i + 1}
              </span>
              <h3 className="mt-5 font-display text-lg font-bold text-navy">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-ink-variant">{description}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function FaqSection({ section }: { section: Section }) {
  const items: { q: string; a: string[] }[] = [];
  for (const line of lines(section.body)) {
    if (line.endsWith("?")) items.push({ q: line, a: [] });
    else items.at(-1)?.a.push(line);
  }
  const valid = items.length && items.every(({ a }) => a.length);
  return (
    <section aria-labelledby="faq-heading" className="bg-periwinkle py-20 sm:py-24">
      <div className={`${wrap} grid gap-10 lg:grid-cols-12`}>
        <div className="lg:col-span-4">
          <SectionHeader id="faq-heading" label="Questions" title={section.heading === "FAQ" ? "Frequently asked questions" : section.heading} />
        </div>
        <div className="lg:col-span-8">
          {valid ? (
            <div className="divide-y divide-navy/10 overflow-hidden rounded-2xl border border-navy/10 bg-white">
              {items.map(({ q, a }) => (
                <details key={q} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-6 py-5 font-bold text-navy hover:bg-periwinkle-soft [&::-webkit-details-marker]:hidden">
                    {q}
                    <ChevronDown aria-hidden size={20} className="shrink-0 text-express transition-transform group-open:rotate-180" />
                  </summary>
                  <p className="px-6 pb-6 leading-relaxed text-ink-variant">{a.join(" ")}</p>
                </details>
              ))}
            </div>
          ) : <Paragraphs body={section.body} />}
        </div>
      </div>
    </section>
  );
}

function Siblings({ current, group }: { current: EditorialPath; group: DetailGroup }) {
  const { data } = useContentQuery();
  const siblings = childPages(group).filter((path) => path !== current);
  const copy = groupCopy[group];
  return (
    <section aria-labelledby="more-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <SectionHeader id="more-heading" label={copy.label} title={copy.more} />
          <Link to={group} className={ghostBtn}>{copy.all} <ArrowRight aria-hidden size={17} /></Link>
        </div>
        <ul className={`grid gap-3 sm:grid-cols-2 ${siblings.length % 4 === 0 || siblings.length > 6 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
          {siblings.map((path) => {
            const page = resolveSection(editorialKeys[path], data?.[editorialKeys[path]]);
            const Icon = icons[path.split("/").pop() ?? ""] ?? Package;
            return (
              <li key={path}>
                <Link to={path} className="group flex h-full items-center gap-4 rounded-2xl border border-navy/10 bg-white p-4 transition hover:border-navy/25 hover:bg-periwinkle-soft">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-periwinkle text-navy transition-colors group-hover:bg-express group-hover:text-white">
                    <Icon aria-hidden size={19} strokeWidth={1.75} />
                  </span>
                  <span className="flex-1 font-bold text-navy">{page.name}</span>
                  <ArrowUpRight aria-hidden size={16} className="text-navy/40 transition group-hover:text-express" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function DetailPage({ path, page, group }: { path: EditorialPath; page: EditorialPage; group: DetailGroup }) {
  const content = usePublicContent();
  const { data } = useContentQuery();
  const slug = path.split("/").pop() ?? "";
  const Icon = icons[slug] ?? Package;
  const [image, imageAlt] = images[slug] ?? [content.heroImage, ""];
  const canonical = `${canonicalOrigin}${path}`;
  const parentName = resolveSection(editorialKeys[group], data?.[editorialKeys[group]]).name;

  const copy = page.sections.filter((section) => section.kind === "copy");
  const overview = copy[0];
  const stepsSection = copy.slice(1).find((section) => lines(section.body).some(isStep));
  const steps = stepsSection && parsePairs(stepsSection.body);
  const benefitsSection = copy.slice(1).find((section) => section !== stepsSection && parseItems(section.body));
  const benefits = benefitsSection && parseItems(benefitsSection.body);
  const others = copy.slice(1).filter((section) => section !== stepsSection && section !== benefitsSection);
  const partners = page.sections.find((section) => section.kind === "partners");
  const faq = page.sections.find((section) => section.kind === "faq");
  const cta = page.sections.find((section) => section.kind === "cta");

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={image} />
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="relative isolate overflow-hidden pb-16 pt-32 periwinkle-gradient sm:pb-20 sm:pt-40">
          <div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-navy-fixed/60 blur-3xl" />
          <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12`}>
            <div className="space-y-7 lg:col-span-7">
              <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy/60">
                <Link to="/" className="hover:text-express">Home</Link>
                <ChevronRight aria-hidden size={14} />
                <Link to={group} className="hover:text-express">{parentName}</Link>
                <ChevronRight aria-hidden size={14} />
                <span aria-current="page" className="text-navy">{page.name}</span>
              </nav>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-express/15 bg-white py-1.5 pl-1.5 pr-4 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-express">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-express text-white"><Icon aria-hidden size={13} /></span>
                {page.name}
              </p>
              <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-navy sm:text-6xl">{page.heading}</h1>
              {page.intro && <p className="max-w-xl text-lg leading-relaxed text-navy/75">{page.intro}</p>}
              <div className="flex flex-wrap gap-3">
                <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
                <a href={content.trackingPortal} target="_blank" rel="noreferrer" className={ghostBtn}>Track a parcel <ArrowUpRight aria-hidden size={16} /></a>
              </div>
            </div>
            <div className="relative lg:col-span-5">
              <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-navy/20">
                <img src={image} alt={imageAlt} fetchPriority="high" className="aspect-[4/3] w-full object-cover" />
                <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/60 via-transparent to-transparent" />
              </div>
              {!!benefits?.items.length && (
                <div className="relative -mt-16 mx-5 rounded-2xl border border-navy/10 bg-white p-5 shadow-xl shadow-navy/10 sm:mx-8">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-express">At a glance</p>
                  <ul className="mt-3 space-y-2">
                    {benefits.items.slice(0, 3).map(({ title }) => (
                      <li key={title} className="flex items-center gap-2.5 text-sm font-semibold text-navy">
                        <CheckCircle2 aria-hidden size={17} className="shrink-0 text-express" /> {title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>

        {overview && <Overview section={overview} name={page.name} />}
        {path === "/services/international-delivery" && <Suspense fallback={<div className="min-h-[40rem] bg-white" />}><DestinationsMap /></Suspense>}
        {benefitsSection && benefits && <Benefits section={benefitsSection} parsed={benefits} />}
        {stepsSection && (steps
          ? <Steps section={stepsSection} items={steps.items} />
          : <section className="bg-white py-16"><div className={`${wrap} max-w-4xl space-y-4`}><h2 className={h2}>{stepsSection.heading}</h2><Paragraphs body={stepsSection.body} /></div></section>)}
        {others.map((section, index) => (
          <section key={index} className="bg-white py-16">
            <div className={`${wrap} max-w-4xl space-y-4`}>
              {section.heading && <h2 className={h2}>{section.heading}</h2>}
              <Paragraphs body={section.body} />
            </div>
          </section>
        ))}
        <LogoWall heading={partners?.heading || "Trusted by more than 365,000 clients"} body={partners?.body} logos={content.partners} />
        {faq && <FaqSection section={faq} />}
        <Siblings current={path} group={group} />
        <CtaBand heading={cta?.heading || "Ready to ship?"} body={cta?.body} action={cta?.action || content.contactLabel}
          to={cta?.link || "/contact-us#contact-form"} phone={content.phone} />
      </main>
      <Footer />
    </div>
  );
}
