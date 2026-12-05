import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight, ArrowUpRight, Award, BadgeCheck, ChevronDown, Compass, HardHat, HeartHandshake, Leaf, Lock, Quote,
  Scale, ShieldCheck, Sprout, Target, type LucideIcon,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { CtaBand, PageHero, Paragraphs, SectionHeader, eyebrow, ghostBtn, h2, parseTitledLines, primaryBtn, wrap } from "@/components/marketing";
import { resolveSection, useContentQuery, usePublicContent } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type Certification, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";

type Section = EditorialPage["sections"][number];

const STORY = "/about-us/our-story" as EditorialPath;
const CERTS = "/about-us/certifications-compliance" as EditorialPath;

function usePage(path: EditorialPath) {
  const { data } = useContentQuery();
  return resolveSection(editorialKeys[path], data?.[editorialKeys[path]]) as EditorialPage;
}

const lines = (body: string) => body.split("\n").map((line) => line.trim()).filter(Boolean);

/* ---------- content helpers ---------- */

/** The MD letter: first block "Name, Role", last block a signature, middle blocks are paragraphs. */
function parseLetter(body: string) {
  const blocks = body.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  const byline = blocks[0] && blocks[0].length < 140 && blocks[0].includes(",") ? blocks[0] : undefined;
  const [name, ...roleParts] = byline ? byline.split(",") : [];
  const last = blocks.at(-1);
  const signature = name && last && last.startsWith(name.trim()) ? last : undefined;
  const paragraphs = blocks.slice(byline ? 1 : 0, signature ? -1 : undefined);
  const quote = /RR stands for[^.]*\./.exec(body)?.[0];
  return { name: name?.trim(), role: roleParts.join(",").trim(), paragraphs, quote };
}

/** "Heading line, text line" pairs, e.g. "Our Vision / To be ..." */
function parseStatements(body: string) {
  const all = lines(body);
  if (all.length < 2 || all.length % 2) return null;
  const items = [];
  for (let i = 0; i < all.length; i += 2) {
    if (all[i].length > 40) return null;
    items.push({ title: all[i], text: all[i + 1] });
  }
  return items;
}

const findSection = (page: EditorialPage, test: (section: Section) => boolean) => page.sections.find(test);

/* ---------- shared blocks ---------- */

function VisionMission({ section }: { section: Section }) {
  const items = parseStatements(section.body);
  return (
    <section aria-labelledby="vm-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <SectionHeader id="vm-heading" center label="What drives us" title={section.heading} />
        {items ? (
          <div className="mt-12 grid gap-6 lg:grid-cols-2">
            {items.map(({ title, text }, i) => {
              const dark = i % 2 === 0;
              const Icon = /mission/i.test(title) ? Target : Compass;
              return (
                <article key={title} className={`relative overflow-hidden rounded-[2rem] p-8 sm:p-10 ${dark ? "bg-navy text-white" : "border border-navy/10 bg-periwinkle"}`}>
                  <Icon aria-hidden strokeWidth={1} className={`absolute -bottom-8 -right-8 h-44 w-44 ${dark ? "text-white/[0.06]" : "text-navy/[0.05]"}`} />
                  <span className={`flex h-12 w-12 items-center justify-center rounded-xl ${dark ? "bg-express text-white" : "bg-navy text-white"}`}>
                    <Icon aria-hidden size={22} strokeWidth={1.75} />
                  </span>
                  <h3 className={`mt-6 font-display text-2xl font-extrabold ${dark ? "text-white" : "text-navy"}`}>{title}</h3>
                  <p className={`relative mt-3 text-lg leading-relaxed ${dark ? "text-white/80" : "text-ink-variant"}`}>{text}</p>
                </article>
              );
            })}
          </div>
        ) : <div className="mx-auto mt-10 max-w-3xl"><Paragraphs body={section.body} /></div>}
      </div>
    </section>
  );
}

const valueIcons: [RegExp, LucideIcon][] = [
  [/reliab/i, BadgeCheck], [/responsib/i, HeartHandshake], [/complian/i, Scale], [/integrity/i, ShieldCheck], [/growth/i, Sprout],
];

