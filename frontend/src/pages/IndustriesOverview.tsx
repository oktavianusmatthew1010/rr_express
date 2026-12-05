import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Banknote, BadgeCheck, Building2, Camera, Clock, Cpu, Factory, FileLock2, Gift, Globe2,
  Headphones, Laptop, Layers, Lock, MapPinned, Package, Plug, ShieldCheck, Smartphone, Stethoscope, Timer, User,
  Watch, Zap, type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CtaBand, PageHero, Paragraphs, SectionHeader, ghostBtn, h2, parseTitledLines, primaryBtn, wrap } from "@/components/marketing";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";

type Section = EditorialPage["sections"][number];

const industryIcons: Record<string, LucideIcon> = {
  "medical-devices-healthcare": Stethoscope,
  "luxury-watches-branded-goods": Watch,
  "corporate-it-laptop-onboarding": Laptop,
  "electronic-components": Cpu,
  "industrial-engineering": Factory,
  electronics: Smartphone,
};

const itemIcons: [RegExp, LucideIcon][] = [
  [/gift|special|birthday/i, Gift],
  [/express|pickup|same.?day|urgent/i, Zap],
  [/international|global|worldwide/i, Globe2],
  [/24\/7 service|platform|book/i, Clock],
  [/corporate|trusted by/i, Building2],
  [/document/i, FileLock2],
  [/bulk|volume/i, Layers],
  [/experience|year/i, BadgeCheck],
  [/one.?stop/i, Package],
  [/gps|tracking/i, MapPinned],
  [/secur/i, Lock],
  [/support|service/i, Headphones],
  [/on.?demand|7 days/i, Timer],
  [/proof|photo|signature/i, Camera],
  [/insur/i, ShieldCheck],
  [/cash/i, Banknote],
  [/api|integration/i, Plug],
];
const iconFor = (title: string) => itemIcons.find(([pattern]) => pattern.test(title))?.[1] ?? Package;

