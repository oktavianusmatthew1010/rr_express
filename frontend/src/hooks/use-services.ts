import { useState, useEffect } from 'react';
import { getAPIBaseURL } from '@/lib/config';

interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
  features: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export const useServices = () => {
  const [data, setData] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services?sort=sort_order&limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      const services: Service[] = result?.items || [];
      setData(services);
    } catch (err) {
      console.error('Failed to fetch services data:', err);
      setError('Failed to load services content');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, error, refetch: fetchData };
};
