import { useEffect, useState, type FormEvent } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowUpRight, Plus, Save, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { apiRequest } from "@/lib/admin-api";
import {
  contentKey, isLinkField, optionalEditorialField, resolveSection, sections, useContentQuery, validContentString,
  type ContentRecord, type ContentValue, type Section,
} from "@/lib/public-content";
import { editorialGroups } from "@/lib/sitemap-v3";

const groups: Record<Section, [string, string]> = {
  header: ["Header", "/"], tracking: ["Parcel tracking form", "/tracking"],
  network: ["Home / Trust and benefits", "/"], homeAbout: ["Home / About preview", "/"],
  delivery: ["Home / Services button", "/"], partners: ["Home / Partner logos", "/"],
  services: ["Legacy service content", "/services"], about: ["Legacy about content", "/about-us"],
  contact: ["Contact form and office details", "/contact-us"], footer: ["Footer", "/"],
  policies: ["Legacy policy content", "/terms-conditions"],
  ...editorialGroups,
};
const visibleGroups = (Object.keys(groups) as Section[]).filter((key) =>
  !["network", "homeAbout", "services", "about", "policies"].includes(key));
const inactiveFields = ["homeTitle", "trackingTitle", "trackingPortal", "deliveryHeading", "features", "partnersHeading", "contactTitle", "contactEyebrow"];

const labels: Record<string, string> = {
  heroImage: "Hero image URL", logo: "Logo image URL", mapEmbed: "Google Maps embed URL",
  images: "Image URLs", image: "Image URL", partners: "Partner logo URLs", valuesImage: "About page image URL",
  body: "Body (HTML supported)", "terms-condition": "Terms and conditions",
  footerServices: "Services column heading", footerCompany: "Company column heading",
  footerContact: "Contact column heading", footerHours: "Office hours heading", officeHours: "Office hours (one line each)", contactHeading: "Home contact form title",
  trackingPortal: "Tracking link in header and footer",
  certs: "Certifications", standard: "Standard", certNo: "Certificate number",
  valid: "Validity", issuer: "Issuing body", scope: "Scope", detail: "Description",
  meaning: "What this means for you", note: "Sub-text (optional)", link: "Button link (optional)",
};

const labelFor = (name: string) =>
  labels[name] ?? name.replace(/([a-z])([A-Z])/g, "$1 $2").replace(/^./, (char) => char.toUpperCase());

const emptyItem = (template: ContentValue): ContentValue =>
  typeof template === "string" ? "" : Array.isArray(template) ? [] :
    Object.fromEntries(Object.entries(template).map(([key, value]) => [key, emptyItem(value)]));

function Fields({ name, value, template, change, editorial, label = labelFor(name) }: {
  name: string; value: ContentValue; template: ContentValue; change: (value: ContentValue) => void; label?: string; editorial: boolean;
}) {
  if (typeof value === "string") {
    const props = {
      value,
      required: !editorial || !optionalEditorialField(name),
      maxLength: 64_000,
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        change(event.target.value);
      },
      className: "w-full rounded-xl border border-hairline-variant bg-white px-3 py-2.5 font-normal text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy",
    };
    const multiline = name === "body" || /description|intro/i.test(name);
    return (
      <label className="grid min-w-0 gap-1.5 text-sm font-semibold text-navy">
        {editorial && name === "body" ? "Body (plain text)" : label}
        {multiline && !isLinkField(name)
          ? <textarea {...props} rows={name === "body" ? 9 : 3} />
          : <input {...props} type={name === "email" ? "email" : "text"} />}
      </label>
    );
  }

  if (Array.isArray(value) && Array.isArray(template)) {
    const fixed = name === "serviceGroups" || editorial;
    return (
      <fieldset className="min-w-0 space-y-3 rounded-2xl border border-navy/15 p-3 sm:p-4">
        <legend className="px-2 text-sm font-bold text-navy">{label}</legend>
        {value.map((item, index) => (
          <div key={index} className="flex items-start gap-2">
            <div className="min-w-0 flex-1">
              <Fields name={name} editorial={editorial} label={`Item ${index + 1}`} value={item} template={template[index] ?? template[0]}
                change={(next) => change(value.map((entry, i) => i === index ? next : entry))} />
            </div>
            {!fixed && <Button type="button" variant="ghost" size="icon" aria-label={`Remove ${label} item ${index + 1}`}
              onClick={() => change(value.filter((_, i) => i !== index))}><Trash2 size={16} /></Button>}
          </div>
        ))}
        {!fixed && value.length < 60 && (
          <Button type="button" variant="outline" size="sm" onClick={() => change([...value, emptyItem(template[0])])}>
            <Plus size={16} /> Add item
          </Button>
        )}
      </fieldset>
    );
  }

  if (typeof value === "object" && !Array.isArray(value) && typeof template === "object" && !Array.isArray(template)) {
    return (
      <fieldset className="grid min-w-0 gap-4 rounded-2xl border border-navy/15 p-3 sm:p-4">
        <legend className="px-2 text-sm font-bold text-navy">{label}</legend>
        {Object.entries(value).filter(([key]) => !editorial || key !== "kind").map(([key, child]) => (
          <Fields key={key} name={key} editorial={editorial} value={child} template={template[key]}
            change={(next) => change({ ...value, [key]: next })} />
        ))}
      </fieldset>
    );
  }
  return null;
}

