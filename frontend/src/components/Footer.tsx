import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { useContentQuery, usePublicContent, resolveSection } from "@/lib/public-content";
import { editorialKeys } from "@/lib/sitemap-v3";

const socialIcons: Record<string, ReactNode> = {
  facebook: (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px] fill-current">
      <path d="M13.5 21v-7.5h2.53l.38-2.94H13.5V8.69c0-.85.24-1.43 1.46-1.43h1.56V4.63a20.9 20.9 0 0 0-2.27-.12c-2.25 0-3.79 1.37-3.79 3.9v2.15H7.92v2.94h2.54V21h3.04Z" />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px] fill-current">
      <path d="M6.94 8.5H3.56V20h3.38V8.5ZM5.25 3A1.97 1.97 0 1 0 5.25 7a1.97 1.97 0 0 0 0-3.94ZM20.44 13.4c0-3.1-1.65-4.55-3.86-4.55-1.78 0-2.58.98-3.02 1.67V8.5h-3.38c.05.95 0 11.5 0 11.5h3.38v-6.42c0-.34.02-.69.13-.93.27-.69.9-1.4 1.95-1.4 1.38 0 1.93 1.05 1.93 2.6V20h3.37v-6.6Z" />
    </svg>
  ),
  instagram: (
    <svg viewBox="0 0 24 24" aria-hidden className="h-[18px] w-[18px] fill-current">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.72 3.72 0 0 1-1.38-.9 3.72 3.72 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63a5.88 5.88 0 0 0-2.13 1.38A5.88 5.88 0 0 0 .63 4.14C.33 4.9.13 5.78.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.31.79.72 1.46 1.38 2.13a5.88 5.88 0 0 0 2.13 1.38c.76.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.88 5.88 0 0 0 2.13-1.38 5.88 5.88 0 0 0 1.38-2.13c.3-.76.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.88 5.88 0 0 0-1.38-2.13A5.88 5.88 0 0 0 19.86.63C19.1.33 18.22.13 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.4-11.85a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88Z" />
    </svg>
  ),
  x: (
    <svg viewBox="0 0 24 24" aria-hidden className="h-4 w-4 fill-current">
      <path d="M17.75 3h3.07l-6.7 7.66L22 21h-6.17l-4.83-6.32L5.47 21H2.4l7.17-8.2L2 3h6.33l4.37 5.78L17.75 3Zm-1.08 16.17h1.7L7.4 4.73H5.58l11.1 14.44Z" />
    </svg>
  ),
};

const legalPaths = ["/terms-conditions", "/privacy-policy", "/data-protection"] as const;

const Footer = () => {
  const content = usePublicContent();
  const { data } = useContentQuery();
  return (
    <footer className="mt-section-gap relative overflow-hidden rounded-t-[3rem] md:rounded-t-[5rem]">
      <div className="absolute inset-0 bg-navy z-0" />
      <div className="absolute inset-0 bg-gradient-to-br from-navy via-navy to-navy-container z-0" />
      <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-navy-dim/10 blur-3xl z-0" />

      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 py-20 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16">
          {/* Brand */}
          <div className="space-y-6">
            <Link to="/" className="inline-flex items-center rounded-xl bg-white px-3 py-2">
              <img src={content.logo} alt={content.logoAlt} className="h-9 w-auto object-contain" />
            </Link>
            <p className="text-navy-dim/70 leading-relaxed text-sm">
              {content.footerDescription}
            </p>
            <div className="flex flex-wrap gap-3">
              {Object.entries(content.social).map(([label, href]) => {
                const icon = socialIcons[label.toLowerCase()];
                return (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`RR Express on ${label}`}
                    title={label}
                    className={`inline-flex h-11 items-center justify-center rounded-full border border-white/20 text-white transition-colors hover:border-white hover:bg-white hover:text-navy focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${icon ? "w-11" : "px-4 text-xs font-semibold"}`}
                  >
                    {icon ?? label}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Services */}
          <div className="lg:pl-8">
            <h4 className="label-caps text-express-fixed text-xs mb-6">{content.footerServices}</h4>
            <ul className="space-y-4 text-sm font-semibold">
              {[[content.servicesLabel, "/services"], [content.localLink, "/services/domestic-delivery"], [content.worldwideLink, "/services/international-delivery"], [content.industriesLabel, "/industries"]].map(([label, path]) => (
                <li key={path}>
                  <Link
                    to={path}
                    className="text-navy-dim/60 hover:text-white transition-colors"
                  >
                    {label}
                  </Link>
                </li>
              ))}
              <li><Link to="/tracking" className="text-navy-dim/60 hover:text-white">{content.trackLink}</Link></li>
              <li><a href={content.customerPortal} className="text-navy-dim/60 hover:text-white">{content.loginLabel}</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="label-caps text-express-fixed text-xs mb-6">{content.footerCompany}</h4>
            <ul className="space-y-4 text-sm font-semibold">
              <li>
                <Link to="/about-us" className="text-navy-dim/60 hover:text-white transition-colors">
                  {content.footerAbout}
                </Link>
              </li>
              <li>
                <Link to="/contact-us" className="text-navy-dim/60 hover:text-white transition-colors">
                  {content.contactLink}
                </Link>
              </li>
              <li><Link to="/blog" className="text-navy-dim/60 hover:text-white">{content.blogLabel}</Link></li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="label-caps text-express-fixed text-xs mb-6">{content.footerContact}</h4>
            <ul className="space-y-5 text-sm font-semibold">
              <li className="flex items-center gap-3 text-navy-dim/60">
                <Mail aria-hidden size={18} className="shrink-0 text-express-fixed" />
                <a href={`mailto:${content.email}`} className="hover:text-white transition-colors">
                  {content.email}
                </a>
              </li>
              <li className="flex items-center gap-3 text-navy-dim/60">
                <Phone aria-hidden size={18} className="shrink-0 text-express-fixed" />
                <a href={`tel:${content.phone}`} className="hover:text-white transition-colors">{content.phone}</a>
              </li>
              <li className="flex items-start gap-3 text-navy-dim/60">
<MapPin aria-hidden size={18} className="mt-0.5 shrink-0 text-express-fixed" />
                <span>{content.address}</span>
              </li>
              <li className="flex items-start gap-3 text-navy-dim/60">
                <Clock aria-hidden size={18} className="mt-0.5 shrink-0 text-express-fixed" />
                <div>
                  <p className="text-white/90">{content.footerHours}</p>
                  <ul className="mt-1.5 space-y-1 font-medium">
                    {content.officeHours.map((line) => <li key={line}>{line}</li>)}
                  </ul>
                </div>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-20 pt-8 border-t border-white/5 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-navy-dim/75 text-xs font-semibold">
            © {new Date().getFullYear()} {content.copyright}
            {" "}{content.creditPrefix} <a href={content.creditUrl} className="underline">{content.creditName}</a>.
          </p>
          <div className="flex flex-wrap gap-x-6 gap-y-3 text-xs font-semibold">
            {legalPaths.map((path) => {
              const key = editorialKeys[path];
              return <Link key={path} to={path} className="text-navy-dim/75 hover:text-white transition-colors">
                {resolveSection(key, data?.[key]).name}
              </Link>;
            })}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
