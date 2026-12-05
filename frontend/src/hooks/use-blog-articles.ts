import { useQuery } from '@tanstack/react-query';
import { client } from '@/lib/api';
import { htmlToPlainText } from '@/lib/html';

const FALLBACK_IMAGE = '/images/5b4c8345-fc2c-4e45-a14d-f85d291333af.png';

interface BlogArticleEntity {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string;
  image_url: string;
  author: string;
  is_published: boolean;
  published_at?: string;
  created_at?: string;
  updated_at?: string;
}

export interface PublicBlogArticle {
  id: number;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  img: string;
  author: string;
  date: string;
  publishedAt?: string;
  createdAt?: string;
  updatedAt?: string;
  readTime: string;
  excerptText: string;
}

const dateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const splitTags = (tags: string) =>
  (tags || '')
    .split(',')
    .map((tag) => tag.trim())
    .filter(Boolean);

const estimateReadTime = (content: string) => {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
};

const formatArticleDate = (publishedAt?: string, createdAt?: string) => {
  const source = publishedAt || createdAt;
  if (!source) return 'Recently published';

  const date = new Date(source);
  if (Number.isNaN(date.getTime())) return 'Recently published';

  return dateFormatter.format(date);
};

const mapArticle = (item: BlogArticleEntity): PublicBlogArticle => ({
  id: item.id,
  title: item.title,
  slug: item.slug,
  excerpt: item.excerpt || '',
  excerptText: htmlToPlainText(item.excerpt || ''),
  content: item.content || '',
  category: item.category || 'Blog',
  tags: splitTags(item.tags),
  img: item.image_url || FALLBACK_IMAGE,
  author: item.author || 'RR Express Team',
  date: formatArticleDate(item.published_at, item.created_at),
  publishedAt: item.published_at,
  createdAt: item.created_at,
  updatedAt: item.updated_at,
  readTime: estimateReadTime(item.content || ''),
});

const sortByNewest = (a: BlogArticleEntity, b: BlogArticleEntity) => {
  const first = new Date(a.published_at || a.created_at || 0).getTime();
  const second = new Date(b.published_at || b.created_at || 0).getTime();
  return second - first;
};

const fetchBlogArticles = async (): Promise<PublicBlogArticle[]> => {
  const response = await client.entities.blog_articles.query({ limit: 100 });
  const items: BlogArticleEntity[] = response?.data?.items || [];

  return items
    .filter((item) => item.is_published !== false)
    .sort(sortByNewest)
    .map(mapArticle);
};

export const useBlogArticles = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['blog_articles'],
    queryFn: fetchBlogArticles,
  });

  return {
    articles: data ?? [],
    loading: isLoading,
    error: error ? 'Failed to load blog articles' : null,
    refetch,
  };
};
