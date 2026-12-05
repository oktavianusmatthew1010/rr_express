import { getAPIBaseURL } from '@/lib/config';

const LEADS_KEY_STORAGE = 'leads_api_key';

export type LeadsParams = Record<string, string | number | boolean | undefined | null>;

export interface LeadsRequestOptions {
  method?: string;
  params?: LeadsParams;
  body?: unknown;
}

const baseUrl = (): string => `${getAPIBaseURL()}/api/v1/leads`;

export const getLeadsKey = (): string => {
  try {
    return window.localStorage.getItem(LEADS_KEY_STORAGE) || '';
  } catch {
    return '';
  }
};

export const setLeadsKey = (key: string): void => {
  try {
    if (key) {
      window.localStorage.setItem(LEADS_KEY_STORAGE, key);
    } else {
      window.localStorage.removeItem(LEADS_KEY_STORAGE);
    }
  } catch {
    /* storage unavailable */
  }
};

const buildQueryString = (params: LeadsParams = {}): string => {
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.append(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : '';
};

const request = async <T = any>(
  path: string,
  { method = 'GET', params, body }: LeadsRequestOptions = {},
): Promise<T> => {
  const key = getLeadsKey();
  const response = await fetch(`${baseUrl()}${path}${buildQueryString(params)}`, {
    method,
    headers: {
      Accept: 'application/json',
      ...(key ? { 'X-Leads-Key': key } : {}),
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (!response.ok) {
    let detail = `Leads request failed with status ${response.status}`;
    try {
      const data = await response.json();
      detail = data?.detail || data?.message || detail;
    } catch {
      /* response had no JSON body */
    }
    throw new Error(detail);
  }

  if (response.status === 204) {
    return null as T;
  }

  return (await response.json().catch(() => null)) as T;
};

export const leadsSummary = <T = any>(): Promise<T> => request<T>('/summary');

export const leadsList = <T = any>(params: LeadsParams = {}): Promise<T> =>
  request<T>('/list', { params });

export const leadsServices = <T = any>(): Promise<T> => request<T>('/services');
