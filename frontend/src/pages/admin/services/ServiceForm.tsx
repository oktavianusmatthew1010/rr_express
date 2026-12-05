import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import ImagePickerField from "@/components/admin/ImagePickerField";
import HtmlEditor from "@/components/admin/HtmlEditor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Plus, Save, X, Trash2 } from "lucide-react";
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

const iconOptions = [
  "Brain", "Cpu", "Settings", "Code", "BarChart3", "Zap",
  "Shield", "Globe", "Database", "Cloud", "Layers", "Terminal",
];

const ServiceForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState(emptyService);
  const [featureItems, setFeatureItems] = useState<string[]>([""]);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!id) return;

    const fetchService = async () => {
      try {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services/${id}`);
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const service: Service = await response.json();
        const parsedFeatures = parseFeatureItems(service.features || "");
        setFeatureItems(parsedFeatures.length > 0 ? parsedFeatures : [""]);
        setFormData({
          title: service.title || "",
          description: service.description || "",
          icon: service.icon || "Brain",
          features: service.features || "",
          image_url: service.image_url || "",
          sort_order: service.sort_order || 0,
          is_active: service.is_active !== false,
        });
      } catch (err) {
        toast.error("Failed to load service");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchService();
  }, [id]);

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

  const handleSubmit = async () => {
    setSaving(true);
    try {
      const features = buildFeaturesValue(featureItems);

      if (isEditing) {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services/${id}`, {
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
      } else {
        const response = await fetch(`${getAPIBaseURL()}/api/v1/entities/services`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            ...formData,
            features,
            sort_order: formData.sort_order || 1,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to create service: ${response.status}`);
        }

        toast.success("Service created successfully!");
      }

      navigate("/admin/services");
    } catch (err) {
      toast.error(isEditing ? "Failed to update service" : "Failed to create service");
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
          {isEditing ? "Edit Service" : "Add Service"}
        </h1>
        <p className="text-ink-variant text-sm mt-1">
          {isEditing ? "Update this service offering" : "Create a new service offering"}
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
            onClick={handleSubmit}
            disabled={saving || !formData.title}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : isEditing ? "Update" : "Create"}
          </Button>
          <Button variant="outline" onClick={() => navigate("/admin/services")}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ServiceForm;
