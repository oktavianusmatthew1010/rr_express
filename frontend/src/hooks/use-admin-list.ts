import { useQuery } from '@tanstack/react-query';
import { getAPIBaseURL } from '@/lib/config';

export type AdminListParams = Record<string, string | number>;

export interface AdminListResult {
  items: any[];
  total?: number;
  skip?: number;
  limit?: number;
  [key: string]: any;
}

const buildQueryString = (params: AdminListParams = {}): string => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

/**
 * Generic read-only hook for the entity list endpoints.
 * `data` is the raw parsed JSON payload, e.g. `{ items, total }`.
 */
export const useAdminList = (entity: string, params: AdminListParams = {}) => {
  return useQuery<AdminListResult>({
    queryKey: ['admin-list', entity, params],
    enabled: Boolean(entity),
    queryFn: async () => {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/${entity}${buildQueryString(params)}`,
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return (await response.json()) as AdminListResult;
    },
  });
};