function Values({ section }: { section: Section }) {
  const items = parseTitledLines(section.body);
  return (
    <section aria-labelledby="values-heading" className="py-20 periwinkle-gradient sm:py-24">
      <div className={wrap}>
        <SectionHeader id="values-heading" center label="How we work" title={section.heading} />
        {items ? (
          <ul className="mt-12 flex flex-wrap justify-center gap-4">
            {items.map(({ title, description }) => {
              const Icon = valueIcons.find(([pattern]) => pattern.test(title))?.[1] ?? BadgeCheck;
              return (
                <li key={title} className="w-full rounded-2xl border border-navy/10 bg-white p-7 sm:w-[calc(50%-0.5rem)] lg:w-[calc(20%-0.8rem)]">
                  <Icon aria-hidden size={26} strokeWidth={1.75} className="text-express" />
                  <h3 className="mt-5 font-display text-lg font-bold text-navy">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-variant">{description}</p>
                </li>
              );
            })}
          </ul>
        ) : <div className="mx-auto mt-10 max-w-3xl"><Paragraphs body={section.body} /></div>}
      </div>
    </section>
  );
}

const certIcons: [RegExp, LucideIcon][] = [
  [/14001|environment/i, Leaf], [/45001|bizsafe|safety/i, HardHat], [/data|pdpa|dptm/i, Lock], [/13485|medical/i, ShieldCheck],
];
const certIcon = (cert: Certification) => certIcons.find(([pattern]) => pattern.test(`${cert.name} ${cert.standard}`))?.[1] ?? Award;

function MdQuote({ letter, compact }: { letter: ReturnType<typeof parseLetter>; compact?: boolean }) {
  const initials = (letter.name ?? "RR").split(/\s+/).map((part) => part[0]).slice(0, 2).join("");
  return (
    <figure className={`relative overflow-hidden rounded-[2rem] bg-navy text-white ${compact ? "p-8 sm:p-12" : "p-8 sm:p-10"}`}>
      <Quote aria-hidden strokeWidth={1} className="absolute -right-4 -top-4 h-32 w-32 text-white/[0.06]" />
      {letter.quote && <blockquote className={`relative font-display font-bold leading-snug ${compact ? "text-2xl sm:text-3xl" : "text-2xl"}`}>“{letter.quote}”</blockquote>}
      <figcaption className="relative mt-8 flex items-center gap-4">
        <span aria-hidden className="flex h-12 w-12 items-center justify-center rounded-full bg-express font-display text-base font-extrabold">{initials}</span>
        <span>
          <span className="block font-bold">{letter.name}</span>
          {letter.role && <span className="block text-sm text-white/70">{letter.role}</span>}
        </span>
      </figcaption>
    </figure>
  );
}

function Shell({ page, path, children }: { page: EditorialPage; path: EditorialPath; children: ReactNode }) {
  const content = usePublicContent();
  const canonical = `${canonicalOrigin}${path}`;
  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}

function SubPageHero({ page, image, imageAlt, facts }: { page: EditorialPage; image: string; imageAlt: string; facts?: [string, string][] }) {
  const content = usePublicContent();
  const parent = usePage("/about-us");
  return (
      <PageHero name={page.name} heading={page.heading} tagline={page.name} intro={page.intro} image={image} imageAlt={imageAlt}
        breadcrumbs={[["/about-us", parent.name]]}
        actions={<>
          <Link to="/contact-us#contact-form" className={primaryBtn}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>
          <Link to="/about-us" className={ghostBtn}>About RR Express</Link>
        </>}
        facts={facts} />
  );
}

/* ---------- /about-us ---------- */

