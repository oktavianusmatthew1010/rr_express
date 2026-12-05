import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { client } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Save, RefreshCw, Globe, Phone, Mail, MapPin } from "lucide-react";
import { toast } from "sonner";

interface Setting {
  id: number;
  setting_key: string;
  setting_value: string;
  setting_group: string;
}

const settingLabels: Record<string, { label: string; icon: React.ElementType; placeholder: string }> = {
  company_name: { label: "Company Name", icon: Globe, placeholder: "RR Express" },
  company_tagline: { label: "Tagline", icon: Globe, placeholder: "AI Solutions & Odoo ERP Services" },
  company_email: { label: "Email", icon: Mail, placeholder: "info@rrexpress.com" },
  company_phone: { label: "Phone", icon: Phone, placeholder: "+1 (555) 123-4567" },
  company_address: { label: "Address", icon: MapPin, placeholder: "123 Innovation Drive" },
  company_whatsapp: { label: "WhatsApp", icon: Phone, placeholder: "+1 (555) 123-4567" },
  linkedin_url: { label: "LinkedIn URL", icon: Globe, placeholder: "https://linkedin.com/company/..." },
  twitter_url: { label: "Twitter/X URL", icon: Globe, placeholder: "https://twitter.com/..." },
  github_url: { label: "GitHub URL", icon: Globe, placeholder: "https://github.com/..." },
};

const SiteSettings = () => {
  const [settings, setSettings] = useState<Setting[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [formValues, setFormValues] = useState<Record<string, string>>({});

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const res = await client.entities.site_settings.query({
        limit: 50,
      });
      const items: Setting[] = res?.data?.items || [];
      setSettings(items);
      const values: Record<string, string> = {};
      items.forEach((s) => {
        values[s.setting_key] = s.setting_value;
      });
      setFormValues(values);
    } catch (err) {
      console.error("Failed to fetch settings:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      const promises = settings.map((setting) => {
        const newValue = formValues[setting.setting_key];
        if (newValue !== setting.setting_value) {
          return client.entities.site_settings.update({
            id: String(setting.id),
            data: {
              setting_value: newValue,
              updated_at: new Date().toISOString(),
            },
          });
        }
        return Promise.resolve();
      });
      await Promise.all(promises);
      toast.success("Settings saved successfully!");
      fetchSettings();
    } catch (err) {
      toast.error("Failed to save settings");
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const groups = [
    { key: "general", label: "General", keys: ["company_name", "company_tagline"] },
    { key: "contact", label: "Contact Information", keys: ["company_email", "company_phone", "company_address", "company_whatsapp"] },
    { key: "social", label: "Social Media", keys: ["linkedin_url", "twitter_url", "github_url"] },
  ];

  if (loading) {
    return (
      <div>
        <SEO noindex />
        <h1 className="text-2xl font-bold text-ink mb-6">Site Settings</h1>
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="glass-panel rounded-2xl p-6 animate-pulse">
              <div className="h-5 w-32 bg-periwinkle-deep rounded mb-4" />
              <div className="space-y-3">
                <div className="h-10 bg-periwinkle rounded" />
                <div className="h-10 bg-periwinkle rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Site Settings</h1>
          <p className="text-ink-variant text-sm mt-1">
            Manage your website contact information and social links
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={fetchSettings}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button
            onClick={handleSave}
            disabled={saving}
            className="bg-navy hover:bg-navy-container text-white"
          >
            <Save className="w-4 h-4 mr-2" />
            {saving ? "Saving..." : "Save All"}
          </Button>
        </div>
      </div>

      <div className="space-y-6">
        {groups.map((group) => (
          <div
            key={group.key}
            className="glass-panel rounded-2xl p-6"
          >
            <h2 className="text-lg font-semibold text-ink mb-4">
              {group.label}
            </h2>
            <div className="space-y-4">
              {group.keys.map((key) => {
                const meta = settingLabels[key];
                if (!meta) return null;
                const IconComp = meta.icon;
                return (
                  <div key={key}>
                    <label className="block text-sm font-medium text-ink mb-1 flex items-center gap-2">
                      <IconComp className="w-4 h-4 text-ink-variant/70" />
                      {meta.label}
                    </label>
                    <Input
                      value={formValues[key] || ""}
                      onChange={(e) =>
                        setFormValues({ ...formValues, [key]: e.target.value })
                      }
                      placeholder={meta.placeholder}
                    />
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SiteSettings;