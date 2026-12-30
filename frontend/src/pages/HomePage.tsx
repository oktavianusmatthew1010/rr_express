import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft, ArrowRight, ArrowUpRight, BadgeCheck, Building2, CalendarCheck, Clock, Cpu, Factory, Globe2, Headphones, Laptop,
  MapPinned, Package, PackageSearch, Quote, Route, ShieldCheck, Ship, Smartphone, Stethoscope, Timer, Truck, Watch,
  Zap, type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { CtaBand, Paragraphs, SectionHeader, ghostBtn, h2, parseTitledLines, primaryBtn, wrap } from "@/components/marketing";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";
import { submitTracking } from "./CourierSite";

type Section = EditorialPage["sections"][number];

const lines = (body: string) => body.split("\n").map((line) => line.trim()).filter(Boolean);
const iconFrom = (table: [RegExp, LucideIcon][], text: string, fallback: LucideIcon = BadgeCheck) =>
  table.find(([pattern]) => pattern.test(text))?.[1] ?? fallback;

const offerIcons: [RegExp, LucideIcon][] = [[/domestic/i, Package], [/international/i, Globe2], [/special/i, ShieldCheck], [/truck/i, Truck]];
const reasonIcons: [RegExp, LucideIcon][] = [
  [/year|experience/i, BadgeCheck], [/one.?stop/i, Package], [/global/i, Globe2], [/track/i, MapPinned], [/secure/i, ShieldCheck], [/support/i, Headphones],
];
const pageIcons: Record<string, LucideIcon> = {
  "domestic-delivery": Package, "international-delivery": Globe2, "freight-forwarding": Ship, "truck-delivery": Truck,
  "on-demand-delivery": Zap, "next-day-delivery": CalendarCheck, "same-day-delivery": Timer, "medical-specialised-delivery": Stethoscope,
  "cross-border-delivery": Route, "medical-devices-healthcare": Stethoscope, "luxury-watches-branded-goods": Watch,
  "corporate-it-laptop-onboarding": Laptop, "electronic-components": Cpu, "industrial-engineering": Factory, electronics: Smartphone,
};

/** Alternating "Name" / "Quote" lines. */
function parseTestimonials(body: string) {
  const all = lines(body);
  if (all.length < 2 || all.length % 2) return null;
  const items = [];
  for (let i = 0; i < all.length; i += 2) {
    if (all[i].length > 40) return null;
    items.push({ name: all[i], quote: all[i + 1] });
  }
  return items;
}

function usePages(paths: EditorialPath[]) {
  const { data } = useContentQuery();
  return paths.map((path) => ({ path, page: resolveSection(editorialKeys[path], data?.[editorialKeys[path]]) as EditorialPage }));
}

