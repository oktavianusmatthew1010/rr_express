import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useSiteSettings } from "@/hooks/use-site-settings";
import SEO from "@/components/SEO";

const services = [
  { icon: "location_on", title: "Domestic Courier Services", desc: "2-hour / 4-hour urgent, same-day and next-day delivery across the island." },
  { icon: "verified", title: "Special Delivery", desc: "Airport handling, restricted-zone and army camp runs, plus tailored logistics for events." },
  { icon: "public", title: "International Courier Services", desc: "Global import/export logistics with fast clearance, permits and door-to-door delivery." },
  { icon: "local_shipping", title: "Truck Services", desc: "SG ⇄ MY cross-border trucking, full truck load (FTL) and scheduled milk-run deliveries." },
];

const valueProps = [
  { icon: "history", title: "15+ Year Experience", desc: "Reliable logistics partner since 2008, ensuring your goods reach their destination safely and on time." },
  { icon: "apps", title: "One Stop Solution", desc: "Domestic & international shipping via air, sea & land with full logistics support under one roof." },
  { icon: "public", title: "Global Expertise", desc: "Ship to Singapore, Australia, the UK & SEA with ease through our extensive global partner network." },
  { icon: "monitoring", title: "24/7 Tracking", desc: "Real-time tracking & ePOD all-in-one platform, giving you complete visibility over your shipments." },
  { icon: "lock", title: "Secured", desc: "We handle every parcel with care using industry-leading safety protocols for your peace of mind." },
  { icon: "support_agent", title: "Full Support", desc: "A dedicated customer service team available around the clock for any inquiries." },
];

const stats = [
  { value: "15+", label: "Years Experience" },
  { value: "300K+", label: "Satisfied Clients" },
  { value: "190+", label: "Countries Served" },
  { value: "24/7", label: "Tracking & Support" },
];

const testimonials = [
  {
    name: "Saint-Olivia",
    role: "Overseas Shipper",
    text: "No damage. Fast delivery. Excellent customer service. Will definitely use them again for my monthly overseas shipments.",
  },
  {
    name: "Darrel",
    role: "Wholesale Exporter",
    text: "We regularly ship bulk to Australia and tried a few freight forwarders, but RR Express has been the most reliable and transparent.",
  },
  {
    name: "Static Fitment",
    role: "Regular Client",
    text: "Office staff let me know that the package would be delivered the next day and it arrived first thing in the morning. Thanks a lot!",
  },
];

const portfolioHighlights = [
  {
    title: "Same-Day F&B Delivery",
    desc: "Temperature-controlled same-day distribution for F&B chains across Singapore, with live tracking and ePOD.",
    tags: ["Domestic", "Same-Day", "ePOD"],
    icon: "local_shipping",
  },
  {
    title: "Global Freight Forwarding",
    desc: "Door-to-door import/export freight by air and sea with customs clearance across 190+ countries.",
    tags: ["Air & Sea", "Customs", "Global"],
    icon: "public",
  },
  {
    title: "Industrial Milk-Run",
    desc: "Scheduled daily milk-run trucking for factories and industrial zones across Singapore and Malaysia.",
    tags: ["FTL", "SG ⇄ MY", "Scheduled"],
    icon: "factory",
  },
];

