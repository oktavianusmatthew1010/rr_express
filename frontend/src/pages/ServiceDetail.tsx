import { Link, useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useServices } from "@/hooks/use-services";
import { useEffect } from "react";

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
  Zap: "bolt",
};

const toSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const ServiceDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: services, loading } = useServices();

  const service = services.find((s) => toSlug(s.title) === slug);

  useEffect(() => {
    if (!loading && services.length > 0 && !service) {
      navigate("/services", { replace: true });
    }
  }, [loading, services, service, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
        <Navbar />
        <div className="pt-32 pb-16 max-w-4xl mx-auto px-5 text-center">
          <div className="animate-pulse space-y-4">
            <div className="h-10 w-2/3 bg-navy/10 rounded-full mx-auto" />
            <div className="h-5 w-1/2 bg-navy/10 rounded-full mx-auto" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!service) return null;

  const features = service.features
    ? service.features.split(",").map((f) => f.trim())
    : [];

  const iconName = iconMap[service.icon] || "neurology";
  const canonicalUrl = `https://rrexpress.com/services/${slug}`;

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title={`${service.title} - RR Express Singapore`}
        description={service.description}
        keywords={`${service.title}, ${features.join(", ")}, Singapore, RR Express`}
        ogUrl={canonicalUrl}
        ogImage={service.image_url}
        canonical={canonicalUrl}
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Services", item: "https://rrexpress.com/services" },
                { "@type": "ListItem", position: 3, name: service.title, item: canonicalUrl },
              ],
            },
            {
              "@type": "Service",
              name: service.title,
              description: service.description,
              provider: {
                "@type": "Organization",
                name: "RR Express",
                url: "https://rrexpress.com",
              },
              areaServed: "SG",
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: service.title,
                itemListElement: features.map((f) => ({
                  "@type": "Offer",
                  itemOffered: { "@type": "Service", name: f },
                })),
              },
            },
          ],
        }}
      />
      <Navbar />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />

      {/* Hero */}
      <section className="relative pt-28 md:pt-36 pb-16 overflow-hidden">
        <div className="relative z-10 max-w-4xl mx-auto px-5">
          {/* Breadcrumb */}
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-variant">
              <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
              <li><span className="mx-1">/</span></li>
              <li><Link to="/services" className="hover:text-express transition-colors">Services</Link></li>
              <li><span className="mx-1">/</span></li>
              <li className="text-navy font-medium truncate">{service.title}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-5 mb-6">
            <div className="w-16 h-16 rounded-2xl bg-white/60 flex items-center justify-center text-express shadow-sm flex-shrink-0">
              <span className="material-symbols-outlined text-[32px]">{iconName}</span>
            </div>
            <h1 className="text-3xl md:text-5xl font-display font-extrabold text-navy">
              {service.title}
            </h1>
          </div>
          {service.image_url ? (
            <img
              src={service.image_url}
              alt={service.title}
              className="mb-8 h-72 w-full rounded-[2rem] border border-white/60 object-cover shadow-lg"
            />
          ) : null}
          <div
            className="prose prose-slate max-w-2xl text-lg text-ink-variant"
            dangerouslySetInnerHTML={{ __html: service.description }}
          />
        </div>
      </section>

      {/* Main content */}
      <section className="py-16 md:py-24">
        <div className="max-w-4xl mx-auto px-5">
          <div className="grid md:grid-cols-2 gap-12">
            {/* Features */}
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy mb-6">What's Included</h2>
              <ul className="space-y-4">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-3">
                    <span className="material-symbols-outlined text-express text-[22px] flex-shrink-0 mt-0.5">check_circle</span>
                    <div>
                      <p className="font-bold text-navy">{f}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Why choose us */}
            <div>
              <h2 className="font-display text-2xl font-extrabold text-navy mb-6">Why RR Express?</h2>
              <div className="space-y-4">
                {[
                  { title: "Singapore-Based Team", desc: "Local expertise with global reach, delivering logistics across the island and worldwide." },
                  { title: "End-to-End Delivery", desc: "From pickup and customs to last-mile delivery and ePOD — we handle everything." },
                  { title: "Proven Track Record", desc: "15+ years moving goods for businesses of every size across multiple industries." },
                  { title: "24/7 Support", desc: "We don't disappear after delivery. Real-time tracking and round-the-clock support included." },
                ].map((item) => (
                  <div key={item.title} className="glass-panel p-5 rounded-[1.75rem]">
                    <p className="font-bold text-navy mb-1">{item.title}</p>
                    <p className="text-sm text-ink-variant">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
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
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
                Ready to get started with {service.title}?
              </h2>
              <p className="text-ink-variant text-lg leading-relaxed">
                Talk to our team and get a free shipping quote tailored to what you need to move.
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
                  className="inline-flex items-center justify-center gap-2 glass-panel text-navy px-8 py-4 rounded-full font-bold hover:bg-white/70 transition-all"
                >
                  <span className="material-symbols-outlined text-xl">arrow_back</span> All Services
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

export default ServiceDetail;
