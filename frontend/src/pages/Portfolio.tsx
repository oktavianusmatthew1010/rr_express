import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { usePortfolio } from "@/hooks/use-portfolio";

const isRemoteImage = (url?: string) => !!url && /^https?:\/\//i.test(url);

const toSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const Portfolio = () => {
  const { data: projects, loading } = usePortfolio();

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="Portfolio - Courier & Logistics Case Studies Singapore"
        description="Explore RR Express's portfolio of logistics and courier projects in Singapore — F&B same-day delivery, cross-border trucking, and international freight forwarding."
        keywords="logistics portfolio Singapore, courier case studies, cross-border trucking, freight forwarding Singapore, same-day delivery, milk-run logistics, ePOD"
        ogUrl="https://rrexpress.com/portfolio"
        canonical="https://rrexpress.com/portfolio"
        structuredData={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: "RR Express Portfolio",
          description: "Courier and logistics project case studies",
          url: "https://rrexpress.com/portfolio",
        }}
      />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />
      <div className="blob bottom-1/3 -right-24" aria-hidden />

      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 md:pt-40 pb-16 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-5 text-center space-y-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold animate-fade-up">
            Case studies
          </p>
          <h1 className="text-4xl md:text-5xl font-display font-extrabold text-navy animate-fade-up">
            Our <span className="text-express italic">Portfolio</span>
          </h1>
          <p className="text-ink-variant text-lg max-w-2xl mx-auto animate-fade-up">
            Real logistics we've delivered for businesses across Singapore and beyond — from same-day F&B runs to cross-border trucking and global freight.
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-5 pt-4">
        <ol className="flex items-center gap-2 text-sm text-ink-variant">
          <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
          <li><span className="mx-1">/</span></li>
          <li className="text-navy font-bold">Portfolio</li>
        </ol>
      </nav>

      {/* Projects */}
      <section className="pb-20 pt-8">
        <div className="max-w-7xl mx-auto px-5 space-y-12">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div key={i} className="glass-panel rounded-[3rem] overflow-hidden animate-pulse">
                <div className="h-64 bg-navy/10" />
                <div className="p-8 space-y-4">
                  <div className="h-6 w-1/3 bg-navy/10 rounded-full" />
                  <div className="h-4 w-full bg-navy/5 rounded-full" />
                  <div className="h-4 w-2/3 bg-navy/5 rounded-full" />
                </div>
              </div>
            ))
          ) : projects.length === 0 ? (
            <div className="text-center py-20 text-ink-variant">No portfolio items yet.</div>
          ) : (
            projects.map((project) => {
              const technologies = project.technologies
                ? project.technologies.split(",").map((t) => t.trim())
                : [];
              const results = project.results
                ? project.results.split(",").map((r) => r.trim())
                : [];

              return (
                <article
                  key={project.id}
                  className="glass-panel rounded-[3rem] overflow-hidden hover:-translate-y-2 transition-all duration-500 group"
                >
                  {/* Visual */}
                  <div className="relative h-64 md:h-80 overflow-hidden">
                    {isRemoteImage(project.image_url) ? (
                      <img
                        src={project.image_url}
                        alt={`${project.title} - RR Express`}
                        className="w-full h-full object-cover"
                        loading="lazy"
                        width={800}
                        height={320}
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-navy to-navy-container flex items-center justify-center">
                        <div className="absolute inset-0 periwinkle-gradient opacity-10" />
                        <span className="material-symbols-outlined text-[64px] text-white/90 group-hover:scale-110 transition-transform duration-500">
                          local_shipping
                        </span>
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-navy/80 via-navy/25 to-transparent" />
                    <div className="absolute bottom-6 left-6 right-6">
                      <h2 className="text-2xl md:text-3xl font-display font-extrabold text-white">{project.title}</h2>
                      {project.category && (
                        <span className="inline-block mt-2 px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70">
                          {project.category}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Details */}
                  <div className="p-6 md:p-10">
                    {project.description && (
                      <div
                        className="prose prose-sm max-w-none mb-8 text-ink-variant"
                        dangerouslySetInnerHTML={{ __html: project.description }}
                      />
                    )}

                    <div className="grid md:grid-cols-2 gap-8 mb-8">
                      {project.problem && (
                        <div>
                          <h3 className="font-display text-lg font-bold text-navy mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-express" />
                            The Problem
                          </h3>
                          <div
                            className="prose prose-sm max-w-none text-ink-variant"
                            dangerouslySetInnerHTML={{ __html: project.problem }}
                          />
                        </div>
                      )}
                      {project.solution && (
                        <div>
                          <h3 className="font-display text-lg font-bold text-navy mb-3 flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-navy" />
                            Our Solution
                          </h3>
                          <div
                            className="prose prose-sm max-w-none text-ink-variant"
                            dangerouslySetInnerHTML={{ __html: project.solution }}
                          />
                        </div>
                      )}
                    </div>

                    {technologies.length > 0 && (
                      <div className="mb-8">
                        <h3 className="font-display text-lg font-bold text-navy mb-3">Technologies Used</h3>
                        <div className="flex flex-wrap gap-2">
                          {technologies.map((tech) => (
                            <span
                              key={tech}
                              className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {results.length > 0 && (
                      <div className="mb-8">
                        <h3 className="font-display text-lg font-bold text-navy mb-3">Results &amp; Impact</h3>
                        <div className="grid sm:grid-cols-2 gap-3">
                          {results.map((r) => (
                            <div key={r} className="flex items-start gap-2 text-sm">
                              <span className="material-symbols-outlined text-express text-xl flex-shrink-0 mt-0.5">
                                check_circle
                              </span>
                              <span className="text-ink-variant">{r}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <Link
                      to={`/portfolio/${toSlug(project.title)}`}
                      className="inline-flex items-center gap-2 font-mono text-[11px] font-bold text-navy group-hover:text-express transition-colors uppercase tracking-[0.2em]"
                    >
                      View Full Case Study
                      <span className="material-symbols-outlined text-sm">arrow_forward</span>
                    </Link>
                  </div>
                </article>
              );
            })
          )}
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="glass-panel rounded-[4rem] p-12 lg:p-20 text-center relative overflow-hidden">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-express/10 rounded-full blur-3xl" />
            <div className="absolute -bottom-12 -left-12 w-64 h-64 bg-navy/10 rounded-full blur-3xl" />
            <div className="relative z-10 max-w-2xl mx-auto space-y-6">
              <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold">Let's move together</p>
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-navy">
                Have a Similar Shipment in Mind?
              </h2>
              <p className="text-ink-variant text-lg leading-relaxed">
                Tell us what you need to move and we'll put together a delivery plan that fits.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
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

export default Portfolio;
