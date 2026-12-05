import { Fragment } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import { ArrowRight, Award, BadgeCheck, ChevronRight, HardHat, Leaf, Lock, Package, Route, ShieldCheck, Truck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useContentQuery, useEditorialPage, usePublicContent, resolveSection } from "@/lib/public-content";
import { canonicalOrigin, childPages, editorialKeys, type Certification, type EditorialPage, type EditorialPath } from "@/lib/sitemap-v3";
import { ContactSection, TrackingForm } from "./CourierSite";
import { ServicesOverview } from "./ServicesOverview";
import { IndustriesOverview } from "./IndustriesOverview";
import { DetailPage } from "./DetailPage";
import { AboutOverview, CertificationsPage, OurStoryPage } from "./AboutPages";
import { HomePage } from "./HomePage";

const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const card = "glass-panel rounded-[2rem]";
const button = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-bold text-white hover:bg-navy-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy";
const secondary = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-navy/20 bg-white/60 px-6 py-3 text-sm font-bold text-navy hover:bg-white";
const sectionHeading = "font-display text-3xl font-extrabold leading-tight tracking-tight text-navy sm:text-4xl";
const groupPaths = ["/services", "/industries", "/about-us"] as const;

export function LegacyRedirect({ to }: { to: EditorialPath }) {
  const { search, hash } = useLocation();
  return <Navigate replace to={{ pathname: to, search, hash }} />;
}

function Copy({ body }: { body: string }) {
  const blocks = body.split(/\n\s*\n/).map((block) => block.trim()).filter(Boolean);
  return (
    <div className="space-y-4 text-base leading-relaxed text-ink-variant">
      {blocks.map((block, index) => {
        const groups = block.split("\n").reduce<{ list: boolean; lines: string[] }[]>((items, line) => {
          const bullet = /^\s*[*•]\s+/.test(line);
          const text = line.replace(/^\s*[*•]\s+/, "").trim();
          const last = items.at(-1);
          if (bullet && last?.list) last.lines.push(text);
          else if (!bullet && /^\*\s/.test(block) && last?.list) last.lines[last.lines.length - 1] += `: ${text}`;
          else items.push({ list: bullet, lines: [text] });
          return items;
        }, []);
        return <div className="space-y-2" key={index}>{groups.map(({ list, lines }, group) =>
          list ? <ul key={group} className="list-disc space-y-2 pl-5 marker:text-express">{lines.map((line, i) => <li key={i}>{line}</li>)}</ul>
            : <p key={group}>{lines[0]}</p>)}</div>;
      })}
    </div>
  );
}

function Faq({ body }: { body: string }) {
  const items: { question: string; answer: string[] }[] = [];
  for (const line of body.split("\n").map((value) => value.trim()).filter(Boolean)) {
    if (line.endsWith("?")) items.push({ question: line, answer: [] });
    else items.at(-1)?.answer.push(line);
  }
  if (!items.length || items.some(({ answer }) => !answer.length)) return <Copy body={body} />;
  return (
    <div className="divide-y divide-navy/10">
      {items.map(({ question, answer }, index) => (
        <details key={index} className="group py-3">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy [&::-webkit-details-marker]:hidden">
            {question}<ChevronRight aria-hidden className="shrink-0 text-express transition-transform group-open:rotate-90" size={19} />
          </summary>
          <p className="mt-3 leading-relaxed text-ink-variant">{answer.join(" ")}</p>
        </details>
      ))}
    </div>
  );
}

