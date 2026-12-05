import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useServices } from "@/hooks/use-services";

const AI_IMG = "/images/c7995735-57b3-4d7f-89ba-2be44e9383d2.png";
const ERP_IMG = "/images/f963b94f-e5d9-49ec-a676-a6be9486b489.png";

const iconMap: Record<string, string> = {
  Brain: "neurology",
  Cog: "settings_applications",
  ScanLine: "document_scanner",
  FileText: "description",
  Users: "group",
  Settings: "settings_applications",
  Puzzle: "extension",
  Headphones: "support_agent",
  Cpu: "memory",
  Code: "code",
  BarChart3: "insights",
};

const toSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const ServiceCard = ({
  service,
}: {
  service: {
    icon: string;
    title: string;
    desc: string;
    features: string[];
    image?: string;
  };
}) => (
  <div className="group glass-panel p-6 rounded-[2.5rem] hover:-translate-y-2 transition-all duration-500 flex flex-col">
    {service.image ? (
      <img
        src={service.image}
        alt={service.title}
        className="mb-5 h-44 w-full rounded-[1.75rem] border border-white/60 object-cover"
        loading="lazy"
      />
    ) : null}
    <div className="w-14 h-14 rounded-2xl bg-white/60 flex items-center justify-center text-express mb-5 shadow-sm group-hover:scale-110 transition-transform">
      <span className="material-symbols-outlined text-[28px]">{service.icon}</span>
    </div>
    <h3 className="font-display text-xl font-bold text-navy mb-3">{service.title}</h3>
    <div
      className="prose prose-sm max-w-none text-ink-variant mb-5"
      dangerouslySetInnerHTML={{ __html: service.desc }}
    />
    <ul className="space-y-2 flex-1">
      {service.features.map((f) => (
        <li key={f} className="flex items-center gap-3 text-sm text-ink-variant">
          <span className="material-symbols-outlined text-express text-[18px]">check_circle</span>
          {f}
        </li>
      ))}
    </ul>
    <Link
      to={`/services/${toSlug(service.title)}`}
      className="mt-5 inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-navy group-hover:text-express transition-colors"
    >
      Learn More <span className="material-symbols-outlined text-sm">arrow_forward</span>
    </Link>
  </div>
);