function Hero({ page }: { page: EditorialPage }) {
  const content = usePublicContent();
  return (
    <section className="relative isolate overflow-hidden bg-navy pb-20 pt-32 text-white sm:pb-24 sm:pt-40">
      <img src="/images/rr-source-about-2.webp" alt="" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover opacity-40" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-navy via-navy/90 to-navy/40" />
      <div aria-hidden className="absolute -bottom-40 -left-40 -z-10 h-[30rem] w-[30rem] rounded-full bg-express/25 blur-3xl" />
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12`}>
        <div className="space-y-7 lg:col-span-7">
          <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-white/90 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-express" /> {content.heroLabel}
          </p>
          <h1 className="max-w-3xl font-display text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">{page.heading}</h1>
          {page.intro && <p className="max-w-xl text-lg leading-relaxed text-white/80">{page.intro}</p>}
          <div className="flex flex-wrap gap-3">
            <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
            <Link to="/services" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
              {content.servicesButton}
            </Link>
          </div>
        </div>
        <div className="lg:col-span-5">
          <form onSubmit={submitTracking} aria-label={content.trackingTitle}
            className="rounded-[2rem] bg-white p-6 text-navy shadow-2xl shadow-black/30 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-express/10 text-express"><PackageSearch aria-hidden size={22} /></span>
              <div>
                <h2 className="font-display text-xl font-extrabold">{content.trackingTitle}</h2>
                <p className="text-sm text-ink-variant">Live status and proof of delivery</p>
              </div>
            </div>
            <label htmlFor="home-tracking" className="mt-6 block font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-navy/70">{content.trackingField}</label>
            <textarea id="home-tracking" name="trackingNumber" rows={2} required
              onInput={(event) => event.currentTarget.setCustomValidity("")}
              placeholder={content.trackingPlaceholder} aria-describedby="home-tracking-help"
              className="mt-2 block w-full resize-y rounded-2xl border border-navy/15 bg-periwinkle-soft px-4 py-3 text-navy placeholder:text-navy/50 focus-visible:border-navy/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-navy/10" />
            <button type="submit" className={`${primaryBtn} mt-4 w-full`}>{content.trackButton}<ArrowRight aria-hidden size={17} /></button>
            <p id="home-tracking-help" className="mt-3 text-xs text-ink-variant">{content.trackingHelp} Separate multiple numbers with commas.</p>
            <div className="mt-6 grid grid-cols-2 gap-3 border-t border-navy/10 pt-5 text-sm font-semibold">
              <a href={content.customerPortal} className="inline-flex items-center gap-2 text-navy hover:text-express"><Building2 aria-hidden size={16} className="text-express" /> {content.loginLabel}</a>
              <Link to="/contact-us#contact-form" className="inline-flex items-center gap-2 text-navy hover:text-express"><Headphones aria-hidden size={16} className="text-express" /> Talk to us</Link>
            </div>
          </form>
        </div>
      </div>
      <div className={`${wrap} mt-16`}>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
          {[["365,000+", "Clients served"], ["2 hours", "Fastest urgent delivery"], ["24/7", "Real-time tracking"], ["6", "Quality, safety & data certifications"]].map(([value, label]) => (
            <div key={label} className="bg-navy/60 px-5 py-6 backdrop-blur sm:px-7">
              <dt className="text-sm text-white/60">{label}</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function LogoStrip({ heading, logos }: { heading: string; logos: string[] }) {
  return (
    <section aria-label={heading} className="border-b border-navy/10 bg-white py-12">
      <div className={wrap}>
        <p className="text-center font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-navy/50">{heading}</p>
        <ul className="mt-8 grid grid-cols-3 items-center gap-x-8 gap-y-6 sm:grid-cols-5 lg:grid-cols-7">
          {logos.slice(0, 14).map((src, i) => (
            <li key={`${src}-${i}`} className="flex h-10 items-center justify-center">
              <img src={src} alt="" loading="lazy" className="max-h-9 w-full object-contain opacity-50 grayscale transition hover:opacity-100 hover:grayscale-0" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

function Offerings({ section }: { section: Section }) {
  const items = parseTitledLines(section.body);
  const services = usePages(childPages("/services"));
  return (
    <section aria-labelledby="offer-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeader id="offer-heading" label="What we deliver" title={section.heading} />
          <Link to="/services" className={ghostBtn}>All services <ArrowRight aria-hidden size={17} /></Link>
        </div>
        {items ? (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map(({ title, description }, i) => {
              const Icon = iconFrom(offerIcons, title, Package);
              return (
                <li key={title} className={`flex flex-col rounded-3xl p-7 ${i === 0 ? "bg-navy text-white" : "border border-navy/10 bg-white"}`}>
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${i === 0 ? "bg-express text-white" : "bg-express/10 text-express"}`}>
                    <Icon aria-hidden size={22} strokeWidth={1.75} />
                  </span>
                  <h3 className={`mt-8 font-display text-xl font-bold ${i === 0 ? "text-white" : "text-navy"}`}>{title}</h3>
                  <p className={`mt-2 flex-1 text-sm leading-relaxed ${i === 0 ? "text-white/75" : "text-ink-variant"}`}>{description}</p>
                </li>
              );
            })}
          </ul>
        ) : <Paragraphs body={section.body} />}
        {!!services.length && (
          <div className="mt-8 flex flex-wrap gap-2">
            {services.map(({ path, page }) => {
              const Icon = pageIcons[path.split("/").pop() ?? ""] ?? Package;
              return (
                <Link key={path} to={path} className="inline-flex items-center gap-2 rounded-full border border-navy/10 bg-periwinkle-soft px-4 py-2 text-sm font-semibold text-navy transition hover:border-express/30 hover:text-express">
                  <Icon aria-hidden size={15} /> {page.name}
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function Reasons({ section }: { section: Section }) {
  const items = parseTitledLines(section.body);
  return (
    <section aria-labelledby="reasons-heading" className="py-20 periwinkle-gradient sm:py-24">
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12 lg:gap-16`}>
        <div className="relative lg:col-span-5">
          <div className="overflow-hidden rounded-[2rem] shadow-2xl shadow-navy/15">
            <img src="/images/rr-source-feature-4.webp" alt="Warehouse worker carrying a carton between stocked shelves" loading="lazy" className="aspect-[4/5] w-full object-cover" />
          </div>
          <div className="absolute -bottom-6 right-6 flex items-center gap-3 rounded-2xl bg-white p-4 shadow-xl shadow-navy/10 sm:right-10">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600"><Clock aria-hidden size={20} /></span>
            <div>
              <p className="font-display text-lg font-extrabold leading-none text-navy">Since 2006</p>
              <p className="mt-1 text-xs text-ink-variant">Delivering across Singapore</p>
            </div>
          </div>
        </div>
        <div className="space-y-10 lg:col-span-7">
          <SectionHeader id="reasons-heading" label="Why RR Express" title={section.heading} />
          {items ? (
            <ul className="grid gap-x-8 gap-y-7 sm:grid-cols-2">
              {items.map(({ title, description }) => {
                const Icon = iconFrom(reasonIcons, title);
                return (
                  <li key={title} className="flex gap-4">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-navy text-white"><Icon aria-hidden size={20} strokeWidth={1.75} /></span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-variant">{description}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          ) : <Paragraphs body={section.body} />}
        </div>
      </div>
    </section>
  );
}

function Industries() {
  const industries = usePages(childPages("/industries"));
  if (!industries.length) return null;
  return (
    <section aria-labelledby="ind-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <SectionHeader id="ind-heading" label="Industries" title="Specialist logistics for your sector"
            intro="Handling, security and timing built around what your goods need." />
          <Link to="/industries" className={ghostBtn}>All industries <ArrowRight aria-hidden size={17} /></Link>
        </div>
        <ul className="grid gap-px overflow-hidden rounded-3xl border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:grid-cols-3">
          {industries.map(({ path, page }) => {
            const Icon = pageIcons[path.split("/").pop() ?? ""] ?? Package;
            return (
              <li key={path} className="bg-white">
                <Link to={path} className="group flex h-full items-start gap-5 p-7 transition-colors hover:bg-periwinkle-soft">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-periwinkle text-navy transition-colors group-hover:bg-express group-hover:text-white">
                    <Icon aria-hidden size={22} strokeWidth={1.75} />
                  </span>
                  <span className="flex-1">
                    <span className="flex items-center justify-between gap-2 font-display text-lg font-bold text-navy">
                      {page.name}
                      <ArrowUpRight aria-hidden size={16} className="shrink-0 text-navy/30 transition group-hover:text-express" />
                    </span>
                    <span className="mt-1.5 line-clamp-2 block text-sm leading-relaxed text-ink-variant">{page.description}</span>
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

function Testimonials({ section }: { section: Section }) {
  const items = parseTestimonials(section.body);
  const [api, setApi] = useState<CarouselApi>();
  const [selected, setSelected] = useState(0);
  const [snaps, setSnaps] = useState<number[]>([]);

  useEffect(() => {
    if (!api) return;
    const update = () => {
      setSnaps(api.scrollSnapList());
      setSelected(api.selectedScrollSnap());
    };
    update();
    api.on("select", update).on("reInit", update);
    return () => {
      api.off("select", update).off("reInit", update);
    };
  }, [api]);

  const arrow = "flex h-11 w-11 items-center justify-center rounded-full border border-navy/15 bg-white text-navy transition hover:border-express hover:text-express disabled:pointer-events-none disabled:opacity-40";

  return (
    <section aria-labelledby="reviews-heading" className="bg-periwinkle py-20 sm:py-24">
      <div className={wrap}>
        {items ? (
          <Carousel setApi={setApi} opts={{ align: "start", loop: true }} aria-labelledby="reviews-heading">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHeader id="reviews-heading" label="Customer stories" title={section.heading} />
              <div className="flex gap-3">
                <button type="button" className={arrow} onClick={() => api?.scrollPrev()} aria-label="Previous testimonial">
                  <ArrowLeft aria-hidden size={18} />
                </button>
                <button type="button" className={arrow} onClick={() => api?.scrollNext()} aria-label="Next testimonial">
                  <ArrowRight aria-hidden size={18} />
                </button>
              </div>
            </div>
            <CarouselContent className="mt-10 cursor-grab active:cursor-grabbing">
              {items.map(({ name, quote }, i) => (
                <CarouselItem key={`${name}-${i}`} className="basis-[88%] sm:basis-1/2 lg:basis-1/3">
                  <figure className="flex h-full select-none flex-col rounded-3xl border border-navy/10 bg-white p-7">
                    <Quote aria-hidden size={24} className="text-express" />
                    <blockquote className="mt-4 line-clamp-[8] flex-1 text-[15px] leading-relaxed text-ink">{quote}</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3 border-t border-navy/10 pt-5">
                      <span aria-hidden className="flex h-10 w-10 items-center justify-center rounded-full bg-navy font-display text-sm font-bold text-white">{name[0]}</span>
                      <span className="font-bold text-navy">{name}</span>
                    </figcaption>
                  </figure>
                </CarouselItem>
              ))}
            </CarouselContent>
            {snaps.length > 1 && (
              <div className="mt-8 flex justify-center gap-2">
                {snaps.map((_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => api?.scrollTo(i)}
                    aria-label={`Go to testimonial ${i + 1}`}
                    aria-current={i === selected ? "true" : undefined}
                    className={`h-2.5 rounded-full transition-all ${i === selected ? "w-8 bg-express" : "w-2.5 bg-navy/20 hover:bg-navy/40"}`}
                  />
                ))}
              </div>
            )}
          </Carousel>
        ) : (
          <>
            <SectionHeader id="reviews-heading" center label="Customer stories" title={section.heading} />
            <div className="mx-auto mt-10 max-w-3xl"><Paragraphs body={section.body} /></div>
          </>
        )}
      </div>
    </section>
  );
}

export function HomePage({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const canonical = `${canonicalOrigin}${path}`;
  const partners = page.sections.find((s) => s.kind === "partners");
  const copy = page.sections.filter((s) => s.kind === "copy");
  const reasons = copy.find((s) => /stress|why/i.test(s.heading));
  const reviews = copy.find((s) => s !== reasons && parseTestimonials(s.body));
  const offerings = copy.find((s) => s !== reasons && s !== reviews && parseTitledLines(s.body));
  const others = copy.filter((s) => ![offerings, reasons, reviews].includes(s));
  const cta = page.sections.find((s) => s.kind === "cta");

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">
        <Hero page={page} />
        {partners && <LogoStrip heading={partners.heading} logos={content.partners} />}
        {reviews && <Testimonials section={reviews} />}
        {offerings && <Offerings section={offerings} />}
        {reasons && <Reasons section={reasons} />}
        <Industries />
        {others.map((section, i) => (
          <section key={i} className="bg-white py-16">
            <div className={`${wrap} max-w-4xl space-y-4`}>{section.heading && <h2 className={h2}>{section.heading}</h2>}<Paragraphs body={section.body} /></div>
          </section>
        ))}
        <div className="pt-20 sm:pt-24">
          <CtaBand heading={cta?.heading || "Ready to ship?"} body={cta?.body || "Book a pickup in minutes and track every delivery in real time."}
            action={cta?.action || content.quoteLabel} to={cta?.action ? content.customerPortal : "/contact-us#contact-form"} phone={content.phone} />
        </div>
      </main>
      <Footer />
    </div>
  );
}
