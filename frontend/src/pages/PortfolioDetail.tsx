import { Link, useParams, useNavigate } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import { usePortfolio } from "@/hooks/use-portfolio";
import { useEffect } from "react";

const FALLBACK_IMG = "/images/f0a88a4c-7823-4474-bca7-ff210a876c3c.png";

const isRemoteImage = (url?: string) => !!url && /^https?:\/\//i.test(url);

const toSlug = (title: string) =>
  title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const PortfolioDetail = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: projects, loading } = usePortfolio();

  const project = projects.find((p) => toSlug(p.title) === slug);

  useEffect(() => {
    if (!loading && projects.length > 0 && !project) {
      navigate("/portfolio", { replace: true });
    }
  }, [loading, projects, project, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
        <Navbar />
        <div className="pt-32 pb-16 max-w-4xl mx-auto px-5">
          <div className="animate-pulse space-y-4">
            <div className="h-10 w-2/3 bg-navy/10 rounded-full" />
            <div className="h-64 bg-navy/10 rounded-[2rem]" />
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!project) return null;

  const technologies = project.technologies
    ? project.technologies.split(",").map((t) => t.trim())
    : [];
  const results = project.results
    ? project.results.split(",").map((r) => r.trim())
    : [];

  const canonicalUrl = `https://rrexpress.com/portfolio/${slug}`;

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title={`${project.title} - Portfolio`}
        description={project.description || `Case study: ${project.title} by RR Express.`}
        keywords={`${project.title}, ${project.category || ""}, ${technologies.join(", ")}, Singapore, RR Express`}
        ogUrl={canonicalUrl}
        canonical={canonicalUrl}
        ogImage={project.image_url || FALLBACK_IMG}
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Portfolio", item: "https://rrexpress.com/portfolio" },
                { "@type": "ListItem", position: 3, name: project.title, item: canonicalUrl },
              ],
            },
            {
              "@type": "CreativeWork",
              name: project.title,
              description: project.description,
              creator: { "@type": "Organization", name: "RR Express", url: "https://rrexpress.com" },
              ...(project.image_url ? { image: project.image_url } : {}),
              ...(project.category ? { genre: project.category } : {}),
            },
          ],
        }}
      />

      {/* Decorative blurred blobs */}
      <div className="blob top-0 -left-24" aria-hidden />
      <div className="blob bottom-1/3 -right-24" aria-hidden />

      <Navbar />

      {/* Hero visual */}
      <div className="pt-16 md:pt-20">
        <div className="relative w-full h-64 md:h-96 overflow-hidden">
          {isRemoteImage(project.image_url) ? (
            <img
              src={project.image_url}
              alt={`${project.title} - RR Express`}
              className="w-full h-full object-cover"
              width={1200}
              height={384}
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-navy to-navy-container flex items-center justify-center">
              <div className="absolute inset-0 periwinkle-gradient opacity-10" />
              <span className="material-symbols-outlined text-[96px] text-white/90">local_shipping</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-navy/40 via-transparent to-transparent" />
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-5 pt-10 relative">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-6">
          <ol className="flex items-center gap-2 text-sm text-ink-variant">
            <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
            <li><span className="mx-1">/</span></li>
            <li><Link to="/portfolio" className="hover:text-express transition-colors">Portfolio</Link></li>
            <li><span className="mx-1">/</span></li>
            <li className="text-navy font-bold truncate">{project.title}</li>
          </ol>
        </nav>

        {/* Title */}
        <div className="mb-4">
          {project.category && (
            <span className="inline-block mb-3 px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70">
              {project.category}
            </span>
          )}
          <h1 className="text-3xl md:text-5xl font-display font-extrabold text-navy">{project.title}</h1>
          {project.description && (
            <div
              className="mt-4 prose max-w-none text-lg text-ink-variant"
              dangerouslySetInnerHTML={{ __html: project.description }}
            />
          )}
        </div>

        {/* Problem / Solution */}
        {(project.problem || project.solution) && (
          <div className="grid md:grid-cols-2 gap-8 my-12">
            {project.problem && (
              <div className="p-6 md:p-8 rounded-[2rem] glass-panel">
                <h2 className="font-display text-lg font-bold text-navy mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-express" />
                  The Problem
                </h2>
                <div
                  className="prose prose-sm max-w-none text-ink-variant"
                  dangerouslySetInnerHTML={{ __html: project.problem }}
                />
              </div>
            )}
            {project.solution && (
              <div className="p-6 md:p-8 rounded-[2rem] glass-panel">
                <h2 className="font-display text-lg font-bold text-navy mb-3 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-navy" />
                  Our Solution
                </h2>
                <div
                  className="prose prose-sm max-w-none text-ink-variant"
                  dangerouslySetInnerHTML={{ __html: project.solution }}
                />
              </div>
            )}
          </div>
        )}

        {/* Technologies */}
        {technologies.length > 0 && (
          <div className="my-12">
            <h2 className="text-2xl font-display font-extrabold text-navy mb-5">Technologies Used</h2>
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

        {/* Results */}
        {results.length > 0 && (
          <div className="my-12">
            <h2 className="text-2xl font-display font-extrabold text-navy mb-5">Results &amp; Impact</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {results.map((r) => (
                <div
                  key={r}
                  className="flex items-start gap-3 p-4 rounded-[1.5rem] glass-panel"
                >
                  <span className="material-symbols-outlined text-express text-xl flex-shrink-0 mt-0.5">
                    check_circle
                  </span>
                  <span className="text-ink-variant text-sm font-medium">{r}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* CTA */}
      <section className="mt-section-gap py-16">
        <div className="max-w-4xl mx-auto px-5">
          <div className="relative overflow-hidden rounded-[4rem] bg-gradient-to-br from-navy via-navy to-navy-container p-12 lg:p-16 text-center shadow-2xl">
            <div className="absolute -top-12 -right-12 w-64 h-64 bg-express/20 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h2 className="text-3xl md:text-4xl font-display font-extrabold text-white mb-4">
                Have a similar shipment?
              </h2>
              <p className="text-navy-dim/80 mb-8">
                Tell us what you need to move and we'll put together a delivery plan that fits.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-express text-white px-8 py-4 rounded-full font-bold hover:bg-white hover:text-navy transition-all active:scale-95 shadow-xl"
                >
                  Request a Quote
                  <span className="material-symbols-outlined text-xl">arrow_forward</span>
                </Link>
                <Link
                  to="/portfolio"
                  className="inline-flex items-center justify-center gap-2 glass-panel-dark text-white px-8 py-4 rounded-full font-bold hover:bg-white/10 transition-all"
                >
                  <span className="material-symbols-outlined text-xl">arrow_back</span>
                  All Projects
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

export default PortfolioDetail;