const Services = () => {
  const { data: services, loading } = useServices();

  if (loading) {
    return (
      <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
        <Navbar />
        <div className="pt-32 pb-16">
          <div className="max-w-7xl mx-auto px-5 text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-12 w-96 max-w-full bg-navy/10 rounded-full mx-auto" />
              <div className="h-6 w-64 max-w-full bg-navy/10 rounded-full mx-auto" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Group services by type (AI vs ERP based on title/content)
  const aiServices = services.filter(service =>
    service.title.toLowerCase().includes('ai') ||
    service.title.toLowerCase().includes('machine learning') ||
    service.title.toLowerCase().includes('ocr') ||
    service.title.toLowerCase().includes('automation') ||
    service.title.toLowerCase().includes('report')
  );

  const erpServices = services.filter(service =>
    service.title.toLowerCase().includes('odoo') ||
    service.title.toLowerCase().includes('erp')
  );

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="Courier & Logistics Services Singapore"
        description="RR Express offers domestic courier, special delivery, international courier shipping, and truck services in Singapore, with 24/7 tracking, ePOD, and cross-border SG ⇄ MY logistics."
        keywords="courier services Singapore, logistics services Singapore, domestic courier, special delivery Singapore, international courier Singapore, truck services, cross-border trucking SG MY, freight forwarding Singapore, same-day delivery Singapore, milk-run logistics"
        ogUrl="https://rrexpress.com/services"
        canonical="https://rrexpress.com/services"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Services", item: "https://rrexpress.com/services" },
              ],
            },
            {
              "@type": "ItemList",
              name: "RR Express Services",
              description: "Courier & Logistics Services",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Domestic Courier Services", url: "https://rrexpress.com/services#domestic-services" },
                { "@type": "ListItem", position: 2, name: "Special Delivery", url: "https://rrexpress.com/services#domestic-services" },
                { "@type": "ListItem", position: 3, name: "International Courier Services", url: "https://rrexpress.com/services#international-services" },
                { "@type": "ListItem", position: 4, name: "Truck Services", url: "https://rrexpress.com/services#international-services" },
                { "@type": "ListItem", position: 5, name: "Cross-Border Shipping (SG ⇄ MY)", url: "https://rrexpress.com/services#international-services" },
                { "@type": "ListItem", position: 6, name: "Air & Sea Freight Forwarding", url: "https://rrexpress.com/services#international-services" },
                { "@type": "ListItem", position: 7, name: "Warehousing & Distribution", url: "https://rrexpress.com/services#international-services" },
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: [
                {
                  "@type": "Question",
                  name: "What does RR Express do?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "RR Express is a leading logistics and courier service provider in Singapore, offering a full variety of delivery solutions from same-day local delivery to complex international freight forwarding and cross-border trucking.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Does RR Express provide international shipping support?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Yes, we provide worldwide shipping services via air and sea freight. We handle all documentation, customs clearance, and last-mile delivery in over 190 countries through our global partner network.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Does RR Express support industrial shipping?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "We specialize in industrial logistics, including sensitive equipment transport, bulk shipments, and regular milk-run services for factories and industrial zones across Singapore and Malaysia.",
                  },
                },
                {
                  "@type": "Question",
                  name: "Can RR Express handle urgent deliveries?",
                  acceptedAnswer: {
                    "@type": "Answer",
                    text: "Absolutely. We offer 2-hour and 4-hour express options for urgent local deliveries. We also have security-cleared personnel for deliveries to restricted zones and army camps.",
                  },
                },
              ],
            },
          ],
        }}
      />
      <Navbar />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />

      {/* Hero */}
      <section className="relative pt-28 md:pt-36 pb-16 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-5 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full text-express font-bold text-[11px] uppercase tracking-[0.2em] mb-6 animate-fade-up">
            <span className="w-2 h-2 bg-express rounded-full animate-ping" />
            Courier · Logistics Services
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight text-navy mb-4 animate-fade-up" style={{ animationDelay: "0.05s" }}>
            Courier &amp; Logistics <span className="text-express italic">Services</span>
          </h1>
          <p className="text-ink-variant text-lg max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: "0.1s" }}>
            From a single urgent parcel to cross-border trucking and international freight, we provide
            end-to-end delivery solutions across Singapore and around the world.
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="relative z-10 max-w-7xl mx-auto px-5 pt-4">
        <ol className="flex items-center gap-2 text-sm text-ink-variant">
          <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
          <li><span className="mx-1">/</span></li>
          <li className="text-navy font-medium">Services</li>
        </ol>
      </nav>

      {/* Domestic Services */}
      <section id="domestic-services" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex flex-col lg:flex-row gap-12 items-start mb-12">
            <div className="lg:w-1/3">
              <div className="sticky top-28">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full text-express font-bold text-[11px] uppercase tracking-[0.2em] mb-4">
                  <span className="material-symbols-outlined text-base">local_shipping</span> Domestic Delivery
                </div>
                <h2 className="font-display text-3xl font-extrabold text-navy mb-4">Domestic Courier Services</h2>
                <p className="text-ink-variant leading-relaxed mb-6">
                  Fast, reliable island-wide delivery — from 2-hour and 4-hour urgent runs to same-day and
                  next-day parcels, all with real-time tracking and ePOD.
                </p>
                <img
                  src={AI_IMG}
                  alt="Domestic courier and delivery services in Singapore - RR Express"
                  className="rounded-[2rem] border border-white/60 shadow-lg hidden lg:block"
                  loading="lazy"
                  width={400}
                  height={300}
                />
              </div>
            </div>
            <div className="lg:w-2/3 grid md:grid-cols-2 gap-6">
              {aiServices.map((service) => {
                const iconName = iconMap[service.icon] || "neurology";
                const features = service.features ? service.features.split(',').map(f => f.trim()) : [];
                return (
                  <ServiceCard
                    key={service.id}
                    service={{
                      icon: iconName,
                      title: service.title,
                      desc: service.description,
                      features: features,
                      image: service.image_url,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* International Services */}
      <section id="international-services" className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="flex flex-col lg:flex-row-reverse gap-12 items-start mb-12">
            <div className="lg:w-1/3">
              <div className="sticky top-28">
                <div className="inline-flex items-center gap-2 px-4 py-1.5 glass-panel rounded-full text-express font-bold text-[11px] uppercase tracking-[0.2em] mb-4">
                  <span className="material-symbols-outlined text-base">public</span> Global & Freight
                </div>
                <h2 className="font-display text-3xl font-extrabold text-navy mb-4">International &amp; Truck Services</h2>
                <p className="text-ink-variant leading-relaxed mb-6">
                  Door-to-door international freight by air and sea, plus SG ⇄ MY cross-border trucking,
                  full truck loads, and scheduled milk-run deliveries.
                </p>
                <img
                  src={ERP_IMG}
                  alt="International freight forwarding and cross-border trucking Singapore - RR Express"
                  className="rounded-[2rem] border border-white/60 shadow-lg hidden lg:block"
                  loading="lazy"
                  width={400}
                  height={300}
                />
              </div>
            </div>
            <div className="lg:w-2/3 grid md:grid-cols-2 gap-6">
              {erpServices.map((service) => {
                const iconName = iconMap[service.icon] || "settings_applications";
                const features = service.features ? service.features.split(',').map(f => f.trim()) : [];
                return (
                  <ServiceCard
                    key={service.id}
                    service={{
                      icon: iconName,
                      title: service.title,
                      desc: service.description,
                      features: features,
                      image: service.image_url,
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-5">
          <div className="text-center mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Support</p>
            <h2 className="font-display text-3xl md:text-4xl font-extrabold text-navy">
              Frequently Asked Questions
            </h2>
          </div>
          <div className="space-y-6">
            {[
              {
                q: "What does RR Express do?",
                a: "RR Express is a leading logistics and courier service provider in Singapore, offering a full variety of delivery solutions from same-day local delivery to complex international freight forwarding and cross-border trucking.",
              },
              {
                q: "Does RR Express provide international shipping support?",
                a: "Yes, we provide worldwide shipping services via air and sea freight. We handle all documentation, customs clearance, and last-mile delivery in over 190 countries through our global partner network.",
              },
              {
                q: "Does RR Express support industrial shipping?",
                a: "We specialize in industrial logistics, including sensitive equipment transport, bulk shipments, and regular milk-run services for factories and industrial zones across Singapore and Malaysia.",
              },
              {
                q: "Can RR Express handle urgent deliveries?",
                a: "Absolutely. We offer 2-hour and 4-hour express options for urgent local deliveries. We also have security-cleared personnel for deliveries to restricted zones and army camps.",
              },
              {
                q: "How can I track my shipment?",
                a: "Every shipment comes with a tracking number you can use on our platform for real-time updates and electronic proof of delivery (ePOD), backed by our 24/7 support team.",
              },
            ].map((faq) => (
              <details
                key={faq.q}
                className="group glass-panel rounded-[2rem] overflow-hidden transition-all duration-300"
              >
                <summary className="flex items-center justify-between gap-4 p-8 cursor-pointer list-none hover:bg-white/40 transition-colors">
                  <span className="font-display font-bold text-navy text-lg">{faq.q}</span>
                  <span className="w-10 h-10 flex-shrink-0 rounded-full glass-panel flex items-center justify-center text-navy group-open:bg-navy group-open:text-white transition-all">
                    <span className="material-symbols-outlined group-open:rotate-180 transition-transform">expand_more</span>
                  </span>
                </summary>
                <p className="px-8 pb-8 text-ink-variant leading-relaxed">{faq.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-5">
          <div className="glass-panel rounded-[4rem] p-12 lg:p-20 text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-express/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-navy/10 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Tailored logistics</p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
                Need a Tailored Logistics Solution?
              </h2>
              <p className="text-ink-variant text-lg leading-relaxed">
                Every shipment is different. Tell us what you need to move and we'll build a delivery
                plan that fits your timeline and budget.
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
                >
                  Request a Quote
                  <span className="material-symbols-outlined text-xl">arrow_forward</span>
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

export default Services;
