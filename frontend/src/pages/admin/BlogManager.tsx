import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { client } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, Save, X, Eye, EyeOff } from "lucide-react";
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

const emptyArticle: Omit<BlogArticle, "id"> = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "",
  tags: "",
  image_url: "",
  author: "RR Express Team",
  is_published: false,
  published_at: "",
};

const BlogManager = () => {
  const queryClient = useQueryClient();
  const [articles, setArticles] = useState<BlogArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<BlogArticle | null>(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(emptyArticle);
  const [saving, setSaving] = useState(false);

  const fetchArticles = async () => {
    try {
      const res = await client.entities.blog_articles.query({
        sort: "-created_at",
        limit: 50,
      });
      setArticles(res?.data?.items || []);
    } catch (err) {
      console.error("Failed to fetch articles:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
  };

  const handleCreate = async () => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await client.entities.blog_articles.create({
        data: {
          ...formData,
          slug: formData.slug || generateSlug(formData.title),
          published_at: formData.is_published ? now : "",
          created_at: now,
          updated_at: now,
        },
      });
      toast.success("Article created!");
      setCreating(false);
      setFormData(emptyArticle);
      await queryClient.invalidateQueries({ queryKey: ["blog_articles"] });
      fetchArticles();
    } catch (err) {
      toast.error("Failed to create article");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      await client.entities.blog_articles.update({
        id: String(editing.id),
        data: {
          ...formData,
          slug: formData.slug || generateSlug(formData.title),
          updated_at: new Date().toISOString(),
        },
      });
      toast.success("Article updated!");
      setEditing(null);
      setFormData(emptyArticle);
      await queryClient.invalidateQueries({ queryKey: ["blog_articles"] });
      fetchArticles();
    } catch (err) {
      toast.error("Failed to update article");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this article?")) return;
    try {
      await client.entities.blog_articles.delete({ id: String(id) });
      toast.success("Article deleted");
      await queryClient.invalidateQueries({ queryKey: ["blog_articles"] });
      fetchArticles();
    } catch (err) {
      toast.error("Failed to delete article");
      console.error(err);
    }
  };

  const startEdit = (article: BlogArticle) => {
    setEditing(article);
    setCreating(false);
    setFormData({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt || "",
      content: article.content || "",
      category: article.category || "",
      tags: article.tags || "",
      image_url: article.image_url || "",
      author: article.author || "RR Express Team",
      is_published: article.is_published !== false,
      published_at: article.published_at || "",
    });
  };

  const startCreate = () => {
    setCreating(true);
    setEditing(null);
    setFormData(emptyArticle);
  };

  const cancelForm = () => {
    setCreating(false);
    setEditing(null);
    setFormData(emptyArticle);
  };

  const categoryOptions = [
    "AI & ERP",
    "ERP",
    "AI & Machine Learning",
    "Business",
    "Technology",
    "Case Study",
  ];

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
          onClick={startCreate}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Article
        </Button>
      </div>

      {/* Form */}
      {(creating || editing) && (
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-ink mb-4">
            {creating ? "New Article" : "Edit Article"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Title
              </label>
              <Input
                value={formData.title}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    title: e.target.value,
                    slug: generating ? generateSlug(e.target.value) : formData.slug,
                  });
                }}
                placeholder="Article title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Slug
              </label>
              <Input
                value={formData.slug}
                onChange={(e) =>
                  setFormData({ ...formData, slug: e.target.value })
                }
                placeholder="url-friendly-slug"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Category
              </label>
              <div className="flex flex-wrap gap-2">
                {categoryOptions.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setFormData({ ...formData, category: cat })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      formData.category === cat
                        ? "bg-navy text-white border-navy"
                        : "bg-white text-ink-variant border-hairline-variant hover:border-navy-dim"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Author
              </label>
              <Input
                value={formData.author}
                onChange={(e) =>
                  setFormData({ ...formData, author: e.target.value })
                }
                placeholder="Author name"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Short Description
              </label>
              <HtmlEditor
                value={formData.excerpt}
                onChange={(excerpt) => setFormData({ ...formData, excerpt })}
                placeholder="Brief summary of the article"
                minHeightClassName="min-h-[120px]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Content
              </label>
              <HtmlEditor
                value={formData.content}
                onChange={(content) => setFormData({ ...formData, content })}
                placeholder="Full article content"
                minHeightClassName="min-h-[260px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Tags (comma-separated)
              </label>
              <Input
                value={formData.tags}
                onChange={(e) =>
                  setFormData({ ...formData, tags: e.target.value })
                }
                placeholder="AI, ERP, Business"
              />
            </div>
            <div className="md:col-span-2">
              <ImagePickerField
                label="Featured Image"
                value={formData.image_url}
                onChange={(image_url) => setFormData({ ...formData, image_url })}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={formData.is_published}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_published: checked })
                }
              />
              <label className="text-sm font-medium text-ink">
                Published
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <Button
              onClick={creating ? handleCreate : handleUpdate}
              disabled={saving || !formData.title}
              className="bg-navy hover:bg-navy-container text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : creating ? "Create" : "Update"}
            </Button>
            <Button variant="outline" onClick={cancelForm}>
              <X className="w-4 h-4 mr-2" />
              Cancel
            </Button>
          </div>
        </div>
      )}

      {/* List */}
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
                      <span className="text-xs px-2 py-0.5 rounded-full bg-navy-fixed text-navy">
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
                    onClick={() => startEdit(article)}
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

const generating = true;

export default BlogManager;
