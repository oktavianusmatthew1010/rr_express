import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { client } from "@/lib/api";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Pencil, Trash2, Save, X, ExternalLink } from "lucide-react";
import { toast } from "sonner";

interface PortfolioItem {
  id: number;
  title: string;
  description: string;
  problem: string;
  solution: string;
  technologies: string;
  results: string;
  image_url: string;
  category: string;
  sort_order: number;
  is_active: boolean;
}

const emptyItem: Omit<PortfolioItem, "id"> = {
  title: "",
  description: "",
  problem: "",
  solution: "",
  technologies: "",
  results: "",
  image_url: "",
  category: "",
  sort_order: 0,
  is_active: true,
};

const parseSolutionItems = (solution: string) => {
  const plainText = htmlToPlainText(solution);
  const listMatches = Array.from(solution.matchAll(/<li[^>]*>(.*?)<\/li>/gi))
    .map((match) => htmlToPlainText(match[1] || ""))
    .filter(Boolean);

  if (listMatches.length > 0) {
    return listMatches;
  }

  return plainText
    .split(/\n+/)
    .map((item) => item.trim())
    .filter(Boolean);
};

const buildSolutionHtml = (items: string[]) => {
  const cleanedItems = items.map((item) => item.trim()).filter(Boolean);

  if (cleanedItems.length === 0) {
    return "";
  }

  return `<ul>${cleanedItems.map((item) => `<li>${item}</li>`).join("")}</ul>`;
};

const PortfolioManager = () => {
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(emptyItem);
  const [solutionItems, setSolutionItems] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);

  const fetchItems = async () => {
    try {
      const res = await client.entities.portfolio_items.query({
        sort: "sort_order",
        limit: 50,
      });
      setItems(res?.data?.items || []);
    } catch (err) {
      console.error("Failed to fetch portfolio items:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const solution = buildSolutionHtml(solutionItems);
      await client.entities.portfolio_items.create({
        data: {
          ...formData,
          solution,
          sort_order: items.length + 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
      });
      toast.success("Portfolio item created!");
      setCreating(false);
      setFormData(emptyItem);
      fetchItems();
    } catch (err) {
      toast.error("Failed to create portfolio item");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const solution = buildSolutionHtml(solutionItems);
      await client.entities.portfolio_items.update({
        id: String(editing.id),
        data: {
          ...formData,
          solution,
          updated_at: new Date().toISOString(),
        },
      });
      toast.success("Portfolio item updated!");
      setEditing(null);
      setFormData(emptyItem);
      fetchItems();
    } catch (err) {
      toast.error("Failed to update portfolio item");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this portfolio item?"))
      return;
    try {
      await client.entities.portfolio_items.delete({ id: String(id) });
      toast.success("Portfolio item deleted");
      fetchItems();
    } catch (err) {
      toast.error("Failed to delete portfolio item");
      console.error(err);
    }
  };

  const startEdit = (item: PortfolioItem) => {
    setEditing(item);
    setCreating(false);
    setSolutionItems(parseSolutionItems(item.solution || "").length > 0 ? parseSolutionItems(item.solution || "") : [""]);
    setFormData({
      title: item.title,
      description: item.description,
      problem: item.problem || "",
      solution: item.solution || "",
      technologies: item.technologies || "",
      results: item.results || "",
      image_url: item.image_url || "",
      category: item.category || "",
      sort_order: item.sort_order || 0,
      is_active: item.is_active !== false,
    });
  };

  const startCreate = () => {
    setCreating(true);
    setEditing(null);
    setFormData(emptyItem);
    setSolutionItems([""]);
  };

  const cancelForm = () => {
    setCreating(false);
    setEditing(null);
    setFormData(emptyItem);
    setSolutionItems([""]);
  };

  const updateSolutionItem = (index: number, value: string) => {
    setSolutionItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item))
    );
  };

  const addSolutionItem = () => {
    setSolutionItems((current) => [...current, ""]);
  };

  const removeSolutionItem = (index: number) => {
    setSolutionItems((current) => {
      if (current.length === 1) {
        return [""];
      }

      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const categoryOptions = [
    "AI & Machine Learning",
    "Odoo ERP",
    "Data Analytics",
    "Automation",
    "Web Development",
  ];

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Portfolio</h1>
          <p className="text-ink-variant text-sm mt-1">
            Manage your portfolio projects
          </p>
        </div>
        <Button
          onClick={startCreate}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
        </Button>
      </div>

      {/* Form */}
      {(creating || editing) && (
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-ink mb-4">
            {creating ? "New Project" : "Edit Project"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Title
              </label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Project title"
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
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Short Description
              </label>
              <HtmlEditor
                value={formData.description}
                onChange={(description) => setFormData({ ...formData, description })}
                placeholder="Brief project description"
                minHeightClassName="min-h-[120px]"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Problem
              </label>
              <Textarea
                value={formData.problem}
                onChange={(e) =>
                  setFormData({ ...formData, problem: e.target.value })
                }
                placeholder="What problem did this solve?"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Solution
              </label>
              <div className="space-y-3 rounded-xl border border-hairline-variant/60 bg-periwinkle p-3">
                {solutionItems.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <Textarea
                      value={item}
                      onChange={(e) => updateSolutionItem(index, e.target.value)}
                      placeholder={`Solution item ${index + 1}`}
                      rows={2}
                      className="bg-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeSolutionItem(index)}
                      className="shrink-0"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addSolutionItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Solution Item
                </Button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Technologies (comma-separated)
              </label>
              <Input
                value={formData.technologies}
                onChange={(e) =>
                  setFormData({ ...formData, technologies: e.target.value })
                }
                placeholder="Python, TensorFlow, Odoo"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Results (comma-separated)
              </label>
              <Input
                value={formData.results}
                onChange={(e) =>
                  setFormData({ ...formData, results: e.target.value })
                }
                placeholder="35% cost reduction, 94% accuracy"
              />
            </div>
            <div className="md:col-span-2">
              <ImagePickerField
                label="Project Image"
                value={formData.image_url}
                onChange={(image_url) => setFormData({ ...formData, image_url })}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <label className="text-sm font-medium text-ink">
                Active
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
      ) : items.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-ink-variant">
            No portfolio items yet. Add your first project!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <div
              key={item.id}
              className="glass-panel rounded-2xl p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="font-medium text-ink">
                      {item.title}
                    </h3>
                    {item.category && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-navy-fixed text-navy">
                        {item.category}
                      </span>
                    )}
                    {!item.is_active && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                        Inactive
                      </span>
                    )}
                  </div>
                  <p className="text-ink-variant text-sm mt-1 line-clamp-2">
                    {htmlToPlainText(item.description)}
                  </p>
                  {item.technologies && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {item.technologies.split(",").map((tech) => (
                        <span
                          key={tech}
                          className="text-xs px-2 py-0.5 rounded bg-periwinkle-deep text-ink-variant"
                        >
                          {tech.trim()}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <a
                    href="/portfolio"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-hairline-variant hover:bg-periwinkle transition-colors"
                    title="View on site"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-ink-variant" />
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => startEdit(item)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(item.id)}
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

export default PortfolioManager;
