import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { resolveMediaUrl } from "@/lib/media";
import ImagePickerField from "@/components/admin/ImagePickerField";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  GripVertical,
  Timer,
} from "lucide-react";
import { toast } from "sonner";

interface HeroSlide {
  id: number;
  badge?: string | null;
  title: string;
  highlight?: string | null;
  subtitle?: string | null;
  bullets?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cta2_label?: string | null;
  cta2_url?: string | null;
  image_url?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
}

interface SlideForm {
  badge: string;
  title: string;
  highlight: string;
  subtitle: string;
  cta_label: string;
  cta_url: string;
  cta2_label: string;
  cta2_url: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

const emptySlide: SlideForm = {
  badge: "",
  title: "",
  highlight: "",
  subtitle: "",
  cta_label: "",
  cta_url: "",
  cta2_label: "",
  cta2_url: "",
  image_url: "",
  sort_order: 0,
  is_active: true,
};

const parseBullets = (bullets?: string | null): string[] => {
  const raw = (bullets || "").trim();
  if (!raw) return [""];
  const parts = raw.includes("\n") ? raw.split(/\r?\n/) : raw.split(",");
  const items = parts.map((part) => part.trim()).filter(Boolean);
  return items.length > 0 ? items : [""];
};

const buildBullets = (items: string[]) =>
  items
    .map((item) => item.trim())
    .filter(Boolean)
    .join("\n");

const toForm = (slide: HeroSlide): SlideForm => ({
  badge: slide.badge || "",
  title: slide.title || "",
  highlight: slide.highlight || "",
  subtitle: slide.subtitle || "",
  cta_label: slide.cta_label || "",
  cta_url: slide.cta_url || "",
  cta2_label: slide.cta2_label || "",
  cta2_url: slide.cta2_url || "",
  image_url: slide.image_url || "",
  sort_order: slide.sort_order ?? 0,
  is_active: slide.is_active !== false,
});

const HeroSlidesManager = () => {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<HeroSlide | null>(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState<SlideForm>(emptySlide);
  const [bulletItems, setBulletItems] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);

  const [intervalSeconds, setIntervalSeconds] = useState(6);
  const [savingSettings, setSavingSettings] = useState(false);

  const fetchSlides = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/hero_slides`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setSlides(result?.items || []);
    } catch (err) {
      console.error("Failed to fetch hero slides:", err);
      toast.error("Failed to load hero slides");
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/hero_slides/settings`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      if (typeof result?.interval_seconds === "number") {
        setIntervalSeconds(result.interval_seconds);
      }
    } catch (err) {
      console.error("Failed to fetch slider settings:", err);
    }
  };

  useEffect(() => {
    fetchSlides();
    fetchSettings();
  }, []);

  const buildPayload = () => ({
    badge: formData.badge || null,
    title: formData.title,
    highlight: formData.highlight || null,
    subtitle: formData.subtitle || null,
    bullets: buildBullets(bulletItems) || null,
    cta_label: formData.cta_label || null,
    cta_url: formData.cta_url || null,
    cta2_label: formData.cta2_label || null,
    cta2_url: formData.cta2_url || null,
    image_url: formData.image_url || null,
    sort_order: formData.sort_order,
    is_active: formData.is_active,
  });

  const handleCreate = async () => {
    setSaving(true);
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/hero_slides`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to create slide: ${response.status}`);
      }
      toast.success("Hero slide created successfully!");
      cancelForm();
      fetchSlides();
    } catch (err) {
      toast.error("Failed to create hero slide");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/hero_slides/${editing.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(buildPayload()),
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to update slide: ${response.status}`);
      }
      toast.success("Hero slide updated successfully!");
      cancelForm();
      fetchSlides();
    } catch (err) {
      toast.error("Failed to update hero slide");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this hero slide?")) return;
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/hero_slides/${id}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        throw new Error(`Failed to delete slide: ${response.status}`);
      }
      toast.success("Hero slide deleted");
      fetchSlides();
    } catch (err) {
      toast.error("Failed to delete hero slide");
      console.error(err);
    }
  };

  const startEdit = (slide: HeroSlide) => {
    setEditing(slide);
    setCreating(false);
    setFormData(toForm(slide));
    setBulletItems(parseBullets(slide.bullets));
  };

  const startCreate = () => {
    setCreating(true);
    setEditing(null);
    setFormData({ ...emptySlide, sort_order: slides.length + 1 });
    setBulletItems([""]);
  };

  const cancelForm = () => {
    setCreating(false);
    setEditing(null);
    setFormData(emptySlide);
    setBulletItems([""]);
  };

  const updateBulletItem = (index: number, value: string) => {
    setBulletItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item))
    );
  };

  const addBulletItem = () => setBulletItems((current) => [...current, ""]);

  const removeBulletItem = (index: number) => {
    setBulletItems((current) => {
      if (current.length === 1) return [""];
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    try {
      const clamped = Math.min(30, Math.max(2, Number(intervalSeconds) || 6));
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/hero_slides/settings`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ interval_seconds: clamped }),
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to save settings: ${response.status}`);
      }
      const result = await response.json();
      if (typeof result?.interval_seconds === "number") {
        setIntervalSeconds(result.interval_seconds);
      }
      toast.success("Slider settings saved");
    } catch (err) {
      toast.error("Failed to save slider settings");
      console.error(err);
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Hero Slides</h1>
          <p className="text-ink-variant text-sm mt-1">
            Manage the homepage hero carousel slides
          </p>
        </div>
        <Button
          onClick={startCreate}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Slide
        </Button>
      </div>

      {/* Settings */}
      <div className="glass-panel rounded-2xl p-4 mb-6 flex flex-wrap items-end gap-4">
        <div>
          <label className="block text-sm font-medium text-ink mb-1">
            <Timer className="w-4 h-4 inline-block mr-1 -mt-0.5" />
            Autoplay interval (seconds)
          </label>
          <Input
            type="number"
            min={2}
            max={30}
            value={intervalSeconds}
            onChange={(e) => setIntervalSeconds(Number(e.target.value))}
            className="w-40"
          />
          <p className="text-xs text-ink-variant/70 mt-1">Between 2 and 30 seconds</p>
        </div>
        <Button
          variant="outline"
          onClick={saveSettings}
          disabled={savingSettings}
        >
          <Save className="w-4 h-4 mr-2" />
          {savingSettings ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      {/* Form */}
      {(creating || editing) && (
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-ink mb-4">
            {creating ? "New Hero Slide" : "Edit Hero Slide"}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Badge
              </label>
              <Input
                value={formData.badge}
                onChange={(e) =>
                  setFormData({ ...formData, badge: e.target.value })
                }
                placeholder="e.g. AI Solutions"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Title
              </label>
              <Input
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
                placeholder="Slide title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Highlight
              </label>
              <Input
                value={formData.highlight}
                onChange={(e) =>
                  setFormData({ ...formData, highlight: e.target.value })
                }
                placeholder="Highlighted word in title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Sort order
              </label>
              <Input
                type="number"
                value={formData.sort_order}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    sort_order: Number(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Subtitle
              </label>
              <Textarea
                value={formData.subtitle}
                onChange={(e) =>
                  setFormData({ ...formData, subtitle: e.target.value })
                }
                placeholder="Short supporting text"
                rows={3}
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Bullets
              </label>
              <div className="space-y-3 rounded-xl border border-hairline-variant bg-periwinkle/50 p-3">
                {bulletItems.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={item}
                      onChange={(e) => updateBulletItem(index, e.target.value)}
                      placeholder={`Bullet ${index + 1}`}
                      className="bg-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeBulletItem(index)}
                      className="shrink-0"
                      title="Remove bullet"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addBulletItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Bullet
                </Button>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Primary CTA label
              </label>
              <Input
                value={formData.cta_label}
                onChange={(e) =>
                  setFormData({ ...formData, cta_label: e.target.value })
                }
                placeholder="e.g. Get Started"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Primary CTA URL
              </label>
              <Input
                value={formData.cta_url}
                onChange={(e) =>
                  setFormData({ ...formData, cta_url: e.target.value })
                }
                placeholder="/contact"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Secondary CTA label
              </label>
              <Input
                value={formData.cta2_label}
                onChange={(e) =>
                  setFormData({ ...formData, cta2_label: e.target.value })
                }
                placeholder="e.g. Learn More"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Secondary CTA URL
              </label>
              <Input
                value={formData.cta2_url}
                onChange={(e) =>
                  setFormData({ ...formData, cta2_url: e.target.value })
                }
                placeholder="/services"
              />
            </div>
            <div className="md:col-span-2">
              <ImagePickerField
                label="Slide Image"
                value={formData.image_url}
                onChange={(image_url) =>
                  setFormData({ ...formData, image_url })
                }
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                checked={formData.is_active}
                onCheckedChange={(checked) =>
                  setFormData({ ...formData, is_active: checked })
                }
              />
              <label className="text-sm font-medium text-ink">Active</label>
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
      ) : slides.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-ink-variant">
            No hero slides yet. Create your first one!
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {slides.map((slide) => (
            <div
              key={slide.id}
              className="glass-panel rounded-2xl p-4 flex items-center gap-4 hover:shadow-sm transition-shadow"
            >
              <GripVertical className="w-5 h-5 text-hairline-variant flex-shrink-0" />
              {slide.image_url ? (
                <img
                  src={resolveMediaUrl(slide.image_url)}
                  alt={slide.title}
                  className="w-20 h-14 rounded-lg object-cover flex-shrink-0 border border-hairline-variant"
                />
              ) : (
                <div className="w-20 h-14 rounded-lg bg-periwinkle-deep flex-shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-ink truncate">
                    {slide.title}
                  </h3>
                  {slide.badge && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-navy-fixed text-express">
                      {slide.badge}
                    </span>
                  )}
                  <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant">
                    #{slide.sort_order ?? 0}
                  </span>
                  {slide.is_active === false && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                      Inactive
                    </span>
                  )}
                </div>
                {slide.subtitle && (
                  <p className="text-ink-variant text-sm truncate mt-0.5">
                    {slide.subtitle}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(slide)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(slide.id)}
                  className="text-express hover:text-express-deep hover:bg-express/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroSlidesManager;
