import { Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useBlogArticles } from "@/hooks/use-blog-articles";

const Blog = () => {
  const { articles, loading } = useBlogArticles();
  const featuredArticle = articles[0];
  const remainingArticles = articles.slice(1);

  if (loading) {
    return <LoadingSpinner message="Loading blog articles..." />;
  }

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title="Blog - Logistics & Shipping Insights Singapore"
        description="Expert insights on courier, freight, cross-border trucking, and supply-chain logistics in Singapore from RR Express's team. Guides, best practices, and industry trends."
        keywords="logistics blog Singapore, courier blog, freight forwarding articles, cross-border trucking guide, supply chain Singapore, same-day delivery, ePOD, shipping best practices"
        ogUrl="https://rrexpress.com/blog"
        canonical="https://rrexpress.com/blog"
        ogType="blog"
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Blog", item: "https://rrexpress.com/blog" },
              ],
            },
            {
              "@type": "Blog",
              name: "RR Express Blog",
              description: "Expert insights on courier, freight, and logistics",
              url: "https://rrexpress.com/blog",
              publisher: {
                "@type": "Organization",
                name: "RR Express",
                url: "https://rrexpress.com",
                logo: {
                  "@type": "ImageObject",
                  url: "https://rrexpress.com/og-image.png",
                },
              },
              blogPost: articles.map((article) => ({
                "@type": "BlogPosting",
                headline: article.title,
                description: article.excerptText,
                url: `https://rrexpress.com/blog/${article.slug}`,
                datePublished: article.publishedAt || article.createdAt,
                author: { "@type": "Organization", name: article.author || "RR Express" },
                keywords: article.tags.join(", "),
              })),
            },
          ],
        }}
      />

      {/* Decorative blurred blob */}
      <div className="blob top-0 -left-24" aria-hidden />

      <Navbar />

      <section className="relative pt-32 md:pt-40 pb-16 overflow-hidden">
        <div className="relative z-10 max-w-7xl mx-auto px-5 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold mb-4 animate-fade-up">
            Insights
          </p>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-extrabold leading-[1.08] tracking-tight text-navy mb-5 animate-fade-up" style={{ animationDelay: "0.05s" }}>
            Our <span className="text-express italic">Blog</span>
          </h1>
          <p className="text-lg text-ink-variant max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: "0.1s" }}>
            Insights, guides, and industry news on courier, freight, and supply-chain logistics from our team.
          </p>
        </div>
      </section>

      <nav aria-label="Breadcrumb" className="max-w-7xl mx-auto px-5 pt-4">
        <ol className="flex items-center gap-2 text-sm text-ink-variant font-medium">
          <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
          <li><span className="mx-1 text-ink-variant/50">/</span></li>
          <li className="text-navy font-bold">Blog</li>
        </ol>
      </nav>

      {!featuredArticle ? (
        <section className="pb-20 pt-12">
          <div className="max-w-3xl mx-auto px-5 text-center">
            <div className="glass-panel rounded-[3rem] p-12">
              <span className="material-symbols-outlined text-[56px] text-navy/30 mb-3">article</span>
              <h2 className="text-2xl font-display font-extrabold text-navy mb-3">No published articles yet</h2>
              <p className="text-ink-variant">
                New blog posts will appear here as soon as they are published from the admin panel.
              </p>
            </div>
          </div>
        </section>
      ) : (
        <>
          <section className="pb-12 pt-8">
            <div className="max-w-7xl mx-auto px-5">
              <Link
                to={`/blog/${featuredArticle.slug}`}
                className="group block glass-panel rounded-[3rem] overflow-hidden hover:-translate-y-2 transition-all duration-500"
              >
                <div className="grid md:grid-cols-2">
                  <div className="relative overflow-hidden aspect-video md:aspect-auto md:min-h-[280px] bg-gradient-to-br from-navy to-navy-container flex items-center justify-center">
                    <div className="absolute inset-0 periwinkle-gradient opacity-10" />
                    <span className="material-symbols-outlined text-[80px] text-white/90 group-hover:scale-110 transition-transform duration-500">
                      article
                    </span>
                  </div>
                  <div className="p-6 md:p-10 flex flex-col justify-center">
                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                      <span className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70">
                        {featuredArticle.category}
                      </span>
                      <span className="text-ink-variant text-sm flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">calendar_month</span>
                        {featuredArticle.date}
                      </span>
                    </div>
                    <h2 className="text-2xl md:text-3xl font-display font-extrabold text-navy mb-3 group-hover:text-express transition-colors">
                      {featuredArticle.title}
                    </h2>
                    <p className="text-ink-variant leading-relaxed mb-4">{featuredArticle.excerptText}</p>
                    <div className="flex items-center gap-4">
                      <span className="text-ink-variant text-sm flex items-center gap-1.5">
                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                        {featuredArticle.readTime}
                      </span>
                      <span className="text-express text-sm font-bold flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
                        Read Article
                        <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>
          </section>

          {remainingArticles.length > 0 && (
            <section className="pb-20">
              <div className="max-w-7xl mx-auto px-5">
                <div className="grid md:grid-cols-3 gap-8">
                  {remainingArticles.map((article) => (
                    <article key={article.id}>
                      <Link
                        to={`/blog/${article.slug}`}
                        className="group h-full flex flex-col glass-panel rounded-[2.5rem] overflow-hidden hover:-translate-y-2 transition-all duration-500"
                      >
                        <div className="relative overflow-hidden aspect-video bg-gradient-to-br from-navy to-navy-container flex items-center justify-center">
                          <div className="absolute inset-0 periwinkle-gradient opacity-10" />
                          <span className="material-symbols-outlined text-[56px] text-white/90 group-hover:scale-110 transition-transform duration-500">
                            article
                          </span>
                          <div className="absolute top-3 left-3">
                            <span className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/70 backdrop-blur-sm text-navy border border-white/70">
                              {article.category}
                            </span>
                          </div>
                        </div>
                        <div className="p-6 flex flex-col flex-1">
                          <div className="flex items-center gap-3 mb-3 text-ink-variant text-xs">
                            <time className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[14px]">calendar_month</span>
                              {article.date}
                            </time>
                            <span className="flex items-center gap-1.5">
                              <span className="material-symbols-outlined text-[14px]">schedule</span>
                              {article.readTime}
                            </span>
                          </div>
                          <h3 className="text-lg font-display font-bold text-navy mb-2 group-hover:text-express transition-colors">
                            {article.title}
                          </h3>
                          <p className="text-ink-variant text-sm leading-relaxed line-clamp-3 flex-1">{article.excerptText}</p>
                          {article.tags.length > 0 && (
                            <div className="mt-4 flex flex-wrap gap-1.5">
                              {article.tags.map((tag) => (
                                <span
                                  key={tag}
                                  className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70"
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </Link>
                    </article>
                  ))}
                </div>
              </div>
            </section>
          )}
        </>
      )}

      <Footer />
    </div>
  );
};

export default Blog;
