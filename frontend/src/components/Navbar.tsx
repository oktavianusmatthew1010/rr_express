import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { usePublicContent } from "@/lib/public-content";

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();
  const content = usePublicContent();
  const navLinks = [
    { name: content.servicesLabel, path: "/services" },
    { name: content.aboutLabel, path: "/about" },
    { name: content.contactLabel, path: "/contact" },
  ];

  const isActive = (path: string) =>
    location.pathname === path ||
    location.pathname === `${path}.aspx` ||
    location.pathname.startsWith(`${path}/`) ||
    (path === "/contact" && /^\/contacts(?:\.aspx)?$/.test(location.pathname));

  return (
    <header className="fixed top-4 md:top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-7xl">
      <div className={`glass-panel px-4 py-3 sm:px-6 md:px-8 ${isOpen ? "rounded-[2rem] lg:rounded-full" : "rounded-full"}`}>
        <div className="flex items-center justify-between gap-4">
          {/* Logo + desktop nav */}
          <div className="flex items-center gap-8 lg:gap-12">
            <Link to="/" onClick={() => setIsOpen(false)} className="flex shrink-0 items-center">
              <img src={content.logo} alt={content.logoAlt} className="h-8 w-auto object-contain sm:h-9" />
            </Link>

            <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-6 xl:gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  className={`font-bold text-sm transition-colors ${
                    isActive(link.path)
                      ? "text-express"
                      : "text-navy/70 hover:text-navy"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <a href={content.trackingPortal} className="text-sm font-bold text-navy/70 hover:text-navy">{content.trackingLabel}</a>
            </nav>
          </div>

          {/* Contact + CTA */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            <a
              href={`tel:${content.phone}`}
              className="hidden xl:flex items-center gap-2 whitespace-nowrap text-navy font-bold"
            >
              <span className="material-symbols-outlined text-express text-xl">call</span>
              <span className="text-sm">{content.phone}</span>
            </a>
            <a href={content.customerPortal} className="hidden whitespace-nowrap text-sm font-bold text-navy hover:underline lg:inline-flex">{content.loginLabel}</a>
            <Link
              to="/contact"
              className="hidden whitespace-nowrap bg-navy text-white px-5 py-3 rounded-full font-bold text-sm hover:bg-navy-container transition-all active:scale-95 shadow-xl shadow-navy/20 sm:inline-flex xl:px-8"
            >
              {content.quoteLabel}
            </Link>

            {/* Mobile toggle */}
            <button
              type="button"
              onClick={() => setIsOpen((open) => !open)}
              className="lg:hidden text-navy p-3 rounded-full hover:bg-white/50 transition-colors"
              aria-label={isOpen ? "Close menu" : "Open menu"}
              aria-expanded={isOpen}
              aria-controls="mobile-navigation"
            >
              {isOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
          <nav id="mobile-navigation" aria-label="Mobile navigation" hidden={!isOpen} className="lg:hidden mt-4 pt-4 border-t border-navy/10">
            <div className="flex flex-col gap-1">
              {navLinks.map((link) => (
                <Link
                  key={link.path}
                  to={link.path}
                  aria-current={isActive(link.path) ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`px-4 py-3 rounded-full text-sm font-bold transition-all ${
                    isActive(link.path)
                      ? "text-express bg-white/60"
                      : "text-navy/80 hover:text-navy hover:bg-white/50"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
              <a href={content.trackingPortal} className="rounded-full px-4 py-3 text-sm font-bold text-navy/80 hover:bg-white/50">{content.trackingLabel}</a>
              <a href={content.customerPortal} className="rounded-full px-4 py-3 text-sm font-bold text-navy/80 hover:bg-white/50">{content.loginLabel}</a>
              <Link
                to="/contact"
                onClick={() => setIsOpen(false)}
                className="mt-2 bg-navy text-white text-center px-7 py-3 rounded-full font-bold text-sm hover:bg-navy-container transition-all"
              >
                {content.quoteLabel}
              </Link>
            </div>
          </nav>
      </div>
    </header>
  );
};

export default Navbar;
