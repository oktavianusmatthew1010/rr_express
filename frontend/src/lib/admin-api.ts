import { getAPIBaseURL } from '@/lib/config';

export const adminTokenKey = "rrexpress_admin_token";

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export interface ApiRequestOptions {
  method?: string;
  body?: unknown;
  headers?: Record<string, string>;
  auth?: boolean;
}

const buildQueryString = (params: QueryParams = {}): string => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

const resolveUrl = (path: string): string => {
  if (path.startsWith('http')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${getAPIBaseURL()}/api/v1${normalized}`;
};

/**
 * Fetch wrapper for the admin entity API. Prefixes the API base URL, sends JSON
 * and throws a descriptive Error on non-ok responses.
 */
export async function apiRequest<T = any>(
  path: string,
  { method = 'GET', body, headers = {}, auth = true }: ApiRequestOptions = {},
): Promise<T> {
  const token = auth && !/^https?:/i.test(path) ? sessionStorage.getItem(adminTokenKey) : null;
  const response = await fetch(resolveUrl(path), {
    method,
    headers: {
      Accept: 'application/json',
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const data = await response.json();
      if (typeof data?.detail === "string") detail = data.detail;
      else if (typeof data?.message === "string") detail = data.message;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json().catch(() => null)) as T;
}

export const listEntities = <T = any>(entity: string, params?: QueryParams): Promise<T> =>
  apiRequest<T>(`/entities/${entity}${buildQueryString(params)}`);

export const getEntity = <T = any>(entity: string, id: string | number): Promise<T> =>
  apiRequest<T>(`/entities/${entity}/${id}`);

export const createEntity = <T = any>(entity: string, data: unknown): Promise<T> =>
  apiRequest<T>(`/entities/${entity}`, { method: 'POST', body: data });

export const updateEntity = <T = any>(
  entity: string,
  id: string | number,
  data: unknown,
): Promise<T> => apiRequest<T>(`/entities/${entity}/${id}`, { method: 'PUT', body: data });

export const deleteEntity = <T = any>(entity: string, id: string | number): Promise<T> =>
  apiRequest<T>(`/entities/${entity}/${id}`, { method: 'DELETE' });

export const adminApi = {
  request: apiRequest,
  list: listEntities,
  get: getEntity,
  create: createEntity,
  update: updateEntity,
  delete: deleteEntity,
};
