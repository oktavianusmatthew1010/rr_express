import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/admin-api";
import seed from "@/lib/rr-express-content.json";
import { editorialKeys, editorialSections, type EditorialKey, type EditorialPath, type EditorialPage } from "@/lib/sitemap-v3";

export type ContentValue = string | ContentValue[] | { [key: string]: ContentValue };
export type ContentRecord = { [key: string]: ContentValue };

const sharedSections = {
  header: {
    logo: seed.logo, logoAlt: "RR Express home", servicesLabel: "Services", aboutLabel: "About Us",
    contactLabel: "Contact", trackingLabel: "Tracking", industriesLabel: "Industries", blogLabel: "Blog", loginLabel: "Customer Login",
    quoteLabel: "Request a Quote", trackingPortal: seed.trackingPortal, customerPortal: seed.customerPortal,
  },
  tracking: {
    heroImage: seed.heroImage, homeTitle: "Singapore Courier & Logistics", trackingTitle: seed.trackingTitle,
    heroLabel: "Courier & Logistics / Singapore", trackingField: "Tracking number",
    trackingPlaceholder: "Enter your tracking number(s)", trackingHelp: "Tracking results open in a new tab.",
    trackButton: "Track Here",
  },
  network: {
    networkLabel: "The RR Express network", benefitHeading: seed.benefitHeading,
    benefitIntro: seed.benefitIntro, benefits: seed.benefits,
  },
  homeAbout: { aboutPreviewLabel: "About RR Express", aboutButton: "About Us", aboutPreview: seed.aboutPreview },
  delivery: {
    deliveryHeading: "Delivery services that carry your brand", servicesButton: "Explore Services", features: seed.features,
  },
  partners: { partnersHeading: "Our network partners", partners: seed.partners },
  services: {
    servicesTitle: "Services", servicesEyebrow: "Courier & freight",
    servicesDescription: "Explore RR Express local courier, islandwide distribution, worldwide freight, customs clearance and cargo insurance services.",
    serviceGroups: seed.serviceGroups, consultButton: "Consult with Us",
  },
  about: {
    aboutTitle: "About Us", aboutEyebrow: "RR Express", aboutSections: seed.aboutSections, valuesImage: seed.valuesImage,
  },
  contact: {
    contactTitle: "Contact Us", contactEyebrow: "Get in touch", contactFormTitle: "Send us a message",
    contactHeading: seed.contactHeading, officeLabel: "Singapore office", phone: seed.phone,
    email: seed.email, address: seed.address, mapEmbed: seed.mapEmbed,
    nameField: "Full Name", phoneField: "Phone", emailField: "Email", subjectField: "Subject",
    messageField: "Message", submitButton: "Submit", sentMessage: "Message sent successfully.",
  },
  footer: {
    footerDescription: seed.footerDescription, social: seed.social,
    footerServices: "Services", footerCompany: "Company", footerContact: "Contact",
    footerHours: "Office hours",
    officeHours: ["Mon – Fri: 9am – 6pm", "Sat: 9am – 1pm", "Sun & Public Holidays: Closed"],
    localLink: "Local Services", worldwideLink: "Worldwide Services", trackLink: "Track a Parcel",
    footerAbout: "About Us", contactLink: "Contact", copyright: "RR Express. All rights reserved.",
    creditPrefix: "Powered by", creditName: "Usaha Kreatif", creditUrl: "https://usahakreatif.co.id",
  },
  policies: { policyLabel: "RR Express / Legal", originalPolicyLabel: "View the original policy", policies: seed.policies },
} satisfies Record<string, ContentRecord>;

export const sections: typeof sharedSections & Record<EditorialKey, EditorialPage> = {
  ...sharedSections, ...editorialSections,
};
export type Section = keyof typeof sections;
export const contentKey = ["public-content"] as const;

export function isLinkField(key: string) {
  return /(?:url|portal|image)$/i.test(key) || /^(images|partners|mapEmbed|logo|Facebook|Instagram|LinkedIn|X)$/.test(key);
}

function safeLink(value: string, key: string) {
  if (key === "mapEmbed") {
    try {
      const url = new URL(value);
      return url.origin === "https://www.google.com" && /^\/maps\/embed(?:\/|$)/.test(url.pathname);
    } catch {
      return false;
    }
  }
  if (/^\/(?![\/\\])/.test(value) && !/[\u0000-\u001f\\]/.test(value)) return true;
  try {
    return ["https:", "http:"].includes(new URL(value).protocol) && /^https?:\/\//i.test(value);
  } catch {
    return false;
  }
}

export function validContentString(value: string, key: string) {
  return !!value.trim() && (!isLinkField(key) || safeLink(value.trim(), key));
}

export function optionalEditorialField(key: string) {
  return ["body", "action", "intro", "keywords", "heading", "note", "link"].includes(key);
}

function merge(template: ContentValue, value: unknown, key: string, editorial = false): ContentValue {
  if (typeof template === "string") {
    if (editorial && key === "kind") return template;
    return typeof value === "string" &&
      (validContentString(value, key) || (editorial && optionalEditorialField(key) && !value.trim()))
      ? value.trim() : template;
  }
  if (Array.isArray(template)) {
    if (!Array.isArray(value)) return template;
    if (editorial) return template.map((item, index) => merge(item, value[index], key, editorial));
    return value.slice(0, 60).map((item, index) => merge(template[index] ?? template[0], item, key));
  }
  const record = value && typeof value === "object" ? value as Record<string, unknown> : {};
  return Object.fromEntries(Object.entries(template).map(([field, fallback]) => [field, merge(fallback, record[field], field, editorial)]));
}

export function useEditorialPage(path: EditorialPath): EditorialPage {
  const { data } = useContentQuery();
  return resolveSection(editorialKeys[path], data?.[editorialKeys[path]]);
}

export function resolveSection<K extends Section>(section: K, data: unknown): typeof sections[K] {
  return merge(sections[section] as ContentValue, data, section, section.startsWith("page-")) as typeof sections[K];
}

export function useContentQuery() {
  return useQuery({
    queryKey: contentKey,
    queryFn: () => apiRequest<Partial<Record<Section, unknown>>>("/public-content", { auth: false }),
    staleTime: 60_000,
  });
}

export function usePublicContent() {
  const { data } = useContentQuery();
  return {
    ...resolveSection("header", data?.header), ...resolveSection("tracking", data?.tracking),
    ...resolveSection("network", data?.network), ...resolveSection("homeAbout", data?.homeAbout),
    ...resolveSection("delivery", data?.delivery), ...resolveSection("partners", data?.partners),
    ...resolveSection("services", data?.services), ...resolveSection("about", data?.about),
    ...resolveSection("contact", data?.contact), ...resolveSection("footer", data?.footer),
    ...resolveSection("policies", data?.policies),
  };
}
