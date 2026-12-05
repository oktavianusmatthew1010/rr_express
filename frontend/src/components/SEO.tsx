import { Helmet } from "react-helmet-async";
import { canonicalOrigin } from "@/lib/sitemap-v3";

interface SEOProps {
  title?: string;
  exactTitle?: boolean;
  description?: string;
  keywords?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  ogType?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonical?: string;
  noindex?: boolean;
  structuredData?: Record<string, unknown>;
}

const SITE_NAME = "RR Express";
const DEFAULT_DESCRIPTION =
  "RR Express - trusted courier & logistics provider in Singapore. Domestic courier, special delivery, international shipping, and cross-border truck services with 24/7 tracking and ePOD.";
const DEFAULT_IMAGE = "/og-image.png";

const SEO = ({
  title,
  exactTitle = false,
  description = DEFAULT_DESCRIPTION,
  keywords,
  ogTitle,
  ogDescription,
  ogImage = DEFAULT_IMAGE,
  ogUrl,
  ogType = "website",
  twitterCard = "summary_large_image",
  twitterTitle,
  twitterDescription,
  twitterImage,
  canonical,
  noindex = false,
  structuredData,
}: SEOProps) => {
  const fullTitle = title ? (exactTitle ? title : `${title} | ${SITE_NAME}`) : `${SITE_NAME} - Courier & Logistics Services`;
  const resolvedOgTitle = ogTitle || fullTitle;
  const resolvedOgDescription = ogDescription || description;
  const resolvedTwitterTitle = twitterTitle || resolvedOgTitle;
  const resolvedTwitterDescription = twitterDescription || resolvedOgDescription;
  const resolvedOgImage = ogImage.startsWith("http") ? ogImage : `${canonicalOrigin}${ogImage}`;
  const resolvedTwitterImage = twitterImage || resolvedOgImage;
  const resolvedCanonical = canonical || ogUrl;

  return (
    <Helmet>
      {/* Primary Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      {keywords && <meta name="keywords" content={keywords} />}
      <meta name="author" content="RR Express" />
      <meta name="robots" content={noindex ? "noindex, nofollow" : "index, follow"} />

      {/* Canonical URL */}
      {resolvedCanonical && <link rel="canonical" href={resolvedCanonical} />}

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={ogType} />
      <meta property="og:title" content={resolvedOgTitle} />
      <meta property="og:description" content={resolvedOgDescription} />
      <meta property="og:image" content={resolvedOgImage} />
      {ogUrl && <meta property="og:url" content={ogUrl} />}
      <meta property="og:site_name" content={SITE_NAME} />
      <meta property="og:locale" content="en_SG" />

      {/* Twitter Card */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={resolvedTwitterTitle} />
      <meta name="twitter:description" content={resolvedTwitterDescription} />
      <meta name="twitter:image" content={resolvedTwitterImage} />

      {/* Additional SEO */}
      <meta name="theme-color" content="#001641" />
      <meta name="application-name" content={SITE_NAME} />

      {/* Structured Data (JSON-LD) */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

export default SEO;
