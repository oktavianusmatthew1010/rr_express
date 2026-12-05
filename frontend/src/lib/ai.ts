import { getAPIBaseURL } from '@/lib/config';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant' | string;
  content: string | Array<Record<string, any>>;
}

export interface GenerateTextPayload {
  messages: ChatMessage[];
  model?: string;
  stream?: boolean;
  temperature?: number;
  max_tokens?: number;
}

export interface GenerateImagePayload {
  prompt: string;
  image?: string | string[];
  model?: string;
  size?: string;
  quality?: 'standard' | 'hd';
  n?: number;
}

export interface AiMediaTaskPayload {
  kind: 'image' | 'video';
  prompt: string;
  model?: string;
  image_url?: string;
}

const aihubUrl = (path: string): string => `${getAPIBaseURL()}/api/v1/aihub${path}`;
const aiMediaUrl = (path: string): string => `${getAPIBaseURL()}/api/v1/ai_media${path}`;

const authHeaders = (token?: string): Record<string, string> =>
  token ? { Authorization: `Bearer ${token}` } : {};

const parseError = async (response: Response): Promise<never> => {
  let detail = `AI request failed with status ${response.status}`;
  try {
    const data = await response.json();
    detail = data?.detail || data?.message || detail;
  } catch {
    /* response had no JSON body */
  }
  throw new Error(detail);
};

const postJson = async <T = any>(url: string, body: unknown, token?: string): Promise<T> => {
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...authHeaders(token),
    },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    return parseError(response);
  }
  return (await response.json().catch(() => null)) as T;
};

const getJson = async <T = any>(url: string, token?: string): Promise<T> => {
  const response = await fetch(url, {
    method: 'GET',
    headers: { Accept: 'application/json', ...authHeaders(token) },
  });
  if (!response.ok) {
    return parseError(response);
  }
  return (await response.json().catch(() => null)) as T;
};

/** POST /api/v1/aihub/gentxt -> { content, model, usage } */
export const generateText = <T = any>(
  payload: GenerateTextPayload,
  token?: string,
): Promise<T> =>
  postJson<T>(aihubUrl('/gentxt'), { model: 'deepseek-v3.2', stream: false, ...payload }, token);

/** POST /api/v1/aihub/genimg -> { images, model, revised_prompt } */
export const generateImage = <T = any>(
  payload: GenerateImagePayload,
  token?: string,
): Promise<T> => postJson<T>(aihubUrl('/genimg'), payload, token);

/** POST /api/v1/ai_media/tasks -> start an image/video generation task */
export const createMediaTask = <T = any>(
  payload: AiMediaTaskPayload,
  token?: string,
): Promise<T> => postJson<T>(aiMediaUrl('/tasks'), payload, token);

/** GET /api/v1/ai_media/tasks/{task_id} -> poll a task result */
export const getMediaTask = <T = any>(taskId: string, token?: string): Promise<T> =>
  getJson<T>(aiMediaUrl(`/tasks/${encodeURIComponent(taskId)}`), token);

/** GET /api/v1/ai_media/models -> available models and current balance */
export const listMediaModels = <T = any>(token?: string): Promise<T> =>
  getJson<T>(aiMediaUrl('/models'), token);

export const aiApi = {
  generateText,
  generateImage,
  createMediaTask,
  getMediaTask,
  listMediaModels,
};
