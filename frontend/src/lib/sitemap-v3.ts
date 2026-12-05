import data from "./sitemap-v3.json";

export type EditorialPage = {
  name: string;
  title: string;
  description: string;
  keywords: string;
  heading: string;
  intro: string;
  sections: { heading: string; body: string; action: string; kind: string }[];
};

export const editorialPages: Record<string, EditorialPage> = data;
export type EditorialKey = `page-${string}`;
export type EditorialPath = keyof typeof data;
export const editorialPaths = Object.keys(data) as EditorialPath[];
export const editorialKeys = Object.fromEntries(editorialPaths.map((path) => [
  path, `page-${path.slice(1).replace(/\//g, "--") || "home"}`,
])) as Record<EditorialPath, EditorialKey>;
export const editorialGroups = Object.fromEntries(Object.entries(editorialKeys).map(([path, key]) => [
  key, [editorialPages[path].name, path] as [string, string],
])) as Record<EditorialKey, [string, string]>;
export const editorialSections = Object.fromEntries(Object.entries(editorialKeys).map(([path, key]) => [
  key, editorialPages[path],
])) as Record<EditorialKey, EditorialPage>;
export const canonicalOrigin = "https://www.rrexpress.com.sg";
export const childPages = (path: EditorialPath) =>
  editorialPaths.filter((key) => key.startsWith(`${path}/`) && !key.slice(path.length + 1).includes("/"));

export const legacyPaths = {
  "/services.aspx": "/services",
  "/about": "/about-us",
  "/about.aspx": "/about-us",
  "/contact": "/contact-us",
  "/contacts": "/contact-us",
  "/contacts.aspx": "/contact-us",
  "/terms-condition.aspx": "/terms-conditions",
  "/privacy-policy.aspx": "/privacy-policy",
  "/data-protection.aspx": "/data-protection",
} satisfies Record<string, EditorialPath>;