function IndustryGrid({ paths }: { paths: EditorialPath[] }) {
  const { data } = useContentQuery();
  return (
    <section id="industries" aria-labelledby="industries-heading" className="scroll-mt-28 bg-white py-20 sm:py-24">
      <div className={wrap}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeader id="industries-heading" label="Sectors we serve" title="Industries we specialise in"
            intro="Handling, security and timing requirements differ by sector. Our teams know what each one needs." />
          <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-navy/50">{String(paths.length).padStart(2, "0")} industries</p>
        </div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {paths.map((path) => {
            const page = resolveSection(editorialKeys[path], data?.[editorialKeys[path]]);
            const Icon = industryIcons[path.split("/").pop() ?? ""] ?? Package;
            return (
              <li key={path}>
                <Link to={path}
                  className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-navy/10 bg-white p-7 transition hover:-translate-y-1 hover:border-navy/20 hover:shadow-[0_24px_48px_-24px_rgba(0,22,65,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy sm:p-8">
                  <Icon aria-hidden strokeWidth={1} className="pointer-events-none absolute -bottom-6 -right-6 h-36 w-36 text-navy/[0.04] transition-colors group-hover:text-express/[0.08]" />
                  <span className="mb-8 flex h-14 w-14 items-center justify-center rounded-2xl bg-periwinkle text-navy transition-colors group-hover:bg-express group-hover:text-white">
                    <Icon aria-hidden size={26} strokeWidth={1.75} />
                  </span>
                  <h3 className="font-display text-xl font-bold text-navy">{page.name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-variant">{page.description}</p>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-bold text-navy transition-colors group-hover:text-express">
                    View solutions <span className="sr-only">for {page.name}</span>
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

function AudiencePanels({ sections }: { sections: Section[] }) {
  return (
    <section aria-labelledby="audience-heading" className="py-20 periwinkle-gradient sm:py-24">
      <div className={wrap}>
        <SectionHeader id="audience-heading" center label="Personal & business" title="Delivery solutions for every customer" />
        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {sections.map((section, index) => {
            const items = parseTitledLines(section.body);
            const dark = index % 2 === 1;
            const HeaderIcon = dark ? Building2 : User;
            return (
              <article key={index} className={`flex flex-col rounded-[2rem] p-8 sm:p-10 ${dark ? "bg-navy text-white" : "border border-navy/10 bg-white"}`}>
                <div className="mb-8 flex items-center gap-4">
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${dark ? "bg-white/10 text-white" : "bg-express/10 text-express"}`}>
                    <HeaderIcon aria-hidden size={22} strokeWidth={1.75} />
                  </span>
                  <h3 className={`font-display text-2xl font-extrabold tracking-tight ${dark ? "text-white" : "text-navy"}`}>{section.heading}</h3>
                </div>
                {items ? (
                  <ul className={`flex-1 divide-y ${dark ? "divide-white/10" : "divide-navy/10"}`}>
                    {items.map(({ title, description }) => {
                      const Icon = iconFor(title);
                      return (
                        <li key={title} className="flex gap-4 py-5 first:pt-0 last:pb-0">
                          <Icon aria-hidden size={20} strokeWidth={1.75} className={`mt-0.5 shrink-0 ${dark ? "text-white/70" : "text-express"}`} />
                          <div>
                            <p className={`font-bold ${dark ? "text-white" : "text-navy"}`}>{title}</p>
                            <p className={`mt-1 text-sm leading-relaxed ${dark ? "text-white/70" : "text-ink-variant"}`}>{description}</p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : <Paragraphs body={section.body} />}
                <Link to="/contact-us#contact-form"
                  className={`mt-8 inline-flex items-center gap-2 self-start text-sm font-bold ${dark ? "text-white hover:text-white/80" : "text-navy hover:text-express"}`}>
                  {dark ? "Set up a business account" : "Book a delivery"} <ArrowRight aria-hidden size={16} />
                </Link>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function Reasons({ section }: { section: Section }) {
  const items = parseTitledLines(section.body);
  return (
    <section aria-labelledby="reasons-heading" className="bg-white py-20 sm:py-24">
      <div className={`${wrap} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="space-y-6 lg:col-span-5">
          <SectionHeader id="reasons-heading" label="Why RR Express" title={section.heading} />
          <div className="relative overflow-hidden rounded-3xl">
            <img src="/images/rr-source-values.webp" alt="Warehouse aisle with stocked pallet racking" loading="lazy" className="aspect-[4/3] w-full object-cover" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/40 to-transparent" />
          </div>
        </div>
        <div className="lg:col-span-7">
          {items ? (
            <ol className="grid gap-x-8 sm:grid-cols-2">
              {items.map(({ title, description }, i) => (
                <li key={title} className="border-t border-navy/10 py-7">
                  <p className="font-mono text-xs font-bold text-express">{String(i + 1).padStart(2, "0")}</p>
                  <h3 className="mt-3 font-display text-lg font-bold text-navy">{title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-variant">{description}</p>
                </li>
              ))}
            </ol>
          ) : <Paragraphs body={section.body} />}
        </div>
      </div>
    </section>
  );
}

function CoreFeatures({ section }: { section: Section }) {
  const items = parseTitledLines(section.body);
  return (
    <section aria-labelledby="features-heading" className="bg-periwinkle py-20 sm:py-24">
      <div className={wrap}>
        <SectionHeader id="features-heading" center label="Included as standard" title={section.heading} />
        {items ? (
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {items.map(({ title, description }) => {
              const Icon = iconFor(title);
              return (
                <li key={title} className="flex items-start gap-4 rounded-2xl border border-navy/10 bg-white p-6">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-white">
                    <Icon aria-hidden size={20} strokeWidth={1.75} />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold leading-snug text-navy">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink-variant">{description}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : <div className="mx-auto mt-10 max-w-3xl"><Paragraphs body={section.body} /></div>}
      </div>
    </section>
  );
}

function Partners({ section, logos }: { section: Section; logos: string[] }) {
  return (
    <section aria-labelledby="partners-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <SectionHeader id="partners-heading" center label="Our clients & partners" title={section.heading} intro={section.body || undefined} />
        <ul aria-label="RR Express clients and network partners" className="mt-12 grid grid-cols-3 gap-px overflow-hidden rounded-3xl border border-navy/10 bg-navy/10 sm:grid-cols-5 lg:grid-cols-7">
          {logos.map((src, index) => (
            <li key={`${src}-${index}`} className="flex h-24 items-center justify-center bg-white p-5">
              <img src={src} alt="" loading="lazy" className="max-h-10 w-full object-contain opacity-60 grayscale transition hover:opacity-100 hover:grayscale-0" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function IndustriesOverview({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const children = childPages(path);
  const canonical = `${canonicalOrigin}${path}`;
  const partners = page.sections.find((section) => section.kind === "partners");
  const copy = page.sections.filter((section) => section.kind === "copy");
  const cta = page.sections.find((section) => section.kind === "cta");
  const [audience, reasons, features, rest] = [copy.slice(0, 2), copy[2], copy[3], copy.slice(4)];

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">
        <PageHero name={page.name} heading={page.heading} tagline="Industry solutions" intro={page.intro}
          image="/images/rr-source-feature-4.webp" imageAlt="Warehouse worker carrying a carton between stocked shelves"
          cardLabel="Sector expertise" cardText="Secure, compliant handling for healthcare, luxury, IT, electronics and industrial goods."
          actions={<>
            <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
            <a href="#industries" className={ghostBtn}>Explore industries</a>
          </>}
          facts={[["365,000+", "Clients served"], ["Since 2006", "In logistics"], ["24/7", "GPS tracking"], ["Photo + e-sign", "Proof of delivery"]]} />

        {!!children.length && <IndustryGrid paths={children} />}
        {!!audience.length && <AudiencePanels sections={audience} />}
        {reasons && <Reasons section={reasons} />}
        {features && <CoreFeatures section={features} />}
        {rest.map((section, index) => (
          <section key={index} className="bg-white py-16">
            <div className={`${wrap} max-w-4xl space-y-4`}>
              {section.heading && <h2 className={h2}>{section.heading}</h2>}
              <Paragraphs body={section.body} />
            </div>
          </section>
        ))}
        {partners && <Partners section={partners} logos={content.partners} />}

        <CtaBand heading={cta?.heading || "Need a delivery partner for your industry?"}
          body={cta?.body || "Tell us what you ship and how often. We’ll recommend the right service and handling."}
          action={cta?.action || "Talk to our team"} to={cta?.link || "/contact-us#contact-form"} phone={content.phone} />
      </main>
      <Footer />
    </div>
  );
}
