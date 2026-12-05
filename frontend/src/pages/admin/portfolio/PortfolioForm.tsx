import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Plus, Save, X, Trash2 } from "lucide-react";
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

const categoryOptions = [
  "AI & Machine Learning",
  "Odoo ERP",
  "Data Analytics",
  "Automation",
  "Web Development",
];

const PortfolioForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState(emptyItem);
  const [solutionItems, setSolutionItems] = useState<string[]>([""]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchItem = async () => {
      try {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/portfolio_items/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const item: PortfolioItem = await response.json();
        const parsedSolution = parseSolutionItems(item.solution || "");
        setSolutionItems(parsedSolution.length > 0 ? parsedSolution : [""]);
        setFormData({
          title: item.title || "",
          description: item.description || "",
          problem: item.problem || "",
          solution: item.solution || "",
          technologies: item.technologies || "",
          results: item.results || "",
          image_url: item.image_url || "",
          category: item.category || "",
          sort_order: item.sort_order || 0,
          is_active: item.is_active !== false,
        });
      } catch (err) {
        toast.error("Failed to load portfolio item");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchItem();
  }, [id]);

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

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const solution = buildSolutionHtml(solutionItems);

      if (isEditing) {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/portfolio_items/${id}`, {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            solution,
            updated_at: new Date().toISOString(),
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to update portfolio item: ${response.status}`);
        }

        toast.success("Portfolio item updated!");
      } else {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/portfolio_items`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            solution,
            sort_order: formData.sort_order || 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to create portfolio item: ${response.status}`);
        }

        toast.success("Portfolio item created!");
      }

      navigate("/admin/portfolio");
    } catch (err) {
      toast.error(isEditing ? "Failed to update portfolio item" : "Failed to create portfolio item");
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
          {isEditing ? "Edit Project" : "Add Project"}
        </h1>
        <p className="text-ink-variant text-sm mt-1">
          {isEditing ? "Update this portfolio project" : "Create a new portfolio project"}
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
            onClick={handleSubmit}
            disabled={saving || !formData.title}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/portfolio")}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default PortfolioForm;
