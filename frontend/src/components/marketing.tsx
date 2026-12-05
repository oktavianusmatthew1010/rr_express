import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronRight, PhoneCall } from "lucide-react";

export const wrap = "mx-auto w-full max-w-7xl px-5 sm:px-8";
export const eyebrow = "font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-express";
export const h2 = "font-display text-3xl font-extrabold leading-[1.1] tracking-tight text-navy sm:text-4xl";
export const primaryBtn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-express px-6 py-3 text-sm font-bold text-white shadow-lg shadow-express/20 transition hover:bg-express-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-express";
export const ghostBtn = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-navy/15 bg-white px-6 py-3 text-sm font-bold text-navy transition hover:border-navy/30 hover:bg-periwinkle-soft focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy";

/** Parses "Title: description" lines (optionally bulleted with * or •). Returns null if any line doesn't fit. */
export function parseTitledLines(body: string) {
  const lines = body.split("\n").map((line) => line.trim()).filter(Boolean);
  if (!lines.length) return null;
  const items = lines.map((line) => /^(?:[*•]\s+)?([^:]{2,80}):\s+(.+)$/.exec(line));
  if (items.some((match) => !match)) return null;
  return items.map((match) => ({ title: match![1].trim(), description: match![2].trim() }));
}

export function Paragraphs({ body }: { body: string }) {
  return (
    <div className="space-y-3 text-base leading-relaxed text-ink-variant">
      {body.split("\n").map((line) => line.trim()).filter(Boolean).map((line, i) => <p key={i}>{line.replace(/^[*•]\s+/, "")}</p>)}
    </div>
  );
}

export function SectionHeader({ id, label, title, intro, center }: { id?: string; label: string; title: string; intro?: string; center?: boolean }) {
  return (
    <div className={`max-w-2xl space-y-4 ${center ? "mx-auto text-center" : ""}`}>
      <p className={eyebrow}>{label}</p>
      <h2 id={id} className={h2}>{title}</h2>
      {intro && <p className="text-lg leading-relaxed text-ink-variant">{intro}</p>}
    </div>
  );
}

export function PageHero({ name, heading, tagline, intro, image, imageAlt, cardLabel, cardText, actions, facts, breadcrumbs = [] }: {
  breadcrumbs?: [string, string][]; name: string; heading: string; tagline?: string; intro?: string; image: string; imageAlt: string;
  cardLabel?: string; cardText?: string; actions: ReactNode; facts?: [string, string][];
}) {
  return (
    <section className="relative isolate overflow-hidden pb-16 pt-32 periwinkle-gradient sm:pb-20 sm:pt-40">
      <div aria-hidden className="absolute -right-40 -top-40 -z-10 h-[32rem] w-[32rem] rounded-full bg-navy-fixed/60 blur-3xl" />
      <div className={`${wrap} grid items-center gap-12 lg:grid-cols-12`}>
        <div className="space-y-7 lg:col-span-7">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm font-semibold text-navy/60">
            <Link to="/" className="hover:text-express">Home</Link>
            {breadcrumbs.map(([to, label]) => <span key={to} className="contents"><ChevronRight aria-hidden size={14} /><Link to={to} className="hover:text-express">{label}</Link></span>)}
            <ChevronRight aria-hidden size={14} />
            <span aria-current="page" className="text-navy">{name}</span>
          </nav>
          {tagline && <p className="inline-flex items-center gap-2 rounded-full border border-express/15 bg-white px-4 py-1.5 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-express">
            <span className="h-1.5 w-1.5 rounded-full bg-express" /> {tagline}
          </p>}
          <h1 className="max-w-2xl font-display text-4xl font-extrabold leading-[1.04] tracking-tight text-navy sm:text-6xl">{heading}</h1>
          {intro && <p className="max-w-xl text-lg leading-relaxed text-navy/75">{intro}</p>}
          <div className="flex flex-wrap gap-3">{actions}</div>
        </div>
        <div className="relative lg:col-span-5">
          <div className="relative overflow-hidden rounded-[2rem] shadow-2xl shadow-navy/20">
            <img src={image} alt={imageAlt} fetchPriority="high" className="aspect-[4/3] w-full object-cover lg:aspect-[4/5]" />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-navy/70 via-navy/10 to-transparent" />
            {cardText && <div className="absolute inset-x-5 bottom-5 rounded-2xl bg-white/95 p-5 backdrop-blur">
              {cardLabel && <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] text-express">{cardLabel}</p>}
              <p className="mt-1 font-display text-lg font-bold leading-snug text-navy">{cardText}</p>
            </div>}
          </div>
        </div>
      </div>
      {!!facts?.length && <div className={`${wrap} mt-14`}>
        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-navy/10 bg-navy/10 lg:grid-cols-4">
          {facts.map(([value, label]) => (
            <div key={label} className="bg-white/90 px-5 py-6 sm:px-7">
              <dt className="text-sm text-ink-variant">{label}</dt>
              <dd className="mt-1 font-display text-2xl font-extrabold tracking-tight text-navy sm:text-3xl">{value}</dd>
            </div>
          ))}
        </dl>
      </div>}
    </section>
  );
}

export function CtaBand({ heading, body, action, to, phone }: { heading: string; body?: string; action: string; to: string; phone: string }) {
  return (
    <section className="pb-20 sm:pb-24">
      <div className={wrap}>
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-12 sm:py-16">
          <div aria-hidden className="absolute -right-24 -top-24 -z-10 h-80 w-80 rounded-full bg-express/30 blur-3xl" />
          <div aria-hidden className="absolute -bottom-32 -left-16 -z-10 h-80 w-80 rounded-full bg-navy-soft/40 blur-3xl" />
          <div className="flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-2xl space-y-3">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-white/60">Talk to our team</p>
              <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{heading}</h2>
              {body && <p className="text-lg leading-relaxed text-white/80">{body}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              {/^https?:\/\//.test(to) ? (
                <a href={to} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-express px-6 py-3 text-sm font-bold text-white transition hover:bg-express-container">
                  {action}<ArrowRight aria-hidden size={17} />
                </a>
              ) : (
                <Link to={to} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-express px-6 py-3 text-sm font-bold text-white transition hover:bg-express-container">
                  {action}<ArrowRight aria-hidden size={17} />
                </Link>
              )}
              <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full border border-white/25 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                <PhoneCall aria-hidden size={17} /> Call us
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function LogoWall({ heading, body, logos, label = "Our clients & partners" }: { heading: string; body?: string; logos: string[]; label?: string }) {
  return (
    <section aria-labelledby="partners-heading" className="bg-white py-20 sm:py-24">
      <div className={wrap}>
        <SectionHeader id="partners-heading" center label={label} title={heading} intro={body || undefined} />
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