function invalidField(value: ContentValue, name: string, editorial: boolean): string | undefined {
  if (typeof value === "string") return validContentString(value, name) ||
    (editorial && optionalEditorialField(name) && !value.trim()) ? undefined : labelFor(name);
  const children: [string, ContentValue][] = Array.isArray(value)
    ? value.map((item) => [name, item]) : Object.entries(value);
  for (const [key, child] of children) {
    const failure = invalidField(child, key, editorial);
    if (failure) return failure;
  }
}

export default function WebsiteContent() {
  const query = useContentQuery();
  const cache = useQueryClient();
  const [section, setSection] = useState<Section>("header");
  const [draft, setDraft] = useState<ContentRecord | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; error?: boolean }>();
  const value = draft ?? resolveSection(section, query.data?.[section]);
  const editorial = section.startsWith("page-");

  useEffect(() => {
    if (!draft) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [draft]);

  async function publish(event: FormEvent) {
    event.preventDefault();
    if (!draft || saving) return;
    const invalid = invalidField(draft, section, editorial);
    if (invalid) {
      setMessage({ text: `Check ${invalid}. Enter text or a valid HTTPS or site-relative link where required.`, error: true });
      return;
    }
    setSaving(true);
    setMessage(undefined);
    try {
      await cache.cancelQueries({ queryKey: contentKey });
      const published = await apiRequest<ContentRecord>(`/public-content/${section}`, {
        method: "PUT", body: { content: draft },
      });
      cache.setQueryData(contentKey, (current: Record<string, unknown> | undefined) => ({ ...current, [section]: published }));
      setDraft(null);
      setMessage({ text: "Published. This section is now live." });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Publishing failed.", error: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="rounded-3xl bg-navy px-6 py-7 text-white sm:px-8">
        <p className="label-caps text-xs text-express-fixed">RR Express / Publishing</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Website Content</h1>
        <p className="mt-2 text-sm text-white/80">Choose a section, edit its content, then publish it to the public site.</p>
      </header>
      <div className="grid gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label="Content sections" className="flex max-h-64 flex-wrap gap-1 self-start overflow-y-auto rounded-2xl border border-navy/10 bg-white p-2 md:sticky md:top-4 md:grid md:max-h-[calc(100dvh-3rem)]">
          {visibleGroups.map((key) => (
            <button key={key} type="button" aria-pressed={key === section} disabled={saving}
              className={`rounded-xl px-3 py-2.5 text-left text-sm font-semibold ${key === section ? "bg-navy text-white" : "text-navy hover:bg-periwinkle"}`}
              onClick={() => {
                if (key === section || (draft && !window.confirm("Discard unpublished edits to this section?"))) return;
                setSection(key);
                setDraft(null);
                setMessage(undefined);
              }}>{groups[key][0]}</button>
          ))}
        </nav>
        {query.isPending ? <p role="status">Loading website content...</p> : query.isError ? (
          <div role="alert" className="space-y-3"><p>Could not load published content.</p><Button onClick={() => query.refetch()}>Retry</Button></div>
        ) : (
          <form onSubmit={publish} className="min-w-0 rounded-3xl border border-navy/10 bg-white p-4 sm:p-6">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-navy/10 pb-4">
              <h2 className="font-display text-2xl font-bold text-navy">{groups[section][0]}</h2>
              <a href={groups[section][1]} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-navy underline">
                View live page <ArrowUpRight size={15} />
              </a>
            </div>
            <fieldset disabled={saving} className="grid min-w-0 gap-4">
              {Object.entries(value).filter(([key]) => !inactiveFields.includes(key)).map(([key, field]) => (
                <Fields key={`${section}-${key}`} name={key} editorial={editorial} value={field} template={(sections[section] as ContentRecord)[key]}
                  change={(next) => { setDraft({ ...value, [key]: next }); setMessage(undefined); }} />
              ))}
            </fieldset>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-navy/10 pt-4">
              <Button type="submit" disabled={!draft || saving}><Save size={16} />{saving ? "Publishing..." : "Publish section"}</Button>
              {draft && <Button type="button" variant="ghost" disabled={saving} onClick={() => { setDraft(null); setMessage(undefined); }}>Discard edits</Button>}
              {message && <p role={message.error ? "alert" : "status"} className={message.error ? "text-sm text-express" : "text-sm font-semibold text-navy"}>{message.text}</p>}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
