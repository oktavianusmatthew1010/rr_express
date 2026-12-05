import { useEffect } from 'react';

export interface PageSeoOptions {
  title?: string;
  description?: string;
  canonical?: string;
  noindex?: boolean;
}

const setMeta = (attribute: 'name' | 'property', key: string, content?: string) => {
  if (content === undefined) return;
  let element = document.head.querySelector(`meta[${attribute}="${key}"]`);
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
};

const setCanonical = (href?: string) => {
  if (!href) return;
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
};

/**
 * Small, dependency-light SEO helper. Applies the given values to the document
 * head on mount/update and returns them for convenience. Never throws.
 */
export const usePageSeo = ({ title, description, canonical, noindex }: PageSeoOptions = {}) => {
  useEffect(() => {
    try {
      if (title) {
        document.title = title;
      }
      setMeta('name', 'description', description);
      setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
      setMeta('property', 'og:title', title);
      setMeta('property', 'og:description', description);
      setCanonical(canonical);
    } catch {
      /* never break rendering because of SEO tags */
    }
  }, [title, description, canonical, noindex]);

  return { title, description, canonical, noindex };
};
