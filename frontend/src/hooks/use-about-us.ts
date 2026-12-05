import { useState, useEffect } from 'react';
import { getAPIBaseURL } from '@/lib/config';
import { client } from '@/lib/api';

interface AboutUsSection {
  id: number;
  section_key: string;
  title?: string;
  content?: string;
  data?: any;
  image_url?: string;
  updated_at?: string;
}

interface AboutUsData {
  hero: {
    title?: string;
    content?: string;
  };
  mission: {
    title?: string;
    content?: string;
  };
  vision: {
    title?: string;
    content?: string;
  };
  values: any[];
  expertise: any[];
  milestones: any[];
  heroImage: string;
}

export const useAboutUs = () => {
  const [data, setData] = useState<AboutUsData>({
    hero: {},
    mission: {},
    vision: {},
    values: [],
    expertise: [],
    milestones: [],
    heroImage: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/about_us?limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      const sections: AboutUsSection[] = result?.items || [];

      const aboutData: AboutUsData = {
        hero: {},
        mission: {},
        vision: {},
        values: [],
        expertise: [],
        milestones: [],
        heroImage: '',
      };

      sections.forEach((section) => {
        switch (section.section_key) {
          case 'hero':
            aboutData.hero = {
              title: section.title,
              content: section.content,
            };
            break;
          case 'mission':
            aboutData.mission = {
              title: section.title,
              content: section.content,
            };
            break;
          case 'vision':
            aboutData.vision = {
              title: section.title,
              content: section.content,
            };
            break;
          case 'values':
            aboutData.values = section.data || [];
            break;
          case 'expertise':
            aboutData.expertise = section.data || [];
            break;
          case 'milestones':
            aboutData.milestones = section.data || [];
            break;
          case 'hero_image':
            aboutData.heroImage = section.image_url || '';
            break;
        }
      });

      setData(aboutData);
    } catch (err) {
      console.error('Failed to fetch about us data:', err);
      setError('Failed to load about us content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
};