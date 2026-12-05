import { useState, useEffect } from 'react';
import { client } from '@/lib/api';

export interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string;
  results: string;
  image_url: string;
  category: string;
  sort_order: number;
  is_active: boolean;
}

export const usePortfolio = () => {
  const [data, setData] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await client.entities.portfolio_items.query({
        sort: 'sort_order',
        limit: 50,
      });
      const items: PortfolioItem[] = (res?.data?.items || []).filter(
        (i: PortfolioItem) => i.is_active !== false
      );
      setData(items);
    } catch (err) {
      console.error('Failed to fetch portfolio items:', err);
      setError('Failed to load portfolio');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return { data, loading, error, refetch: fetchData };
};
