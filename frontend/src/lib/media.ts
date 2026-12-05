import { getAPIBaseURL } from "@/lib/config";

export interface MediaItem {
  name: string;
  url: string;
  size: number;
  created_at: string;
}

const getMediaBase = () => `${getAPIBaseURL()}/api/v1/media`;

export const resolveMediaUrl = (url: string): string => {
  if (!url) return url;

  try {
    const parsed = new URL(url, window.location.origin);
    const isUploadPath = parsed.pathname.startsWith("/uploads/");
    if (!isUploadPath) {
      return parsed.toString();
    }

    const apiBase = getAPIBaseURL();
    if (!apiBase) {
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    }

    return new URL(`${parsed.pathname}${parsed.search}${parsed.hash}`, `${apiBase}/`).toString();
  } catch {
    return url;
  }
};

const normalizeMediaItem = (item: MediaItem): MediaItem => ({
  ...item,
  url: resolveMediaUrl(item.url),
});

export const listMediaImages = async (): Promise<MediaItem[]> => {
  const response = await fetch(`${getMediaBase()}/images`);
  if (!response.ok) {
    throw new Error(`Failed to load images: ${response.status}`);
  }

  const result = await response.json();
  return (result?.items || []).map(normalizeMediaItem);
};

export const uploadMediaImage = async (file: File): Promise<MediaItem> => {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${getMediaBase()}/images`, {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.detail || `Failed to upload image: ${response.status}`);
  }

  const result = await response.json();
  return normalizeMediaItem(result.item);
};

export const deleteMediaImage = async (filename: string): Promise<void> => {
  const response = await fetch(`${getMediaBase()}/images/${encodeURIComponent(filename)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const result = await response.json().catch(() => null);
    throw new Error(result?.detail || `Failed to delete image: ${response.status}`);
  }
};
