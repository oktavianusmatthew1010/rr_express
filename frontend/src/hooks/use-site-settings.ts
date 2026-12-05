import { useQuery } from '@tanstack/react-query';
import { client } from '@/lib/api';

interface SiteSetting {
  id: number;
  setting_key: string;
  setting_value: string;
  setting_group: string;
  updated_at?: string;
}

interface SiteSettings {
  [key: string]: string;
}

const fetchSettings = async (): Promise<SiteSettings> => {
  const response = await client.entities.site_settings.query({ limit: 100 });
  const items: SiteSetting[] = response?.data?.items || [];
  const settingsMap: SiteSettings = {};
  items.forEach((item) => {
    settingsMap[item.setting_key] = item.setting_value;
  });
  return settingsMap;
};

export const useSiteSettings = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['site_settings'],
    queryFn: fetchSettings,
    staleTime: 5 * 60 * 1000, // cache for 5 minutes
  });

  return {
    settings: data ?? {},
    loading: isLoading,
    error: error ? 'Failed to load site settings' : null,
    refetch,
  };
};