export function AboutOverview({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const { data } = useContentQuery();
  const story = usePage(STORY);
  const certsPage = usePage(CERTS);
  const certs = findSection(certsPage, (section) => section.kind === "certifications")?.certs ?? [];
  const letterSection = findSection(story, (section) => /message/i.test(section.heading));
  const letter = letterSection ? parseLetter(letterSection.body) : undefined;
  const vm = findSection(story, (section) => !!parseStatements(section.body));
  const values = findSection(story, (section) => section.kind === "highlights");
  const children = childPages(path);
  const cardImages = ["/images/rr-source-about-3.webp", "/images/rr-source-values.webp"];

  return (
    <Shell page={page} path={path}>
      <PageHero name={page.name} heading={page.heading} tagline="Reliable & Responsible" intro={page.intro}
        image="/images/rr-source-feature-4.webp" imageAlt="Warehouse worker carrying a carton between stocked shelves"
        cardLabel="RR Express (S) Pte Ltd" cardText="Singapore’s certified B2B last-mile delivery specialist."
        actions={<>
          <Link to={STORY} className={primaryBtn}>Read our story<ArrowRight aria-hidden size={17} /></Link>
          <Link to="/contact-us#contact-form" className={ghostBtn}>{content.contactLabel}</Link>
        </>}
        facts={[
          [String(certs.length || 6), "Certifications held"],
          ["365,000+", "Clients served"],
          ["Aug 2024", "Rebranded as RR Express"],
          ["SG · ID", "Singapore & Indonesia"],
        ]} />

      {/* Get to know */}
      <section aria-labelledby="know-heading" className="bg-white py-20 sm:py-24">
        <div className={wrap}>
          <SectionHeader id="know-heading" label="Get to know us" title="Get to know RR Express" />
          <ul className="mt-12 grid gap-6 lg:grid-cols-2">
            {children.map((child, i) => {
              const childPage = resolveSection(editorialKeys[child], data?.[editorialKeys[child]]) as EditorialPage;
              return (
                <li key={child}>
                  <Link to={child} className="group relative isolate flex h-full min-h-[22rem] flex-col justify-end overflow-hidden rounded-[2rem] p-8 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy sm:p-10">
                    <img src={cardImages[i % cardImages.length]} alt="" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
                    <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-navy via-navy/70 to-navy/10" />
                    <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/70">{String(i + 1).padStart(2, "0")}</p>
                    <h3 className="mt-2 font-display text-3xl font-extrabold tracking-tight">{childPage.name}</h3>
                    <p className="mt-3 max-w-lg leading-relaxed text-white/80">{childPage.intro || childPage.description}</p>
                    <span className="mt-6 inline-flex items-center gap-2 text-sm font-bold">
                      Read more <span className="sr-only">about {childPage.name}</span>
                      <ArrowUpRight aria-hidden size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* MD message teaser */}
      {letter?.quote && (
        <section aria-labelledby="leader-heading" className="py-20 periwinkle-gradient sm:py-24">
          <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12`}>
            <div className="space-y-5 lg:col-span-5">
              <p className={eyebrow}>Leadership</p>
              <h2 id="leader-heading" className={h2}>{letterSection!.heading}</h2>
              <p className="text-lg leading-relaxed text-ink-variant">{letter.paragraphs.find((p) => p.length > 120 && !p.includes("RR stands for")) ?? ""}</p>
              <Link to={STORY} className={ghostBtn}>Read the full message <ArrowRight aria-hidden size={17} /></Link>
            </div>
            <div className="lg:col-span-7"><MdQuote letter={letter} compact /></div>
          </div>
        </section>
      )}

      {vm && <VisionMission section={vm} />}
      {values && <Values section={values} />}

      {/* Certifications strip */}
      {!!certs.length && (
        <section aria-labelledby="certs-heading" className="bg-white py-20 sm:py-24">
          <div className={wrap}>
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <SectionHeader id="certs-heading" label="Certified & compliant" title={certsPage.heading} />
              <Link to={CERTS} className={ghostBtn}>View all certifications <ArrowRight aria-hidden size={17} /></Link>
            </div>
            <ul className="grid gap-px overflow-hidden rounded-3xl border border-navy/10 bg-navy/10 sm:grid-cols-2 lg:grid-cols-3">
              {certs.map((cert) => {
                const Icon = certIcon(cert);
                return (
                  <li key={cert.name} className="flex items-center gap-4 bg-white p-6">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-periwinkle text-navy"><Icon aria-hidden size={22} strokeWidth={1.75} /></span>
                    <span>
                      <span className="block font-display font-bold text-navy">{cert.name}</span>
                      <span className="block text-sm text-ink-variant">{cert.standard}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <CtaBand heading="Work with a reliable, responsible logistics partner" body="Tell us what you need delivered and we’ll recommend the right service."
        action={content.quoteLabel} to="/contact-us#contact-form" phone={content.phone} />
    </Shell>
  );
}

/* ---------- /about-us/our-story ---------- */

export function OurStoryPage({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const letterSection = findSection(page, (section) => /message/i.test(section.heading));
  const letter = letterSection ? parseLetter(letterSection.body) : undefined;
  const vm = findSection(page, (section) => section !== letterSection && !!parseStatements(section.body));
  const values = findSection(page, (section) => section.kind === "highlights");
  const cta = findSection(page, (section) => section.kind === "cta");
  const others = page.sections.filter((section) => ![letterSection, vm, values, cta].includes(section));

  return (
    <Shell page={page} path={path}>
      <SubPageHero page={page} image="/images/rr-source-about-3.webp" imageAlt="Aerial view of a cargo ship berthed at a port"
        facts={[["2023", "Acquired TCK Express"], ["Aug 2024", "Rebranded as RR Express"], ["6", "Certifications achieved"], ["2026", "Expanding to Indonesia"]]} />

      {letterSection && letter && (
        <section aria-labelledby="letter-heading" className="bg-white py-20 sm:py-24">
          <div className={`${wrap} grid gap-12 lg:grid-cols-12 lg:gap-16`}>
            <div className="lg:col-span-5">
              <div className="space-y-6 lg:sticky lg:top-32">
                <p className={eyebrow}>Leadership</p>
                <h2 id="letter-heading" className={h2}>{letterSection.heading}</h2>
                <MdQuote letter={letter} />
              </div>
            </div>
            <article className="space-y-5 text-lg leading-relaxed text-ink-variant lg:col-span-7">
              {letter.paragraphs.map((paragraph, i) => (
                <p key={i} className={i === 0 ? "font-display text-2xl font-bold text-navy" : ""}>{paragraph}</p>
              ))}
              {letter.name && (
                <footer className="border-t border-navy/10 pt-6">
                  <p className="font-display text-xl font-bold italic text-navy">{letter.name}</p>
                  {letter.role && <p className="text-sm">{letter.role}</p>}
                </footer>
              )}
            </article>
          </div>
        </section>
      )}

      {vm && <VisionMission section={vm} />}
      {values && <Values section={values} />}
      {others.map((section, i) => (
        <section key={i} className="bg-white py-16">
          <div className={`${wrap} max-w-4xl space-y-4`}>{section.heading && <h2 className={h2}>{section.heading}</h2>}<Paragraphs body={section.body} /></div>
        </section>
      ))}

      <div className="pt-20 sm:pt-24">
        <CtaBand heading={cta?.heading || "Partner with RR Express"} body={cta?.body} action={cta?.action || content.contactLabel}
          to={cta?.link || "/contact-us#contact-form"} phone={content.phone} />
      </div>
    </Shell>
  );
}

/* ---------- /about-us/certifications-compliance ---------- */

export function CertificationsPage({ path, page }: { path: EditorialPath; page: EditorialPage }) {
  const content = usePublicContent();
  const intro = findSection(page, (section) => section.kind === "intro");
  const certSection = findSection(page, (section) => section.kind === "certifications");
  const certs = certSection?.certs ?? [];
  const extras = findSection(page, (section) => section.kind === "highlights");
  const extraItems = extras && parseTitledLines(extras.body);
  const cta = findSection(page, (section) => section.kind === "cta");

  return (
    <Shell page={page} path={path}>
      <SubPageHero page={page} image="/images/rr-source-values.webp" imageAlt="Warehouse aisle with stocked pallet racking"
        facts={[[String(certs.length), "Certifications held"], ["4 × ISO", "Quality, medical, environment, safety"], ["SGD 1M", "Public liability cover"], ["DPTM", "Data protection trustmark"]]} />

      {intro && (
        <section className="bg-white py-20 sm:py-24">
          <div className={`${wrap} max-w-3xl space-y-5 text-center`}>
            {intro.body.split(/\n\s*\n/).map((p, i) => (
              <p key={i} className={i === 0 ? "font-display text-xl font-semibold leading-relaxed text-navy sm:text-2xl" : "text-lg leading-relaxed text-ink-variant"}>{p.trim()}</p>
            ))}
          </div>
        </section>
      )}

      {!!certs.length && (
        <section aria-labelledby="cert-list-heading" className="py-20 periwinkle-gradient sm:py-24">
          <div className={wrap}>
            <SectionHeader id="cert-list-heading" label="Independently audited" title={certSection!.heading || "Our certifications"} />
            <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {certs.map((cert) => {
                const Icon = certIcon(cert);
                return (
                  <li key={cert.name} className="flex flex-col rounded-3xl border border-navy/10 bg-white p-7">
                    <div className="flex items-start justify-between gap-4">
                      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-white"><Icon aria-hidden size={26} strokeWidth={1.75} /></span>
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Certified
                      </span>
                    </div>
                    <h3 className="mt-6 font-display text-xl font-extrabold text-navy">{cert.name}</h3>
                    <p className="mt-1 font-semibold text-ink-variant">{cert.standard}</p>
                    <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-navy/10 pt-5 text-sm">
                      {cert.certNo && <div><dt className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-express">Cert no.</dt><dd className="mt-1 font-semibold text-navy">{cert.certNo}</dd></div>}
                      {cert.valid && <div><dt className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-express">Valid</dt><dd className="mt-1 font-semibold text-navy">{cert.valid}</dd></div>}
                    </dl>
                    {(cert.detail || cert.meaning || cert.issuer || cert.scope) && (
                      <details className="group mt-5 flex-1">
                        <summary className="flex cursor-pointer list-none items-center gap-1.5 text-sm font-bold text-navy hover:text-express [&::-webkit-details-marker]:hidden">
                          View details <ChevronDown aria-hidden size={16} className="transition-transform group-open:rotate-180" />
                        </summary>
                        <div className="mt-4 space-y-3 text-sm leading-relaxed text-ink-variant">
                          {cert.detail && <p>{cert.detail}</p>}
                          {cert.meaning && <p><strong className="text-navy">What this means for you: </strong>{cert.meaning}</p>}
                          {cert.issuer && <p><strong className="text-navy">Issuing body: </strong>{cert.issuer}</p>}
                          {cert.scope && <p><strong className="text-navy">Scope: </strong>{cert.scope}</p>}
                        </div>
                      </details>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {extras && (
        <section aria-labelledby="extras-heading" className="bg-white py-20 sm:py-24">
          <div className={wrap}>
            <SectionHeader id="extras-heading" label="More assurance" title={extras.heading} />
            {extraItems ? (
              <ul className="mt-10 grid gap-5 lg:grid-cols-2">
                {extraItems.map(({ title, description }) => {
                  const [lead, ...rest] = description.split(" — ");
                  return (
                    <li key={title} className="flex gap-5 rounded-3xl border border-navy/10 bg-periwinkle-soft p-7">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-express/10 text-express">
                        {/insurance/i.test(title) ? <ShieldCheck aria-hidden size={22} /> : <HeartHandshake aria-hidden size={22} />}
                      </span>
                      <div>
                        <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
                        {rest.length && lead.length <= 24 ? <><p className="mt-1 font-display text-2xl font-extrabold text-navy">{lead}</p><p className="mt-2 text-sm leading-relaxed text-ink-variant">{rest.join(" — ")}</p></>
                          : <p className="mt-2 text-sm leading-relaxed text-ink-variant">{description}</p>}
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : <div className="mt-8"><Paragraphs body={extras.body} /></div>}
          </div>
        </section>
      )}

      <CtaBand heading={cta?.heading || "Partner with a certified logistics provider"} body={cta?.body} action={cta?.action || content.quoteLabel}
        to={cta?.link || "/contact-us#contact-form"} phone={content.phone} />
    </Shell>
  );
}
