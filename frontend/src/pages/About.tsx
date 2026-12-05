import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { useAboutUs } from "@/hooks/use-about-us";

const iconMap: Record<string, string> = {
  Lightbulb: "lightbulb",
  Target: "target",
  Users: "groups",
  Award: "emoji_events",
  Brain: "psychology",
  Settings: "settings",
  Globe: "public",
};

const About = () => {
  const { data, loading } = useAboutUs();

  if (loading) {
    return (
      <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
        <Navbar />
        <div className="pt-40 pb-16">
          <div className="max-w-7xl mx-auto px-5 text-center">
            <div className="animate-pulse space-y-4">
              <div className="h-12 w-96 max-w-full bg-white/60 rounded-full mx-auto" />
              <div className="h-6 w-64 max-w-full bg-white/60 rounded-full mx-auto" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const values = data.values.map((v: any) => ({
    ...v,
    icon: iconMap[v.icon] || "lightbulb",
  }));

  const expertise = data.expertise.map((e: any) => ({
    ...e,
    icon: iconMap[e.icon] || "psychology",
  }));

  const milestones = data.milestones;
  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="About Us - Courier & Logistics Company Singapore"
        description="Learn about RR Express — Singapore's trusted courier and logistics partner. 15+ years experience delivering domestic, special and international shipments with 24/7 tracking and support."
        keywords="about RR Express, courier company Singapore, logistics partner Singapore, domestic courier, international shipping Singapore, truck services, cross-border logistics"
        ogUrl="https://rrexpress.com/about"
        canonical="https://rrexpress.com/about"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "About", item: "https://rrexpress.com/about" },
              ],
            },
            {
              "@type": "AboutPage",
              mainEntity: {
                "@type": "Organization",
                name: "RR Express",
                foundingDate: "2008",
                description: "Singapore's trusted courier and logistics provider, delivering domestic, special and international shipments with 24/7 tracking and support.",
                numberOfEmployees: { "@type": "QuantitativeValue", value: "50+" },
                knowsAbout: ["Courier Services", "Logistics", "Freight Forwarding", "Cross-Border Trucking", "Same-Day Delivery", "ePOD"],
                areaServed: { "@type": "Country", name: "Singapore" },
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
      <section className="relative pt-32 md:pt-40 pb-16 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold mb-4 animate-fade-up">
            About us
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight text-navy mb-5 animate-fade-up" style={{ animationDelay: "0.05s" }}>
            {data.hero.title || "About"}{" "}
            <span className="text-express italic">RR Express</span>
          </h1>
          <p className="text-lg text-ink-variant max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: "0.1s" }}>
            {data.hero.content || "We're a team of logistics professionals on a mission to move goods safely, quickly, and reliably — across Singapore and around the world."}
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-5 pt-4">
        <ol className="flex items-center gap-2 text-sm text-ink-variant font-medium">
          <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
          <li><span className="mx-1 text-ink-variant/50">/</span></li>
          <li className="text-navy font-bold">About</li>
        </ol>
      </nav>

      {/* Mission & Vision */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="relative rounded-[3rem] overflow-hidden aspect-[4/3] bg-gradient-to-br from-navy to-navy-container flex items-center justify-center shadow-2xl">
              <div className="absolute inset-0 periwinkle-gradient opacity-10" />
              <span className="material-symbols-outlined text-[96px] text-white/90">local_shipping</span>
            </div>
            <div className="space-y-8">
              <div className="glass-panel rounded-[2rem] p-8">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-navy text-white flex items-center justify-center">
                    <span className="material-symbols-outlined">target</span>
                  </div>
                  <h2 className="text-2xl font-display font-extrabold text-navy">{data.mission.title || "Our Mission"}</h2>
                </div>
                <p className="text-ink-variant leading-relaxed">
                  {data.mission.content || "To empower businesses of all sizes with dependable, end-to-end logistics — from same-day local delivery to international freight — that keeps their operations moving and their customers happy."}
                </p>
              </div>
              <div className="glass-panel rounded-[2rem] p-8">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-11 h-11 rounded-2xl bg-express text-white flex items-center justify-center">
                    <span className="material-symbols-outlined">visibility</span>
                  </div>
                  <h2 className="text-2xl font-display font-extrabold text-navy">{data.vision.title || "Our Vision"}</h2>
                </div>
                <p className="text-ink-variant leading-relaxed">
                  {data.vision.content || "To be the region's most trusted logistics partner, recognised for reliability, transparency, and the speed with which we get every shipment to its destination."}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">What drives us</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Our Core <span className="text-express">Values</span>
            </h2>
            <div className="h-1.5 w-16 bg-express rounded-full mx-auto" />
            <p className="text-ink-variant text-lg">
              The principles that guide everything we do.
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((v) => (
              <div
                key={v.title}
                className="glass-panel p-8 rounded-[3rem] text-center hover:-translate-y-2 transition-all duration-500 group"
              >
                <div className="w-16 h-16 bg-white/60 rounded-3xl flex items-center justify-center text-express mx-auto mb-6 group-hover:scale-110 transition-transform shadow-sm">
                  <span className="material-symbols-outlined text-[36px]">{v.icon}</span>
                </div>
                <h3 className="font-display text-lg font-bold text-navy mb-3">{v.title}</h3>
                <p className="text-ink-variant text-sm leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expertise */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Capabilities</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Our <span className="text-express">Expertise</span>
            </h2>
            <div className="h-1.5 w-16 bg-express rounded-full mx-auto" />
            <p className="text-ink-variant text-lg">
              Deep operational knowledge across domestic delivery, freight, and cross-border logistics.
            </p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {expertise.map((e) => (
              <div
                key={e.title}
                className="glass-panel p-8 rounded-[3rem] hover:-translate-y-2 transition-all duration-500"
              >
                <div className="w-14 h-14 rounded-2xl bg-navy text-white flex items-center justify-center mb-5 shadow-lg">
                  <span className="material-symbols-outlined text-[28px]">{e.icon}</span>
                </div>
                <h3 className="text-xl font-display font-extrabold text-navy mb-4">{e.title}</h3>
                <ul className="space-y-3">
                  {e.items.map((item) => (
                    <li key={item} className="flex items-center gap-3 text-ink-variant text-sm font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-express" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Our story</p>
            <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
              Our <span className="text-express">Journey</span>
            </h2>
            <div className="h-1.5 w-16 bg-express rounded-full mx-auto" />
          </div>
          <div className="max-w-3xl mx-auto">
            {milestones.map((m, idx) => (
              <div key={m.year} className="flex gap-6 mb-8 last:mb-0">
                <div className="flex flex-col items-center">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-navy to-navy-container flex items-center justify-center text-white font-bold text-sm shadow-lg flex-shrink-0">
                    {m.year.slice(2)}
                  </div>
                  {idx < milestones.length - 1 && (
                    <div className="w-px h-full bg-gradient-to-b from-navy/30 to-transparent mt-2" />
                  )}
                </div>
                <div className="pt-2 pb-8">
                  <div className="text-express font-mono font-bold text-sm mb-1 tracking-label">{m.year}</div>
                  <p className="text-ink-variant">{m.event}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="glass-panel rounded-[4rem] p-12 lg:p-20 text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-express/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-navy/10 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Let's move together</p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
                Let's Get Your Goods Moving
              </h2>
              <p className="text-ink-variant text-lg leading-relaxed">
                Whether it's a single parcel or a full truck load, we'd love to hear what you need to ship.
              </p>
              <div className="pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
                >
                  Get in Touch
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

export default About;
