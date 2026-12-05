import { Link } from "react-router-dom";
import { useContentQuery, usePublicContent, resolveSection } from "@/lib/public-content";
import { editorialKeys } from "@/lib/sitemap-v3";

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
              {Object.entries(content.social).map(([label, href]) => (
                <a
                  key={label}
                  href={href}
                  className="inline-flex min-h-11 items-center rounded-full border border-white/20 px-3 text-xs font-semibold text-white hover:bg-white hover:text-navy transition-colors"
                >
                  {label}
                </a>
              ))}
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
                <span className="material-symbols-outlined text-express-fixed text-lg">mail</span>
                <a href={`mailto:${content.email}`} className="hover:text-white transition-colors">
                  {content.email}
                </a>
              </li>
              <li className="flex items-center gap-3 text-navy-dim/60">
                <span className="material-symbols-outlined text-express-fixed text-lg">call</span>
                <a href={`tel:${content.phone}`} className="hover:text-white transition-colors">{content.phone}</a>
              </li>
              <li className="flex items-start gap-3 text-navy-dim/60">
                <span className="material-symbols-outlined text-express-fixed text-lg mt-0.5">
                  location_on
                </span>
                <span>{content.address}</span>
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
