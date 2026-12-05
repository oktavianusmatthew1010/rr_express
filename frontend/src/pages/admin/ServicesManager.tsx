import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import {
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  GripVertical,
} from "lucide-react";
import { toast } from "sonner";

interface Service {
  id: number;
  title: string;
  description: string;
  icon: string;
  features: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

const emptyService: Omit<Service, "id"> = {
  title: "",
  description: "",
  icon: "Brain",
  features: "",
  image_url: "",
  sort_order: 0,
  is_active: true,
};

const parseFeatureItems = (features: string) =>
  (features || "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

const buildFeaturesValue = (items: string[]) =>
  items
    .map((item) => item.trim())
    .filter(Boolean)
    .join(", ");

const ServicesManager = () => {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Service | null>(null);
  const [creating, setCreating] = useState(false);
  const [formData, setFormData] = useState(emptyService);
  const [featureItems, setFeatureItems] = useState<string[]>([""]);
  const [saving, setSaving] = useState(false);

  const fetchServices = async () => {
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services?sort=sort_order&limit=50`);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setServices(result?.items || []);
    } catch (err) {
      console.error("Failed to fetch services:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const handleCreate = async () => {
    setSaving(true);
    try {
      const features = buildFeaturesValue(featureItems);
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          features,
          sort_order: services.length + 1,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to create service: ${response.status}`);
      }

      toast.success("Service created successfully!");
      setCreating(false);
      setFormData(emptyService);
      fetchServices();
    } catch (err) {
      toast.error("Failed to create service");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async () => {
    if (!editing) return;
    setSaving(true);
    try {
      const features = buildFeaturesValue(featureItems);
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services/${editing.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          features,
          updated_at: new Date().toISOString(),
        }),
      });

      if (!response.ok) {
        throw new Error(`Failed to update service: ${response.status}`);
      }

      toast.success("Service updated successfully!");
      setEditing(null);
      setFormData(emptyService);
      fetchServices();
    } catch (err) {
      toast.error("Failed to update service");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services/${id}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error(`Failed to delete service: ${response.status}`);
      }

      toast.success("Service deleted");
      fetchServices();
    } catch (err) {
      toast.error("Failed to delete service");
      console.error(err);
    }
  };

  const startEdit = (service: Service) => {
    setEditing(service);
    setCreating(false);
    setFeatureItems(parseFeatureItems(service.features).length > 0 ? parseFeatureItems(service.features) : [""]);
    setFormData({
      title: service.title,
      description: service.description,
      icon: service.icon || "Brain",
      features: service.features || "",
      image_url: service.image_url || "",
      sort_order: service.sort_order || 0,
      is_active: service.is_active !== false,
    });
  };

  const startCreate = () => {
    setCreating(true);
    setEditing(null);
    setFormData(emptyService);
    setFeatureItems([""]);
  };

  const cancelForm = () => {
    setCreating(false);
    setEditing(null);
    setFormData(emptyService);
    setFeatureItems([""]);
  };

  const updateFeatureItem = (index: number, value: string) => {
    setFeatureItems((current) =>
      current.map((item, itemIndex) => (itemIndex === index ? value : item))
    );
  };

  const addFeatureItem = () => {
    setFeatureItems((current) => [...current, ""]);
  };

  const removeFeatureItem = (index: number) => {
    setFeatureItems((current) => {
      if (current.length === 1) {
        return [""];
      }

      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const iconOptions = [
    "Brain", "Cpu", "Settings", "Code", "BarChart3", "Zap",
    "Shield", "Globe", "Database", "Cloud", "Layers", "Terminal",
  ];

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Services</h1>
          <p className="text-ink-variant text-sm mt-1">
            Manage your service offerings
          </p>
        </div>
        <Button
          onClick={startCreate}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service
        </Button>
      </div>

      {/* Form */}
      {(creating || editing) && (
        <div className="glass-panel rounded-2xl p-6 mb-6">
          <h2 className="text-lg font-semibold text-ink mb-4">
            {creating ? "New Service" : "Edit Service"}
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
                placeholder="Service title"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-ink mb-1">
                Icon
              </label>
              <div className="flex flex-wrap gap-2">
                {iconOptions.map((icon) => (
                  <button
                    key={icon}
                    onClick={() => setFormData({ ...formData, icon })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                      formData.icon === icon
                        ? "bg-navy text-white border-navy"
                        : "bg-white text-ink-variant border-hairline-variant hover:border-navy-dim"
                    }`}
                  >
                    {icon}
                  </button>
                ))}
              </div>
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Description
              </label>
              <HtmlEditor
                value={formData.description}
                onChange={(description) => setFormData({ ...formData, description })}
                placeholder="Service description"
                minHeightClassName="min-h-[140px]"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-ink mb-1">
                Features
              </label>
              <div className="space-y-3 rounded-xl border border-hairline-variant/60 bg-periwinkle p-3">
                {featureItems.map((item, index) => (
                  <div key={index} className="flex gap-2">
                    <Input
                      value={item}
                      onChange={(e) => updateFeatureItem(index, e.target.value)}
                      placeholder={`Feature ${index + 1}`}
                      className="bg-white"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="icon"
                      onClick={() => removeFeatureItem(index)}
                      className="shrink-0"
                      title="Remove feature"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  onClick={addFeatureItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Feature
                </Button>
              </div>
            </div>
            <div className="md:col-span-2">
              <ImagePickerField
                label="Service Image"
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
      ) : services.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-ink-variant">No services yet. Create your first one!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {services.map((service) => (
            <div
              key={service.id}
              className="glass-panel rounded-2xl p-4 flex items-center gap-4 hover:shadow-lg transition-shadow"
            >
              <GripVertical className="w-5 h-5 text-hairline-variant flex-shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-medium text-ink truncate">
                    {service.title}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant">
                    {service.icon}
                  </span>
                  {!service.is_active && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">
                      Inactive
                    </span>
                  )}
                </div>
                <p className="text-ink-variant text-sm truncate mt-0.5">
                  {htmlToPlainText(service.description)}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => startEdit(service)}
                >
                  <Pencil className="w-3.5 h-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(service.id)}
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

export default ServicesManager;