function Browse({ paths, heading }: { paths: readonly EditorialPath[]; heading: string }) {
  const { data } = useContentQuery();
  return (
    <section className={`${wrap} py-9 sm:py-12`}>
      <h2 className={`${sectionHeading} mb-6`}>{heading}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {paths.map((path, index) => {
          const key = editorialKeys[path];
          const page = resolveSection(key, data?.[key]);
          const Icon = [Package, Truck, Route][index % 3];
          return (
            <Link key={path} to={path} className={`${card} group flex flex-col gap-4 p-6 transition-colors hover:bg-white sm:p-7`}>
              <Icon size={24} aria-hidden className="text-express" />
              <h3 className="font-display text-xl font-extrabold text-navy">{page.name}</h3>
              <p className="flex-1 text-sm leading-relaxed text-ink-variant">{page.description}</p>
              <span className="inline-flex items-center gap-2 text-sm font-bold text-navy group-hover:text-express">
                Explore <span className="sr-only">{page.name}</span> <ArrowRight aria-hidden size={17} />
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function HighlightCards({ body }: { body: string }) {
  const entries = body.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!entries.length || entries.some((line) => !/^\*\s+[^:]+:\s+\S/.test(line))) return <Copy body={body} />;
  return (
    <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((line, index) => {
        const [, heading, description] = /^\*\s+([^:]+):\s+(.+)$/.exec(line)!;
        return <li key={index} className="rounded-2xl border border-navy/10 bg-white/70 p-5">
          <p className="label-caps mb-3 text-xs text-express">{String(index + 1).padStart(2, "0")}</p>
          <h3 className="mb-2 font-display text-lg font-extrabold text-navy">{heading}</h3>
          <p className="text-sm leading-relaxed text-ink-variant">{description}</p>
        </li>;
      })}
    </ul>
  );
}

function Testimonials({ body }: { body: string }) {
  const lines = body.split("\n").map((line) => line.trim()).filter(Boolean);
  if (lines.length % 2 !== 0) return <Copy body={body} />;
  return <div className="grid gap-3 sm:grid-cols-2">{lines.map((name, index) =>
    index % 2 === 0 && <figure key={index} className="rounded-2xl border border-navy/10 bg-white/70 p-5">
      <blockquote className="text-sm leading-relaxed text-ink-variant">{lines[index + 1]}</blockquote>
      <figcaption className="mt-3 font-bold text-navy">{name}</figcaption>
    </figure>
  )}</div>;
}

const certIcons = [Award, ShieldCheck, Leaf, HardHat, BadgeCheck, Lock];

function Certifications({ certs }: { certs: Certification[] }) {
  return (
    <div className="space-y-6">
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {certs.map((cert, index) => {
          const Icon = certIcons[index % certIcons.length];
          return (
            <li key={index} className="flex flex-col gap-2 rounded-2xl border border-navy/10 bg-white/70 p-5">
              <Icon aria-hidden className="text-express" size={22} />
              <h3 className="font-display text-lg font-extrabold text-navy">{cert.name}</h3>
              <p className="text-sm font-semibold text-navy/80">{cert.standard}</p>
              {cert.certNo && <p className="label-caps text-xs text-express">Cert No. {cert.certNo}</p>}
              {cert.valid && <p className="text-xs text-ink-variant">Valid: {cert.valid}</p>}
            </li>
          );
        })}
      </ul>
      <div className="divide-y divide-navy/10">
        {certs.map((cert, index) => (
          <details key={index} className="group py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold text-navy [&::-webkit-details-marker]:hidden">
              <span>{cert.name} <span className="font-semibold text-ink-variant">— {cert.standard}</span></span>
              <ChevronRight aria-hidden className="shrink-0 text-express transition-transform group-open:rotate-90" size={19} />
            </summary>
            <div className="mt-3 space-y-3 text-sm leading-relaxed text-ink-variant">
              {cert.detail && <p>{cert.detail}</p>}
              {cert.meaning && <p><strong className="font-bold text-navy">What this means for you: </strong>{cert.meaning}</p>}
              <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
                {([["Certificate number", cert.certNo], ["Validity", cert.valid], ["Issuing body", cert.issuer], ["Scope", cert.scope]] as const)
                  .filter(([, entry]) => entry)
                  .map(([term, entry]) => (
                    <div key={term}>
                      <dt className="label-caps text-xs text-express">{term}</dt>
                      <dd>{entry}</dd>
                    </div>
                  ))}
              </dl>
            </div>
          </details>
        ))}
      </div>
    </div>
  );
}

function ContentSection({ section, path, index }: { section: EditorialPage["sections"][number]; path: EditorialPath; index: number }) {
  const content = usePublicContent();
  if (section.kind === "policy") {
    return <article className={`${card} mx-auto max-w-4xl p-6 sm:p-10`}><Copy body={section.body} /></article>;
  }
  if (section.kind === "intro") {
    return <section className="mx-auto max-w-3xl text-center"><Copy body={section.body} /></section>;
  }
  if (section.kind === "certifications" && section.certs?.length) {
    return (
      <section className={`${card} p-6 sm:p-9`}>
        {section.heading && <h2 className={`${sectionHeading} mb-5`}>{section.heading}</h2>}
        <Certifications certs={section.certs} />
      </section>
    );
  }
  if (section.kind === "partners") {
    return (
      <section className={path === "/" ? "pb-8" : `${card} p-6 sm:p-9`}>
        <h2 className={`${sectionHeading} mb-5`}>{section.heading}</h2>
        {section.body && <Copy body={section.body} />}
        {(path === "/" || path === "/industries") && (
          <ul aria-label="RR Express network partners" className="mt-5 grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-7">
            {content.partners.map((src, index) => (
              <li key={`${src}-${index}`} className="flex min-h-16 items-center justify-center rounded-2xl bg-white/80 p-3">
                <img src={src} alt="" loading="lazy" className="h-10 w-full object-contain" />
              </li>
            ))}
          </ul>
        )}
      </section>
    );
  }
  if (section.kind === "cta") {
    const to = section.link || (path === "/contact-us" ? "#contact-form" : "/contact-us#contact-form");
    return (
      <section className="flex flex-wrap items-center justify-between gap-6 rounded-[2rem] bg-navy p-6 text-white sm:p-10">
        <div className="max-w-2xl space-y-3">
          {section.heading && <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{section.heading}</h2>}
          {section.body && <p className="whitespace-pre-line leading-relaxed text-white/85">{section.body}</p>}
          {section.note && <p className="text-sm text-white/70">{section.note}</p>}
        </div>
        {path === "/" && section.action ? (
          <a href={content.customerPortal} className={`${secondary} bg-white`}>{section.action}<ArrowRight aria-hidden size={17} /></a>
        ) : (
          <Link to={to} className={`${secondary} bg-white`}>
            {section.action || content.contactLabel}<ArrowRight aria-hidden size={17} />
          </Link>
        )}
      </section>
    );
  }
  return (
    <section id={path === "/services" ? ["local-services", "worldwide-services"][index] : undefined}
      className={`${card} scroll-mt-32 p-6 sm:p-9`}>
      {section.heading && <h2 className={`${sectionHeading} mb-4`}>{section.heading}</h2>}
      {section.kind === "faq" ? <Faq body={section.body} /> :
        section.kind === "highlights" ? <HighlightCards body={section.body} /> :
        path === "/" && index === 3 ? <Testimonials body={section.body} /> :
        (path === "/" || path === "/industries") ? <HighlightCards body={section.body} /> :
        <Copy body={section.body} />}
      {section.action && <Link to="/contact-us" className={`${secondary} mt-5`}>{section.action}<ArrowRight aria-hidden size={17} /></Link>}
    </section>
  );
}

export function EditorialSite({ path }: { path: EditorialPath }) {
  const page = useEditorialPage(path);
  const content = usePublicContent();
  const { data } = useContentQuery();
  const group = groupPaths.find((parent) => path.startsWith(`${parent}/`));
  const parentKey = group && editorialKeys[group];
  const parentName = parentKey && resolveSection(parentKey, data?.[parentKey]).name;
  const children = childPages(path);
  const isHome = path === "/";
  const isTracking = path === "/tracking";
  const isContact = path === "/contact-us";
  const isPolicy = page.sections.some((section) => section.kind === "policy");
  const canonical = `${canonicalOrigin}${path}`;

  if (path === "/") return <HomePage path={path} page={page} />;
  if (path === "/services") return <ServicesOverview path={path} page={page} />;
  if (path === "/industries") return <IndustriesOverview path={path} page={page} />;
  if (path.startsWith("/services/")) return <DetailPage path={path} page={page} group="/services" />;
  if (path.startsWith("/industries/")) return <DetailPage path={path} page={page} group="/industries" />;
  if (path === "/about-us") return <AboutOverview path={path} page={page} />;
  if (path === "/about-us/our-story") return <OurStoryPage path={path} page={page} />;
  if (path === "/about-us/certifications-compliance") return <CertificationsPage path={path} page={page} />;

  return (
    <div className="min-h-screen overflow-x-hidden bg-periwinkle text-ink periwinkle-gradient">
      <SEO title={page.title} exactTitle description={page.description} keywords={page.keywords}
        canonical={canonical} ogUrl={canonical} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">
        <section className={`relative isolate overflow-hidden pt-32 sm:pt-40 ${isHome ? "pb-14 sm:pb-20" : "pb-10 sm:pb-14"}`}>
          {isHome && <>
            <img src={content.heroImage} alt="" fetchPriority="high" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover opacity-25 md:w-3/5 md:rounded-bl-[8rem] md:opacity-80" />
            <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-periwinkle via-periwinkle/80 to-transparent" />
          </>}
          <div className={`${wrap} space-y-6`}>
            {isHome ? <p className="label-caps inline-flex items-center gap-2 rounded-full bg-white/75 px-4 py-2 text-xs text-express">
              <span className="h-2 w-2 rounded-full bg-express" /> {content.heroLabel}
            </p> : <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm font-semibold text-navy/75">
              <Link to="/" className="hover:text-express">Home</Link>
              {group && <><ChevronRight aria-hidden size={15} /><Link to={group} className="hover:text-express">{parentName}</Link></>}
              <ChevronRight aria-hidden size={15} /><span aria-current="page" className="text-navy">{page.name}</span>
            </nav>}
            <h1 className={`font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-6xl ${isHome ? "max-w-2xl lg:text-7xl" : "max-w-4xl"}`}>{page.heading}</h1>
            {page.intro && <p className="max-w-2xl whitespace-pre-line text-lg leading-relaxed text-navy/85">{page.intro}</p>}
            {(isHome || isTracking) && <TrackingForm label={page.heading} />}
            {isHome && <Link to="/services" className={secondary}>{content.servicesButton}<ArrowRight aria-hidden size={17} /></Link>}
            {!isHome && !isTracking && !isContact && !isPolicy && !children.length &&
              <Link to="/contact-us" className={button}>{content.quoteLabel}<ArrowRight aria-hidden size={17} /></Link>}
          </div>
        </section>
        {isContact && <ContactSection title={content.contactFormTitle} />}
        {!!children.length && <Browse paths={children} heading={page.name} />}
        {!!page.sections.length && <div className={`${wrap} space-y-5 py-8 sm:space-y-6 sm:py-10`}>
          {page.sections.map((section, index) => (
            <Fragment key={index}>
              <ContentSection section={section} path={path} index={index} />
              {isHome && index === 2 && <div className="flex flex-wrap gap-3">
                <Link to="/services" className={secondary}>{content.servicesButton}<ArrowRight aria-hidden size={17} /></Link>
                <Link to="/industries" className={secondary}>Explore Industries<ArrowRight aria-hidden size={17} /></Link>
              </div>}
            </Fragment>
          ))}
        </div>}
        {isHome && <ContactSection title={content.contactHeading} />}
      </main>
      <Footer />
    </div>
  );
}
