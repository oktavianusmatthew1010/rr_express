import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Save, X } from "lucide-react";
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

const generateSlug = (title: string) => {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
};

const categoryOptions = [
  "AI & ERP",
  "ERP",
  "AI & Machine Learning",
  "Business",
  "Technology",
  "Case Study",
];

const BlogForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState(emptyArticle);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchArticle = async () => {
      try {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/blog_articles/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const article: BlogArticle = await response.json();
        setFormData({
          title: article.title || "",
          slug: article.slug || "",
          excerpt: article.excerpt || "",
          content: article.content || "",
          category: article.category || "",
          tags: article.tags || "",
          image_url: article.image_url || "",
          author: article.author || "RR Express Team",
          is_published: article.is_published !== false,
          published_at: article.published_at || "",
        });
      } catch (err) {
        toast.error("Failed to load article");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchArticle();
  }, [id]);

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const slug = formData.slug || generateSlug(formData.title);
      const published_at = formData.is_published
        ? formData.published_at || now
        : "";

      if (isEditing) {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/blog_articles/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            slug,
            published_at,
            updated_at: now,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to update article: ${response.status}`);
        }

        toast.success("Article updated!");
      } else {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/blog_articles`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            slug,
            published_at,
            created_at: now,
            updated_at: now,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to create article: ${response.status}`);
        }

        toast.success("Article created!");
      }

      navigate("/admin/blog");
    } catch (err) {
      toast.error(isEditing ? "Failed to update article" : "Failed to create article");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div>
        <SEO noindex />
        <div className="glass-panel rounded-2xl p-6 animate-pulse">
          <div className="h-6 w-40 bg-periwinkle-deep rounded mb-4" />
          <div className="h-10 w-full bg-periwinkle rounded" />
        </div>
      </div>
    );
  }

  return (
    <div>
      <SEO noindex />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">
          {isEditing ? "Edit Article" : "New Article"}
        </h1>
        <p className="text-ink-variant text-sm mt-1">
          {isEditing ? "Update this blog article" : "Write a new blog article"}
        </p>
      </div>

      <div className="glass-panel rounded-2xl p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Title
            </label>
            <Input
              value={formData.title}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  title: e.target.value,
                  slug: generateSlug(e.target.value),
                })
              }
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
              Excerpt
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
            onClick={handleSubmit}
            disabled={saving || !formData.title}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/blog")}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BlogForm;
