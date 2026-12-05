import { useState, useEffect } from 'react';
import { getAPIBaseURL } from '@/lib/config';

export interface HeroSlide {
  id: number;
  badge?: string | null;
  title: string;
  highlight?: string | null;
  subtitle?: string | null;
  bullets?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cta2_label?: string | null;
  cta2_url?: string | null;
  image_url?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
  created_at?: string;
  updated_at?: string;
}

export const useHeroSlides = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/hero_slides?active=true`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      const items: HeroSlide[] = Array.isArray(result?.items) ? result.items : [];
      setSlides(items);
    } catch (err) {
      console.error('Failed to fetch hero slides:', err);
      setError('Failed to load hero slides');
      setSlides([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { slides, loading, error, refetch: fetchData };
};