const Index = () => {
  const { settings } = useSiteSettings();

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="Courier & Logistics Services in Singapore"
        description="RR Express is a trusted courier and logistics partner in Singapore offering domestic courier, special delivery, international shipping and truck services with 24/7 tracking and support."
        keywords="courier Singapore, logistics Singapore, domestic courier, special delivery, international courier Singapore, truck services, cross-border trucking SG MY, parcel delivery Singapore, freight forwarding Singapore, same-day delivery"
        ogUrl="https://rrexpress.com/"
        canonical="https://rrexpress.com/"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              name: "RR Express",
              url: "https://rrexpress.com",
              description: "RR Express is a trusted courier and logistics provider in Singapore delivering domestic, special and international courier services plus cross-border trucking with 24/7 tracking and support.",
              sameAs: [],
              contactPoint: {
                "@type": "ContactPoint",
                email: settings.company_email || "hello@rrexpress.com.sg",
                contactType: "customer service",
                areaServed: "SG",
                availableLanguage: ["English"],
              },
              areaServed: {
                "@type": "Country",
                name: "Singapore",
              },
            },
            {
              "@type": "WebSite",
              name: "RR Express",
              url: "https://rrexpress.com",
              potentialAction: {
                "@type": "SearchAction",
                target: "https://rrexpress.com/blog?q={search_term_string}",
                "query-input": "required name=search_term_string",
              },
            },
          ],
        }}
      />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />
      <div className="blob bottom-1/3 -right-24" aria-hidden />

      <Navbar />

      {/* Hero */}
      <section className="relative min-h-screen flex items-center pt-32 pb-20 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-5 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 space-y-10">
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full text-express font-bold text-[11px] uppercase tracking-[0.2em] animate-fade-up">
                <span className="w-2 h-2 bg-express rounded-full animate-ping" />
                Singapore's Trusted Courier Partner
              </div>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight text-navy animate-fade-up" style={{ animationDelay: "0.05s" }}>
                Book, track, and manage{" "}
                <span className="text-express italic">deliveries</span> with 24/7 support
              </h1>
              <p className="text-lg text-ink-variant leading-relaxed max-w-xl animate-fade-up" style={{ animationDelay: "0.1s" }}>
                Domestic courier, special delivery, international shipping, and truck services —
                all backed by real-time tracking and a dedicated support team that never sleeps.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 animate-fade-up" style={{ animationDelay: "0.15s" }}>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl shadow-navy/20"
              >
                Request a Quote
                <span className="material-symbols-outlined text-xl">arrow_forward</span>
              </Link>
              <Link
                to="/services"
                className="inline-flex items-center justify-center gap-2 glass-panel text-navy px-8 py-4 rounded-full font-bold hover:bg-white/70 transition-all active:scale-95"
              >
                Explore Services
              </Link>
            </div>

            <div className="flex items-center gap-6 pt-2 animate-fade-up" style={{ animationDelay: "0.2s" }}>
              <div className="flex -space-x-3">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    className="w-10 h-10 rounded-full bg-gradient-to-br from-navy to-navy-container border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-sm"
                  >
                    {String.fromCharCode(64 + i)}
                  </div>
                ))}
              </div>
              <div>
                <div className="flex items-center gap-1 text-express">
                  {[1, 2, 3, 4, 5].map((i) => (
                    <span key={i} className="material-symbols-outlined text-sm filled">star</span>
                  ))}
                </div>
                <p className="text-ink-variant text-sm font-medium">Trusted by 300K+ customers</p>
              </div>
            </div>
          </div>

          {/* Floating glass "tracking" visual (image-free, design-native) */}
          <div className="lg:col-span-5 relative hidden lg:block">
            <div className="glass-panel rounded-[2.5rem] p-6 shadow-2xl floating max-w-md ml-auto">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-navy text-white flex items-center justify-center">
                    <span className="material-symbols-outlined">local_shipping</span>
                  </div>
                  <div>
                    <p className="text-navy font-bold text-sm leading-tight">Track Shipment</p>
                    <p className="text-ink-variant text-[11px] font-mono uppercase tracking-label">enter your tracking no.</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-express">monitoring</span>
              </div>

              <div className="flex items-center gap-2 rounded-full bg-white/60 p-1.5 mb-6">
                <span className="material-symbols-outlined text-navy/40 ml-3 text-[20px]">search</span>
                <span className="flex-1 text-sm font-mono text-ink-variant/60">RRX-2024-8891</span>
                <span className="bg-express text-white text-[11px] font-bold uppercase tracking-label px-4 py-2 rounded-full">Track</span>
              </div>

              <div className="space-y-4">
                {[
                  { label: "Picked up", value: 100, tone: "bg-navy" },
                  { label: "In transit", value: 72, tone: "bg-express" },
                  { label: "Out for delivery", value: 30, tone: "bg-navy-dim" },
                ].map((row) => (
                  <div key={row.label}>
                    <div className="flex justify-between text-xs font-bold text-navy mb-2">
                      <span>{row.label}</span>
                      <span>{row.value}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/60 overflow-hidden">
                      <div className={`h-full ${row.tone} rounded-full`} style={{ width: `${row.value}%` }} />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-3 mt-6">
                {[
                  { icon: "location_on", label: "Live GPS" },
                  { icon: "receipt_long", label: "ePOD" },
                  { icon: "schedule", label: "24/7" },
                ].map((chip) => (
                  <div key={chip.label} className="rounded-2xl bg-white/50 py-3 flex flex-col items-center gap-1">
                    <span className="material-symbols-outlined text-navy text-[20px]">{chip.icon}</span>
                    <span className="text-[10px] font-bold uppercase tracking-label text-ink-variant">{chip.label}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="glass-panel rounded-3xl px-5 py-4 shadow-xl absolute -left-6 top-16 floating" style={{ animationDelay: "1s" }}>
              <p className="text-2xl font-display font-extrabold text-navy">300K+</p>
              <p className="text-[10px] font-mono uppercase tracking-label text-ink-variant">parcels delivered</p>
            </div>
            <div className="glass-panel rounded-3xl px-5 py-4 shadow-xl absolute -bottom-4 right-4 floating" style={{ animationDelay: "2s" }}>
              <div className="flex items-center gap-2 text-express">
                <span className="material-symbols-outlined text-lg">verified</span>
                <span className="text-xs font-bold text-navy">Insured &amp; secured</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Trust / Stats bar */}
      <section className="relative z-10 pb-8">
        <div className="max-w-7xl mx-auto px-5">
          <div className="glass-panel rounded-full px-8 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-3xl font-display font-extrabold text-navy">{stat.value}</div>
                <div className="text-[11px] font-mono uppercase tracking-label text-ink-variant mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Value props - pill bento */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Why ship with us</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Why leading brands ship with RR Express
            </h2>
            <div className="h-1.5 w-16 bg-express rounded-full mx-auto" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {valueProps.map((prop) => (
              <div
                key={prop.title}
                className="glass-panel p-8 rounded-[3rem] hover:-translate-y-2 transition-all duration-500 group"
              >
                <div className="w-16 h-16 bg-white/60 rounded-3xl flex items-center justify-center text-express mb-6 group-hover:scale-110 transition-transform shadow-sm">
                  <span className="material-symbols-outlined text-[36px]">{prop.icon}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-navy mb-3">{prop.title}</h3>
                <p className="text-ink-variant leading-relaxed text-sm">{prop.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Services - circular glass containers */}
      <section className="py-20 md:py-24 relative overflow-hidden" id="services">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Our services</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Comprehensive courier &amp; logistics services
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {services.map((service) => (
              <Link
                to="/services"
                key={service.title}
                className="glass-panel p-8 pill-card flex flex-col md:flex-row gap-8 items-center md:items-start group hover:bg-white/60 transition-all duration-500"
              >
                <div className="flex-shrink-0 w-28 h-28 rounded-full glass-panel flex items-center justify-center text-navy group-hover:bg-navy group-hover:text-white transition-all shadow-xl">
                  <span className="material-symbols-outlined text-[44px]">{service.icon}</span>
                </div>
                <div className="text-center md:text-left py-2">
                  <h3 className="font-display text-xl font-bold text-navy mb-3">{service.title}</h3>
                  <p className="text-ink-variant leading-relaxed text-sm mb-4">{service.desc}</p>
                  <span className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-navy group-hover:text-express transition-colors uppercase tracking-[0.2em]">
                    Learn more <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </span>
                </div>
              </Link>
            ))}
          </div>
          <div className="mt-16 text-center">
            <Link
              to="/services"
              className="inline-flex items-center gap-2 bg-navy text-white px-12 py-5 rounded-full font-bold hover:bg-express transition-all hover:scale-105 active:scale-95 text-base shadow-2xl"
            >
              Explore All Services
              <span className="material-symbols-outlined">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Portfolio highlights */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Featured logistics</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Logistics solutions, real results
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {portfolioHighlights.map((project) => (
              <Link
                to="/portfolio"
                key={project.title}
                className="glass-panel rounded-[3rem] p-8 flex flex-col hover:-translate-y-2 transition-all duration-500 group overflow-hidden"
              >
                <div className="relative rounded-[2.25rem] overflow-hidden h-44 mb-6 bg-gradient-to-br from-navy to-navy-container flex items-center justify-center">
                  <div className="absolute inset-0 periwinkle-gradient opacity-10" />
                  <span className="material-symbols-outlined text-[64px] text-white/90 group-hover:scale-110 transition-transform duration-500">
                    {project.icon}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-navy mb-2">{project.title}</h3>
                <p className="text-ink-variant text-sm leading-relaxed mb-5 flex-1">{project.desc}</p>
                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
          <div className="text-center mt-16">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 glass-panel text-navy px-10 py-4 rounded-full font-bold hover:bg-white/70 transition-all"
            >
              View Full Portfolio
              <span className="material-symbols-outlined text-xl">arrow_forward</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 md:py-24 relative">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center mb-16 space-y-4">
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              What our clients say
            </h2>
            <div className="flex justify-center gap-1 text-express">
              {[1, 2, 3, 4, 5].map((i) => (
                <span key={i} className="material-symbols-outlined text-sm filled">star</span>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t) => (
              <div
                key={t.name}
                className="glass-panel p-10 rounded-[3.5rem] relative group hover:bg-white/60 transition-all duration-500"
              >
                <span className="material-symbols-outlined text-[72px] absolute -top-6 left-4 text-navy/5 select-none">
                  format_quote
                </span>
                <p className="text-ink-variant leading-relaxed italic relative z-10 mb-8">"{t.text}"</p>
                <div className="flex items-center justify-between border-t border-navy/5 pt-6">
                  <div>
                    <div className="font-bold text-navy text-sm">{t.name}</div>
                    <div className="text-ink-variant text-xs">{t.role}</div>
                  </div>
                  <div className="flex gap-0.5 text-express scale-75">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <span key={i} className="material-symbols-outlined filled">star</span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="glass-panel rounded-[4rem] p-12 lg:p-20 text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-express/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-navy/10 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Let's move your cargo</p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
                Ready to ship with RR Express?
              </h2>
              <p className="text-ink-variant text-lg leading-relaxed">
                From a single parcel to full truck loads, our team is ready to move your goods
                across the island and around the world. Get a free quote today.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
                >
                  Request a Quote
                  <span className="material-symbols-outlined text-xl">arrow_forward</span>
                </Link>
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 bg-white/60 text-navy px-8 py-4 rounded-full font-bold hover:bg-white/80 transition-all"
                >
                  Explore Services
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
