import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

interface BlogArticle {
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
  published_at: string;
}

const BlogList = () => {
  const navigate = useNavigate();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchArticles = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/blog_articles?sort=-created_at&limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setArticles(result?.items || []);
    } catch (err) {
      console.error("Failed to fetch articles:", err);
      toast.error("Failed to load articles");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/blog_articles/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete article: ${response.status}`);
      }

      toast.success("Article deleted");
      fetchArticles();
    } catch (err) {
      toast.error("Failed to delete article");
      console.error(err);
    }
  };

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Blog Articles</h1>
          <p className="text-ink-variant text-sm mt-1">
            Manage your blog content
          </p>
        </div>
        <Button
          onClick={() => navigate("/admin/blog/new")}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Article
        </Button>
      </div>

      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel rounded-2xl p-4 animate-pulse"
            >
              <div className="h-5 w-48 bg-periwinkle-deep rounded mb-2" />
              <div className="h-4 w-full bg-periwinkle rounded" />
            </div>
          ))}
        </div>
      ) : articles.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-ink-variant">
            No articles yet. Write your first blog post!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {articles.map((article) => (
            <div
              key={article.id}
              className="glass-panel rounded-2xl p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-ink">
                      {article.title}
                    </h3>
                    {article.category && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-navy-fixed text-express">
                        {article.category}
                      </span>
                    )}
                    {article.is_published ? (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-green-50 text-green-700 flex items-center gap-1">
                        <Eye className="w-3 h-3" /> Published
                      </span>
                    ) : (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant flex items-center gap-1">
                        <EyeOff className="w-3 h-3" /> Draft
                      </span>
                    )}
                  </div>
                  <p className="text-ink-variant text-sm mt-1 line-clamp-1">
                    {htmlToPlainText(article.excerpt)}
                  </p>
                  <p className="text-ink-variant/70 text-xs mt-1">
                    By {article.author} · /{article.slug}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/admin/blog/${article.id}/edit`)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(article.id)}
                    className="text-express hover:text-express-deep hover:bg-express/10"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BlogList;
