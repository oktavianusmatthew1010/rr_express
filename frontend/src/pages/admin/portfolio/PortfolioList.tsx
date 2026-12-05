import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, ExternalLink } from "lucide-react";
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

const PortfolioList = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState<PortfolioItem[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchItems = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/portfolio_items?sort=sort_order&limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setItems(result?.items || []);
    } catch (err) {
      console.error("Failed to fetch portfolio items:", err);
      toast.error("Failed to load portfolio items");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this portfolio item?"))
      return;
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/portfolio_items/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete portfolio item: ${response.status}`);
      }

      toast.success("Portfolio item deleted");
      fetchItems();
    } catch (err) {
      toast.error("Failed to delete portfolio item");
      console.error(err);
    }
  };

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
          onClick={() => navigate("/admin/portfolio/new")}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Project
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
                      <span className="text-xs px-2 py-0.5 rounded-full bg-navy-fixed text-express">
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
                    onClick={() => navigate(`/admin/portfolio/${item.id}/edit`)}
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

export default PortfolioList;
