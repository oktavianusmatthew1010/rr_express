import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SEO from "@/components/SEO";
import LoadingSpinner from "@/components/LoadingSpinner";
import { useBlogArticles } from "@/hooks/use-blog-articles";

const BlogArticle = () => {
  const { slug } = useParams<{ slug: string }>();
  const { articles, loading } = useBlogArticles();

  if (loading) {
    return <LoadingSpinner message="Loading article..." />;
  }

  const article = articles.find((item) => item.slug === slug);

  if (!article) {
    return (
      <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
        <Navbar />
        <div className="pt-40 pb-20 text-center px-5">
          <span className="material-symbols-outlined text-[64px] text-navy/30 mb-4">search_off</span>
          <h1 className="text-4xl font-display font-extrabold mb-4 text-navy">Article Not Found</h1>
          <p className="text-ink-variant mb-8">The article you're looking for doesn't exist.</p>
          <Link
            to="/blog"
            className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
            Back to Blog
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const currentIdx = articles.findIndex((item) => item.slug === slug);
  const nextArticle = articles[(currentIdx + 1) % articles.length];
  const prevArticle = articles[(currentIdx - 1 + articles.length) % articles.length];

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden">
      <SEO
        title={article.title}
        description={article.excerptText}
        keywords={[...article.tags, "RR Express", "courier Singapore", "logistics"].join(", ")}
        ogUrl={`https://rrexpress.com/blog/${article.slug}`}
        canonical={`https://rrexpress.com/blog/${article.slug}`}
        ogType="article"
        ogImage={article.img}
        structuredData={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: "https://rrexpress.com/" },
                { "@type": "ListItem", position: 2, name: "Blog", item: "https://rrexpress.com/blog" },
                { "@type": "ListItem", position: 3, name: article.title, item: `https://rrexpress.com/blog/${article.slug}` },
              ],
            },
            {
              "@type": "BlogPosting",
              headline: article.title,
              description: article.excerptText,
              image: article.img,
              datePublished: article.publishedAt || article.createdAt,
              dateModified: article.updatedAt || article.publishedAt || article.createdAt,
              url: `https://rrexpress.com/blog/${article.slug}`,
              mainEntityOfPage: {
                "@type": "WebPage",
                "@id": `https://rrexpress.com/blog/${article.slug}`,
              },
              author: {
                "@type": "Organization",
                name: article.author,
                url: "https://rrexpress.com",
              },
              publisher: {
                "@type": "Organization",
                name: "RR Express",
                url: "https://rrexpress.com",
                logo: {
                  "@type": "ImageObject",
                  url: "https://rrexpress.com/og-image.png",
                },
              },
              keywords: article.tags.join(", "),
              articleSection: article.category,
              wordCount: article.content.split(/\s+/).filter(Boolean).length,
            },
          ],
        }}
      />

      {/* Decorative blurred blob */}
      <div className="blob top-0 -left-24" aria-hidden />

      <Navbar />

      <section className="relative pt-32 md:pt-40 pb-8">
        <div className="relative z-10 max-w-4xl mx-auto px-5">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex flex-wrap items-center gap-2 text-sm text-ink-variant font-medium">
              <li><Link to="/" className="hover:text-express transition-colors">Home</Link></li>
              <li><span className="mx-1 text-ink-variant/50">/</span></li>
              <li><Link to="/blog" className="hover:text-express transition-colors">Blog</Link></li>
              <li><span className="mx-1 text-ink-variant/50">/</span></li>
              <li className="text-navy font-bold truncate max-w-[200px]">{article.title}</li>
            </ol>
          </nav>

          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70">
              {article.category}
            </span>
            <span className="text-ink-variant text-sm flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">calendar_month</span>
              {article.date}
            </span>
            <span className="text-ink-variant text-sm flex items-center gap-1.5">
              <span className="material-symbols-outlined text-[16px]">schedule</span>
              {article.readTime}
            </span>
          </div>

          <h1 className="text-3xl md:text-4xl lg:text-5xl font-display font-extrabold mb-6 leading-[1.1] tracking-tight text-navy">
            {article.title}
          </h1>

          <div
            className="prose prose-lg max-w-none mb-8 text-ink-variant"
            dangerouslySetInnerHTML={{ __html: article.excerpt }}
          />

          {article.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-8">
              {article.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-3 py-1 text-[11px] font-mono uppercase tracking-label rounded-full bg-white/60 text-navy border border-white/70 flex items-center gap-1"
                >
                  <span className="material-symbols-outlined text-[14px]">sell</span>
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="pb-8">
        <div className="max-w-4xl mx-auto px-5">
          <div className="relative rounded-[3rem] overflow-hidden aspect-video bg-gradient-to-br from-navy to-navy-container flex items-center justify-center shadow-2xl">
            <div className="absolute inset-0 periwinkle-gradient opacity-10" />
            <span className="material-symbols-outlined text-[96px] text-white/90">article</span>
          </div>
        </div>
      </section>

      <article className="py-12">
        <div className="max-w-4xl mx-auto px-5">
          <div
            className="prose max-w-none"
            dangerouslySetInnerHTML={{ __html: article.content }}
          />

          <div className="mt-12 p-8 md:p-10 glass-panel rounded-[3rem] relative overflow-hidden">
            <div className="absolute -top-10 -right-10 w-48 h-48 bg-express/10 rounded-full blur-3xl" />
            <div className="relative z-10">
              <h3 className="text-xl font-display font-extrabold text-navy mb-2">
                Need Help Moving Your Goods?
              </h3>
              <p className="text-ink-variant mb-6">
                Our logistics team can help you put these shipping tips into practice. Get a free quote today.
              </p>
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
      </article>

      {articles.length > 1 && (
        <section className="py-12">
          <div className="max-w-4xl mx-auto px-5">
            <div className="grid md:grid-cols-2 gap-6">
              <Link
                to={`/blog/${prevArticle.slug}`}
                className="group glass-panel p-6 rounded-[2.5rem] hover:-translate-y-2 transition-all duration-500"
              >
                <div className="text-ink-variant text-[11px] font-mono uppercase tracking-label mb-2 flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[16px]">arrow_back</span>
                  Previous Article
                </div>
                <h4 className="text-navy font-display font-bold group-hover:text-express transition-colors">
                  {prevArticle.title}
                </h4>
              </Link>
              <Link
                to={`/blog/${nextArticle.slug}`}
                className="group glass-panel p-6 rounded-[2.5rem] hover:-translate-y-2 transition-all duration-500 text-right"
              >
                <div className="text-ink-variant text-[11px] font-mono uppercase tracking-label mb-2 flex items-center gap-1.5 justify-end">
                  Next Article
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </div>
                <h4 className="text-navy font-display font-bold group-hover:text-express transition-colors">
                  {nextArticle.title}
                </h4>
              </Link>
            </div>
          </div>
        </section>
      )}

      <Footer />
    </div>
  );
};

export default BlogArticle;
