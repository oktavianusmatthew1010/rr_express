import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getAPIBaseURL } from "@/lib/config";
import { htmlToPlainText } from "@/lib/html";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, GripVertical } from "lucide-react";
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

const ServicesList = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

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
      toast.error("Failed to load services");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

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
          onClick={() => navigate("/admin/services/new")}
          className="bg-navy hover:bg-navy-container text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Service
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
                  onClick={() => navigate(`/admin/services/${service.id}/edit`)}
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

export default ServicesList;
