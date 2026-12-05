import { readFileSync, writeFileSync } from "node:fs";

const pages = JSON.parse(readFileSync(new URL("../src/lib/sitemap-v3.json", import.meta.url), "utf8"));
const robots = readFileSync(new URL("../public/robots.txt", import.meta.url), "utf8");
const sitemapUrl = robots.match(/^Sitemap:\s*(\S+)/m)?.[1];
const { origin } = new URL(sitemapUrl);
const escaped = (value) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const entries = Object.keys(pages).map((route) => `  <url><loc>${escaped(`${origin}${route}`)}</loc></url>`);
const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries,
  "</urlset>",
  "",
].join("\n");

writeFileSync(new URL("../dist/sitemap.xml", import.meta.url), sitemap);
console.log(`Generated sitemap.xml with ${entries.length} URLs`);
