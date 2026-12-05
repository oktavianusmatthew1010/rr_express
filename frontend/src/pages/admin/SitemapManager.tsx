import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Save, Plus, Trash2, RefreshCw, ExternalLink } from "lucide-react";
import { toast } from "sonner";

const CHANGEFREQS = [
  "always",
  "hourly",
  "daily",
  "weekly",
  "monthly",
  "yearly",
  "never",
];

const PRIORITIES = [
  "0.0",
  "0.1",
  "0.2",
  "0.3",
  "0.4",
  "0.5",
  "0.6",
  "0.7",
  "0.8",
  "0.9",
  "1.0",
];

const DEFAULT_VALUE = "__default__";

interface SitemapEntry {
  path: string;
  url: string;
  source: string;
  priority: string;
  changefreq: string;
  lastmod?: string | null;
  included: boolean;
}

interface SitemapOverrideEdit {
  priority: string;
  changefreq: string;
}

interface CustomUrl {
  path: string;
  lastmod: string;
}

const SitemapManager = () => {
  const [entries, setEntries] = useState<SitemapEntry[]>([]);
  const [sitemapUrl, setSitemapUrl] = useState("");
  const [excluded, setExcluded] = useState<string[]>([]);
  const [overrides, setOverrides] = useState<Record<string, SitemapOverrideEdit>>(
    {}
  );
  const [custom, setCustom] = useState<CustomUrl[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/sitemap`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setEntries(data?.entries || []);
      setSitemapUrl(data?.sitemap_url || "");
      setExcluded(data?.config?.excluded || []);

      const nextOverrides: Record<string, SitemapOverrideEdit> = {};
      Object.entries(data?.config?.overrides || {}).forEach(([path, value]) => {
        const override = (value || {}) as SitemapOverrideEdit;
        nextOverrides[path] = {
          priority: override.priority || "",
          changefreq: override.changefreq || "",
        };
      });
      setOverrides(nextOverrides);

      setCustom(
        (data?.config?.custom || []).map((item: CustomUrl) => ({
          path: item.path || "",
          lastmod: item.lastmod || "",
        }))
      );
    } catch (err) {
      console.error("Failed to fetch sitemap:", err);
      toast.error("Failed to load sitemap");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const toggleExcluded = (path: string, currentlyIncluded: boolean) => {
    setExcluded((current) => {
      if (currentlyIncluded) {
        return current.includes(path) ? current : [...current, path];
      }
      return current.filter((item) => item !== path);
    });
  };

  const updateOverride = (
    path: string,
    patch: Partial<SitemapOverrideEdit>
  ) => {
    setOverrides((current) => {
      const existing = current[path] || { priority: "", changefreq: "" };
      return { ...current, [path]: { ...existing, ...patch } };
    });
  };

  const addCustom = () => setCustom((current) => [...current, { path: "", lastmod: "" }]);

  const updateCustom = (index: number, patch: Partial<CustomUrl>) => {
    setCustom((current) =>
      current.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  const removeCustom = (index: number) => {
    setCustom((current) => current.filter((_, i) => i !== index));
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const cleanOverrides: Record<string, { priority?: string; changefreq?: string }> =
        {};
      Object.entries(overrides).forEach(([path, value]) => {
        if (value.priority || value.changefreq) {
          cleanOverrides[path] = {
            ...(value.priority ? { priority: value.priority } : {}),
            ...(value.changefreq ? { changefreq: value.changefreq } : {}),
          };
        }
      });

      const cleanCustom = custom
        .filter((item) => item.path.trim())
        .map((item) => ({
          path: item.path.trim(),
          ...(item.lastmod.trim() ? { lastmod: item.lastmod.trim() } : {}),
        }));

      const response = await fetch(`${getAPIBaseURL()}/api/v1/sitemap`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          excluded,
          overrides: cleanOverrides,
          custom: cleanCustom,
        }),
      });

      if (!response.ok) {
        let detail = `Failed to save: ${response.status}`;
        try {
          const errorBody = await response.json();
          if (errorBody?.detail) {
            detail =
              typeof errorBody.detail === "string"
                ? errorBody.detail
                : JSON.stringify(errorBody.detail);
          }
        } catch {
          // ignore non-JSON error bodies
        }
        throw new Error(detail);
      }

      toast.success("Sitemap saved");
      await load();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save sitemap");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Sitemap</h1>
          <p className="text-ink-variant text-sm mt-1">
            Control which URLs appear in the XML sitemap
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={load} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </div>

      {sitemapUrl && (
        <div className="glass-panel rounded-2xl p-4 mb-6 flex items-center gap-2">
          <span className="text-sm text-ink-variant">Sitemap URL:</span>
          <a
            href={sitemapUrl}
            target="_blank"
            rel="noreferrer"
            className="text-sm text-express hover:underline flex items-center gap-1"
          >
            {sitemapUrl}
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      )}

      {/* Entries */}
      <div className="glass-panel rounded-2xl mb-6 overflow-hidden">
        <div className="px-4 py-3 border-b border-hairline-variant">
          <h2 className="text-lg font-semibold text-ink">
            URLs ({entries.length})
          </h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-10 bg-periwinkle rounded animate-pulse" />
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="p-12 text-center text-ink-variant">
            No sitemap URLs found.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Included</TableHead>
                <TableHead>Path</TableHead>
                <TableHead>Source</TableHead>
                <TableHead className="w-40">Priority</TableHead>
                <TableHead className="w-44">Changefreq</TableHead>
                <TableHead>Lastmod</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => {
                const override = overrides[entry.path] || {
                  priority: "",
                  changefreq: "",
                };
                const effectivePriority = override.priority || entry.priority;
                const effectiveChangefreq = override.changefreq || entry.changefreq;
                return (
                  <TableRow key={entry.path}>
                    <TableCell>
                      <input
                        type="checkbox"
                        className="h-4 w-4 rounded border-hairline"
                        checked={!excluded.includes(entry.path)}
                        onChange={() =>
                          toggleExcluded(entry.path, entry.included)
                        }
                      />
                    </TableCell>
                    <TableCell className="font-mono text-xs max-w-[280px] truncate">
                      {entry.path}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant">
                        {entry.source}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={effectivePriority || DEFAULT_VALUE}
                        onValueChange={(value) =>
                          updateOverride(entry.path, {
                            priority: value === DEFAULT_VALUE ? "" : value,
                          })
                        }
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={DEFAULT_VALUE}>Default</SelectItem>
                          {PRIORITIES.map((priority) => (
                            <SelectItem key={priority} value={priority}>
                              {priority}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell>
                      <Select
                        value={effectiveChangefreq || DEFAULT_VALUE}
                        onValueChange={(value) =>
                          updateOverride(entry.path, {
                            changefreq: value === DEFAULT_VALUE ? "" : value,
                          })
                        }
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={DEFAULT_VALUE}>Default</SelectItem>
                          {CHANGEFREQS.map((freq) => (
                            <SelectItem key={freq} value={freq}>
                              {freq}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </TableCell>
                    <TableCell className="text-xs text-ink-variant">
                      {entry.lastmod || "—"}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        )}
      </div>

      {/* Custom URLs */}
      <div className="glass-panel rounded-2xl p-4">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-ink">Custom URLs</h2>
          <Button variant="outline" onClick={addCustom}>
            <Plus className="w-4 h-4 mr-2" />
            Add URL
          </Button>
        </div>
        {custom.length === 0 ? (
          <p className="text-sm text-ink-variant py-4 text-center">
            No custom URLs yet.
          </p>
        ) : (
          <div className="space-y-3">
            {custom.map((item, index) => (
              <div key={index} className="flex flex-wrap gap-2">
                <Input
                  value={item.path}
                  onChange={(e) =>
                    updateCustom(index, { path: e.target.value })
                  }
                  placeholder="/blog/my-article"
                  className="flex-1 min-w-[240px]"
                />
                <Input
                  value={item.lastmod}
                  onChange={(e) =>
                    updateCustom(index, { lastmod: e.target.value })
                  }
                  placeholder="lastmod (optional, YYYY-MM-DD)"
                  className="w-64"
                />
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => removeCustom(index)}
                  className="text-express hover:text-express-deep hover:bg-express/10 shrink-0"
                  title="Remove URL"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default SitemapManager;
