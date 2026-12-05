import { useState, type FormEvent, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, ExternalLink, Globe2, Headphones, MapPin, PackageCheck, Truck } from "lucide-react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { client } from "@/lib/api";
import DOMPurify from "dompurify";
import { sections, usePublicContent } from "@/lib/public-content";

const shell = "mx-auto w-full max-w-7xl px-5 sm:px-8";
const panel = "glass-panel rounded-[2rem]";
const action = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-navy px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-navy-container focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-navy";
const input = "w-full rounded-2xl border border-navy/15 bg-white/80 px-4 py-3 text-navy placeholder:text-navy/55 focus-visible:outline focus-visible:outline-2 focus-visible:outline-navy";
function SitePage({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  const content = usePublicContent();
  return (
    <div className="min-h-screen overflow-x-hidden bg-periwinkle text-ink periwinkle-gradient">
      <SEO title={title} description={description} ogImage={content.heroImage} />
      <Navbar />
      <main id="main-content">{children}</main>
      <Footer />
    </div>
  );
}

function PageTitle({ title, label }: { title: string; label: string }) {
  return (
    <div className={`${shell} pb-10 pt-32 sm:pb-14 sm:pt-40`}>
      <p className="label-caps mb-4 text-xs text-express">{label}</p>
      <h1 className="font-display text-4xl font-extrabold tracking-tight text-navy sm:text-6xl">{title}</h1>
    </div>
  );
}

/** Validates the tracking field and opens the tracking portal. Shared by every tracking form. */
export function submitTracking(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const form = event.currentTarget;
  const field = form.elements.namedItem("trackingNumber") as HTMLTextAreaElement | HTMLInputElement;
  const numbers = field.value.split(/[,\r\n]+/).map((number) => number.trim()).filter(Boolean);
  if (!numbers.length || numbers.length > 25) {
    field.setCustomValidity(numbers.length ? "Enter no more than 25 tracking numbers." : "Enter at least one tracking number.");
    field.reportValidity();
    return;
  }
  const url = numbers.length === 1
    ? new URL("https://tracking.frontierforce.com/tracking.aspx")
    : new URL("https://rrexpress.com.sg/tracking.aspx");
  url.searchParams.set("cn", numbers.join(","));
  if (numbers.length === 1) url.searchParams.set("stid", "rr");
  window.open(url, "_blank", "noopener,noreferrer");
}

export function TrackingForm({ label }: { label?: string }) {
  const content = usePublicContent();
  const track = submitTracking;

  return (
    <form onSubmit={track} className={`${panel} max-w-xl space-y-3 p-5 sm:p-6`} aria-label={label ?? content.trackingTitle}>
      <label htmlFor="trackingNumber" className="label-caps block text-xs text-navy">{content.trackingField}</label>
      <textarea
        id="trackingNumber"
        name="trackingNumber"
        rows={2}
        required
        onInput={(event) => event.currentTarget.setCustomValidity("")}
        placeholder={content.trackingPlaceholder}
        aria-describedby="tracking-help"
        className={`${input} block resize-y`}
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p id="tracking-help" className="text-xs text-navy/75">{content.trackingHelp}</p>
        <button type="submit" className={action}>{content.trackButton} <ArrowRight aria-hidden size={16} /></button>
      </div>
    </form>
  );
}

function ContactForm({ title }: { title: string }) {
  const content = usePublicContent();
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const { search } = useLocation();
  const subject = new URLSearchParams(search).get("subject") ?? "";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const value = (key: string) => String(fields.get(key) || "").trim();
    setStatus("sending");
    try {
      await client.entities.contact_messages.create({
        data: {
          name: value("name"),
          phone: value("phone"),
          email: value("email"),
          subject: value("subject"),
          message: value("message"),
          service_interest: "",
          is_read: false,
          created_at: new Date().toISOString(),
        },
      });
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
  }

  return (
    <section className={`${panel} p-6 sm:p-9`}>
      <h2 className="mb-6 font-display text-3xl font-extrabold text-navy">{title}</h2>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        {([
          ["name", content.nameField, "text", "name"],
          ["phone", content.phoneField, "tel", "tel"],
          ["email", content.emailField, "email", "email"],
          ["subject", content.subjectField, "text", undefined],
        ] as const).map(([name, label, type, autocomplete]) => (
          <label key={name} className="grid gap-2 text-sm font-semibold text-navy">
            {label}
            <input name={name} type={type} autoComplete={autocomplete} required className={input}
              defaultValue={name === "subject" ? subject : undefined} />
          </label>
        ))}
        <label className="grid gap-2 text-sm font-semibold text-navy sm:col-span-2">
          {content.messageField}
          <textarea name="message" rows={5} required className={input} />
        </label>
        <div className="space-y-3 sm:col-span-2">
          <button type="submit" disabled={status === "sending"} className={`${action} disabled:opacity-60`}>
            {status === "sending" ? "Sending..." : content.submitButton} <ArrowRight aria-hidden size={16} />
          </button>
          {status === "sent" && <p role="status" className="text-sm font-semibold text-navy">{content.sentMessage}</p>}
          {status === "error" && (
            <p role="alert" className="text-sm font-semibold text-express">
              Your message could not be sent. Please try again or email <a className="underline" href={`mailto:${content.email}`}>{content.email}</a>.
            </p>
          )}
        </div>
      </form>
    </section>
  );
}

export function ContactSection({ title }: { title: string }) {
  const content = usePublicContent();
  const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(content.address)}`;
  return (
    <div id="contact-form" className={`${shell} grid scroll-mt-32 gap-6 lg:grid-cols-[1.2fr_1fr]`}>
      <ContactForm title={title} />
      <section className={`${panel} overflow-hidden`}>
        <div className="space-y-4 p-6 sm:p-8">
          <p className="label-caps text-xs text-express">{content.officeLabel}</p>
          <address className="space-y-2 break-words text-sm font-semibold not-italic text-navy">
            <a className="block hover:underline" href={`tel:${content.phone}`}>{content.phone}</a>
            <a className="block hover:underline" href={`mailto:${content.email}`}>{content.email}</a>
            <a className="flex items-start gap-2 hover:underline" href={mapLink}><MapPin aria-hidden size={16} className="shrink-0" />{content.address}</a>
          </address>
        </div>
        <iframe title="Map of the RR Express office" src={content.mapEmbed} loading="lazy" referrerPolicy="strict-origin-when-cross-origin" className="block h-64 w-full border-0" />
      </section>
    </div>
  );
}

const benefitIcons = [Truck, Globe2, Headphones];

export function CourierHome() {
  const content = usePublicContent();
  const trust = content.benefitHeading.match(/^(.*?)(\d[\d,.]*)(.*)$/s);

  return (
    <SitePage title={content.homeTitle} description={content.footerDescription}>
      <section className="relative isolate overflow-hidden pb-16 pt-32 md:pb-24 md:pt-40">
        <img
          src={content.heroImage}
          alt=""
          fetchPriority="high"
          className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover object-center opacity-25 md:w-3/5 md:rounded-bl-[8rem] md:opacity-80"
        />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-periwinkle via-periwinkle/85 to-transparent" />
        <div className={`${shell} space-y-7`}>
          <p className="label-caps inline-flex items-center gap-2 rounded-full bg-white/75 px-4 py-2 text-xs text-express">
            <span className="h-2 w-2 rounded-full bg-express" /> {content.heroLabel}
          </p>
          <h1 className="max-w-xl font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-6xl lg:text-7xl">{content.trackingTitle}</h1>
          <TrackingForm />
        </div>
      </section>
      <section className={`${shell} py-12 sm:py-16`}>
        <div className="max-w-3xl space-y-4">
          <p className="label-caps text-xs text-express">{content.networkLabel}</p>
          <h2 className="font-display text-3xl font-extrabold text-navy sm:text-5xl">{trust ? <>{trust[1]}<span className="text-express">{trust[2]}</span>{trust[3]}</> : content.benefitHeading}</h2>
          <p className="leading-relaxed text-ink-variant">{content.benefitIntro}</p>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {content.benefits.map((item, index) => {
            const Icon = benefitIcons[index % benefitIcons.length];
            return <article key={item.title} className={`${panel} p-6`}>
              <Icon aria-hidden className="mb-4 text-express" size={28} />
              <h3 className="mb-2 font-display text-xl font-extrabold text-navy">{item.title}</h3>
              <p className="text-sm leading-relaxed text-ink-variant">{item.description}</p>
            </article>;
          })}
        </div>
      </section>
      <section className={`${shell} grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-14`}>
        <div className="grid grid-cols-2 gap-3">
          {content.aboutPreview.images.map((src, index) => (
            <img key={src} src={src} alt="" loading="lazy" className={`w-full rounded-3xl object-cover ${index === 0 ? "col-span-2 h-52 sm:h-64" : "h-32 sm:h-44"}`} />
          ))}
        </div>
        <div className="space-y-5">
          <p className="label-caps text-xs text-express">{content.aboutPreviewLabel}</p>
          <h2 className="font-display text-3xl font-extrabold text-navy sm:text-5xl">{content.aboutPreview.title}</h2>
          <p className="leading-relaxed text-ink-variant">{content.aboutPreview.description}</p>
          <ul className="space-y-3">
            {content.aboutPreview.values.map((value) => <li key={value} className="flex gap-3 text-sm font-semibold text-navy"><PackageCheck size={19} aria-hidden className="shrink-0 text-express" />{value}</li>)}
          </ul>
          <Link to="/about" className={action}>{content.aboutButton} <ArrowRight aria-hidden size={16} /></Link>
        </div>
      </section>
      <section className={`${shell} py-12`}>
        <h2 className="mb-7 font-display text-3xl font-extrabold text-navy sm:text-4xl">{content.deliveryHeading}</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {content.features.map((item) => <article className={`${panel} overflow-hidden`} key={item.title}>
            <img src={item.image} alt="" loading="lazy" className="h-44 w-full object-cover" />
            <div className="p-5"><h3 className="mb-2 font-display text-xl font-extrabold text-navy">{item.title}</h3><p className="text-sm leading-relaxed text-ink-variant">{item.description}</p></div>
          </article>)}
        </div>
        <Link to="/services" className={`${action} mt-6`}>{content.servicesButton} <ArrowRight aria-hidden size={16} /></Link>
      </section>
      <section className={`${shell} pb-16 pt-8`}>
        <h2 className="mb-5 font-display text-2xl font-extrabold text-navy">{content.partnersHeading}</h2>
        <ul className={`${panel} grid grid-cols-3 gap-4 p-5 sm:grid-cols-5 lg:grid-cols-7`}>
          {content.partners.map((src, index) => <li key={src} className="flex min-h-16 items-center justify-center rounded-xl bg-white/70 p-2"><img src={src} alt={`Partner logo ${index + 1}`} loading="lazy" className="h-10 w-full object-contain" /></li>)}
        </ul>
      </section>
      <ContactSection title={content.contactHeading} />
    </SitePage>
  );
}

export function CourierServices() {
  const content = usePublicContent();
  return (
    <SitePage title={content.servicesTitle} description={content.servicesDescription}>
      <PageTitle title={content.servicesTitle} label={content.servicesEyebrow} />
      <div className={`${shell} space-y-12`}>
        {content.serviceGroups.map((group, index) => (
          <section key={group.title} id={index === 0 ? "local-services" : "worldwide-services"} className="scroll-mt-28">
            <h2 className="mb-5 flex items-center gap-3 font-display text-3xl font-extrabold text-navy">
              {index === 0 ? <Truck aria-hidden className="text-express" /> : <Globe2 aria-hidden className="text-express" />}{group.title}
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {group.cards.map((card) => <article key={card.title} className={`${panel} p-6`}>
                <h3 className="mb-2 font-display text-xl font-extrabold text-navy">{card.title}</h3>
                <p className="text-sm leading-relaxed text-ink-variant">{card.description}</p>
              </article>)}
            </div>
          </section>
        ))}
        <Link to="/contact" className={action}>{content.consultButton} <ArrowRight aria-hidden size={16} /></Link>
      </div>
    </SitePage>
  );
}

function ImportedCopy({ html }: { html: string }) {
  return <div
    className="space-y-4 break-words text-sm leading-relaxed text-ink-variant sm:text-base [&_a]:font-semibold [&_a]:text-navy [&_a]:underline [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-xl [&_h2]:font-extrabold [&_h2]:text-navy [&_li]:ml-5 [&_li]:my-1 [&_ol:not([type])]:list-decimal [&_ol[type=a]]:list-[lower-alpha] [&_ol[type=A]]:list-[upper-alpha] [&_ol[type=i]]:list-[lower-roman] [&_ol[type=I]]:list-[upper-roman] [&_ul]:list-disc"
    dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html, {
      ALLOWED_TAGS: ["p", "br", "a", "h2", "h3", "h4", "ul", "ol", "li", "b", "strong", "em", "i", "u", "span", "div", "table", "tbody", "thead", "tr", "th", "td"],
      ALLOWED_ATTR: ["href", "type", "start", "colspan", "rowspan"],
    }) }}
  />;
}

export function CourierAbout() {
  const content = usePublicContent();
  return (
    <SitePage title={content.aboutTitle}>
      <PageTitle title={content.aboutTitle} label={content.aboutEyebrow} />
      <div className={`${shell} grid gap-6 lg:grid-cols-[1.4fr_1fr]`}>
        <div className="space-y-6">
          {content.aboutSections.map((section) => <section key={section.title} className={`${panel} p-6 sm:p-9`}>
            <h2 className="mb-4 font-display text-3xl font-extrabold text-navy">{section.title}</h2>
            <ImportedCopy html={section.body} />
          </section>)}
        </div>
        <img src={content.valuesImage} alt="" className="max-h-[34rem] w-full rounded-[2rem] object-cover" />
      </div>
    </SitePage>
  );
}

export function CourierContact() {
  const content = usePublicContent();
  return (
    <SitePage title={content.contactTitle} description={`Contact RR Express at ${content.phone} or ${content.email}.`}>
      <PageTitle title={content.contactTitle} label={content.contactEyebrow} />
      <ContactSection title={content.contactFormTitle} />
    </SitePage>
  );
}

export function CourierPolicy({ policy }: { policy: keyof typeof sections.policies.policies }) {
  const content = usePublicContent();
  const { title, body } = content.policies[policy];
  return (
    <SitePage title={title}>
      <PageTitle title={title} label={content.policyLabel} />
      <article className={`${panel} mx-5 max-w-4xl p-6 sm:mx-8 sm:p-10 xl:mx-auto`}>
        <ImportedCopy html={body} />
        <a href={`https://rrexpress.com.sg/${policy}.aspx`} className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-navy underline">
          {content.originalPolicyLabel} <ExternalLink size={14} aria-hidden />
        </a>
      </article>
    </SitePage>
  );
}
