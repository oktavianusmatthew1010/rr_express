import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Save,
  Play,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface AutoBlogConfig {
  enabled: boolean;
  frequency_days: number;
  topics: string[];
  audience: string;
  focus: string;
  cta: string;
  author: string;
  auto_publish: boolean;
  model: string;
  ai_image: boolean;
  image_model: string;
}

interface AutoBlogState {
  last_run_at?: string | null;
  next_topic_index?: number;
  last_status?: string | null;
  last_message?: string | null;
  last_article_id?: number | null;
  next_run_at?: string | null;
}

const emptyConfig: AutoBlogConfig = {
  enabled: false,
  frequency_days: 7,
  topics: [],
  audience: "",
  focus: "",
  cta: "",
  author: "",
  auto_publish: false,
  model: "",
  ai_image: false,
  image_model: "gpt-image-2",
};

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const AutoBlogSettings = () => {
  const [config, setConfig] = useState<AutoBlogConfig>(emptyConfig);
  const [state, setState] = useState<AutoBlogState>({});
  const [topicsText, setTopicsText] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [running, setRunning] = useState(false);
  const [runTopic, setRunTopic] = useState("");

  const loadSettings = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/auto_blog/settings`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      const nextConfig: AutoBlogConfig = { ...emptyConfig, ...(result?.config || {}) };
      nextConfig.topics = Array.isArray(nextConfig.topics) ? nextConfig.topics : [];
      setConfig(nextConfig);
      setTopicsText(nextConfig.topics.join("\n"));
      setState(result?.state || {});
    } catch (err) {
      console.error("Failed to fetch auto blog settings:", err);
      toast.error("Failed to load auto blog settings");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const topics = topicsText
        .split(/\r?\n/)
        .map((topic) => topic.trim())
        .filter(Boolean);
      const payload: AutoBlogConfig = { ...config, topics };
      const response = await fetch(`${getAPIBaseURL()}/api/v1/auto_blog/settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        throw new Error(`Failed to save settings: ${response.status}`);
      }
      const result = await response.json();
      const nextConfig: AutoBlogConfig = { ...emptyConfig, ...(result?.config || {}) };
      setConfig(nextConfig);
      setTopicsText((nextConfig.topics || []).join("\n"));
      setState(result?.state || {});
      toast.success("Auto blog settings saved");
    } catch (err) {
      toast.error("Failed to save auto blog settings");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleRunNow = async () => {
    if (
      !confirm(
        "Generate one article now? This runs the AI generation immediately."
      )
    ) {
      return;
    }
    setRunning(true);
    try {
      const topic = runTopic.trim();
      const response = await fetch(`${getAPIBaseURL()}/api/v1/auto_blog/run`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(topic ? { topic } : {}),
      });
      if (!response.ok) {
        let detail = `Failed to run: ${response.status}`;
        try {
          const errorBody = await response.json();
          if (errorBody?.detail) detail = String(errorBody.detail);
        } catch {
          // ignore non-JSON error bodies
        }
        throw new Error(detail);
      }
      const result = await response.json();
      const title =
        result?.title || result?.article?.title || result?.message || "Article generated";
      toast.success(String(title));
      setRunTopic("");
      loadSettings();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to run auto blog");
      console.error(err);
    } finally {
      setRunning(false);
    }
  };

  const statusOk = state.last_status === "success" || state.last_status === "ok";

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Auto Blog</h1>
          <p className="text-ink-variant text-sm mt-1">
            Configure the automated blog generator and trigger a run
          </p>
        </div>
        <Button variant="outline" onClick={loadSettings} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Status (read-only) */}
      <div className="glass-panel rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-semibold text-ink mb-4">Last run status</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-variant/70">Status</p>
            <div className="flex items-center gap-2 mt-1">
              {statusOk ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              ) : state.last_status ? (
                <XCircle className="w-4 h-4 text-express" />
              ) : (
                <Clock className="w-4 h-4 text-ink-variant/70" />
              )}
              <span className="text-sm font-medium text-ink">
                {state.last_status || "Never run"}
              </span>
            </div>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-variant/70">Last run</p>
            <p className="text-sm text-ink mt-1">
              {formatDate(state.last_run_at)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-variant/70">Next run</p>
            <p className="text-sm text-ink mt-1">
              {formatDate(state.next_run_at)}
            </p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-wide text-ink-variant/70">
              Next topic index
            </p>
            <p className="text-sm text-ink mt-1">
              {state.next_topic_index ?? 0}
            </p>
          </div>
        </div>
        {state.last_message && (
          <p className="text-sm text-ink-variant mt-4 break-words">
            {state.last_message}
          </p>
        )}
        {state.last_article_id != null && (
          <p className="text-sm text-ink-variant mt-1">
            Last article ID: {state.last_article_id}
          </p>
        )}
      </div>

      {/* Run now */}
      <div className="glass-panel rounded-2xl p-6 mb-6">
        <h2 className="text-lg font-semibold text-ink mb-4">Run now</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[240px]">
            <label className="block text-sm font-medium text-ink mb-1">
              Optional topic (leave empty to use the next topic in rotation)
            </label>
            <Input
              value={runTopic}
              onChange={(e) => setRunTopic(e.target.value)}
              placeholder="e.g. How AI chatbots improve customer support"
            />
          </div>
          <Button
            onClick={handleRunNow}
            disabled={running}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Play className="w-4 h-4 mr-2" />
            {running ? "Generating..." : "Run now"}
          </Button>
        </div>
      </div>

      {/* Config form */}
      {loading ? (
        <div className="glass-panel rounded-2xl p-6 animate-pulse">
          <div className="h-6 w-40 bg-periwinkle-deep rounded mb-4" />
          <div className="h-40 w-full bg-periwinkle rounded" />
        </div>
      ) : (
        <div className="glass-panel rounded-2xl p-6">
          <h2 className="text-lg font-semibold text-ink mb-4">Configuration</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center gap-3">
              <Switch
                checked={config.enabled}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, enabled: checked })
                }
              />
              <label className="text-sm font-medium text-ink">Enabled</label>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Frequency (days)
              </label>
              <Input
                type="number"
                min={1}
                max={90}
                value={config.frequency_days}
                onChange={(e) =>
                  setConfig({
                    ...config,
                    frequency_days: Number(e.target.value) || 1,
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Topics (one per line)
              </label>
              <Textarea
                value={topicsText}
                onChange={(e) => setTopicsText(e.target.value)}
                placeholder={"AI chatbots for retail\nOdoo ERP implementation tips"}
                rows={5}
                className="font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Audience
              </label>
              <Input
                value={config.audience}
                onChange={(e) =>
                  setConfig({ ...config, audience: e.target.value })
                }
                placeholder="e.g. Indonesian SME owners"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Focus
              </label>
              <Input
                value={config.focus}
                onChange={(e) => setConfig({ ...config, focus: e.target.value })}
                placeholder="e.g. practical ROI"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Call to action
              </label>
              <Input
                value={config.cta}
                onChange={(e) => setConfig({ ...config, cta: e.target.value })}
                placeholder="e.g. Book a free consultation"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Author
              </label>
              <Input
                value={config.author}
                onChange={(e) => setConfig({ ...config, author: e.target.value })}
                placeholder="Author name"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Model
              </label>
              <Input
                value={config.model}
                onChange={(e) => setConfig({ ...config, model: e.target.value })}
                placeholder="e.g. gpt-4o"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Image model
              </label>
              <Input
                value={config.image_model}
                onChange={(e) =>
                  setConfig({ ...config, image_model: e.target.value })
                }
                placeholder="gpt-image-2"
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={config.auto_publish}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, auto_publish: checked })
                }
              />
              <label className="text-sm font-medium text-ink">
                Auto publish
              </label>
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={config.ai_image}
                onCheckedChange={(checked) =>
                  setConfig({ ...config, ai_image: checked })
                }
              />
              <label className="text-sm font-medium text-ink">
                Generate AI image
              </label>
            </div>
          </div>
          <div className="flex gap-3 mt-6">
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-navy hover:bg-navy-container text-white"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AutoBlogSettings;
