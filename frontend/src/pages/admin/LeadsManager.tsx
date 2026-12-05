import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { KeyRound, RefreshCw, Mail, MessageCircle, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

const STORAGE_KEY = "leads_api_key";
const ALL_SERVICES = "__all__";

interface LeadSummary {
  statuses?: Record<string, number>;
  emails_sent?: number;
  whatsapp_sent?: number;
  sent_today?: number;
  daily_limit?: number;
  due_now?: number;
  needs_action?: number;
  upcoming_meetings?: number;
  job?: { running?: boolean; started_at?: string | null; finished_at?: string | null };
  by_service?: Array<Record<string, unknown>>;
}

interface Lead {
  id?: number;
  company?: string;
  contact_name?: string;
  title?: string;
  email?: string;
  phone?: string;
  city?: string;
  industry?: string;
  country?: string;
  status?: string;
  service_name?: string;
  campaign_name?: string;
  emails_sent?: number;
  whatsapp_sent?: number;
  last_reply?: string | null;
  updated_at?: string | null;
}

interface LeadService {
  id: number;
  name: string;
  active?: boolean;
  [key: string]: unknown;
}

const LeadsManager = () => {
  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem(STORAGE_KEY) || ""
  );
  const [summary, setSummary] = useState<LeadSummary | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [services, setServices] = useState<LeadService[]>([]);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState(ALL_SERVICES);

  const buildHeaders = () => {
    const headers: Record<string, string> = {};
    if (apiKey.trim()) headers["X-Leads-Key"] = apiKey.trim();
    return headers;
  };

  const load = async () => {
    setLoading(true);
    setAuthError(false);
    try {
      const params = new URLSearchParams();
      if (statusFilter && statusFilter !== "all") params.set("status", statusFilter);
      if (search.trim()) params.set("q", search.trim());
      if (serviceFilter && serviceFilter !== ALL_SERVICES) {
        params.set("service_id", serviceFilter);
      }
      const listQuery = params.toString();

      const [summaryRes, listRes, servicesRes] = await Promise.all([
        fetch(`${getAPIBaseURL()}/api/v1/leads/summary`, { headers: buildHeaders() }),
        fetch(
          `${getAPIBaseURL()}/api/v1/leads/list${listQuery ? `?${listQuery}` : ""}`,
          { headers: buildHeaders() }
        ),
        fetch(`${getAPIBaseURL()}/api/v1/leads/services`, { headers: buildHeaders() }),
      ]);

      if (
        summaryRes.status === 401 ||
        summaryRes.status === 403 ||
        listRes.status === 401 ||
        listRes.status === 403 ||
        servicesRes.status === 401 ||
        servicesRes.status === 403
      ) {
        setAuthError(true);
        setSummary(null);
        setLeads([]);
        setServices([]);
        return;
      }

      if (!summaryRes.ok || !listRes.ok || !servicesRes.ok) {
        throw new Error("Request failed");
      }

      const [summaryData, listData, servicesData] = await Promise.all([
        summaryRes.json(),
        listRes.json(),
        servicesRes.json(),
      ]);

      setSummary(summaryData || null);
      setLeads(Array.isArray(listData) ? listData : []);
      setServices(Array.isArray(servicesData) ? servicesData : []);
    } catch (err) {
      console.error("Failed to load leads:", err);
      toast.error("Failed to load leads");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const saveKey = () => {
    localStorage.setItem(STORAGE_KEY, apiKey.trim());
    toast.success("Leads API key saved");
    load();
  };

  const summaryCards = summary
    ? [
        { label: "Emails sent", value: summary.emails_sent ?? 0, icon: Mail },
        {
          label: "WhatsApp sent",
          value: summary.whatsapp_sent ?? 0,
          icon: MessageCircle,
        },
        {
          label: "Sent today",
          value: `${summary.sent_today ?? 0} / ${summary.daily_limit ?? 0}`,
          icon: Mail,
        },
        { label: "Due now", value: summary.due_now ?? 0, icon: Mail },
        { label: "Needs action", value: summary.needs_action ?? 0, icon: AlertTriangle },
        { label: "Upcoming meetings", value: summary.upcoming_meetings ?? 0, icon: Mail },
      ]
    : [];

  const statusCounts = summary?.statuses ? Object.entries(summary.statuses) : [];

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Leads</h1>
          <p className="text-ink-variant text-sm mt-1">
            Read-only view of the Indonesia lead engine
          </p>
        </div>
        <Button variant="outline" onClick={load} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* API key */}
      <div className="glass-panel rounded-2xl p-4 mb-6">
        <label className="block text-sm font-medium text-ink mb-1">
          <KeyRound className="w-4 h-4 inline-block mr-1 -mt-0.5" />
          Leads API key
        </label>
        <div className="flex flex-wrap gap-2">
          <Input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="Paste the X-Leads-Key value"
            className="flex-1 min-w-[240px]"
          />
          <Button onClick={saveKey} className="bg-navy hover:bg-navy-container text-white">
            Save key
          </Button>
        </div>
        <p className="text-xs text-ink-variant/70 mt-1">
          Stored locally in your browser and sent as the X-Leads-Key header.
        </p>
      </div>

      {authError && (
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-800">
              Access denied by the lead engine.
            </p>
            <p className="text-sm text-amber-700 mt-0.5">
              Enter a valid Leads API key above, or sign in as an admin, then
              refresh.
            </p>
          </div>
        </div>
      )}

      {/* Summary */}
      {!authError && (
        <div className="mb-6">
          {loading ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div
                  key={i}
                  className="glass-panel rounded-2xl p-4 animate-pulse"
                >
                  <div className="h-8 w-12 bg-periwinkle-deep rounded mb-2" />
                  <div className="h-4 w-20 bg-periwinkle rounded" />
                </div>
              ))}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                {summaryCards.map((card) => (
                  <div
                    key={card.label}
                    className="glass-panel rounded-2xl p-4"
                  >
                    <div className="text-2xl font-bold text-ink">
                      {card.value}
                    </div>
                    <div className="text-ink-variant text-xs mt-1">
                      {card.label}
                    </div>
                  </div>
                ))}
              </div>

              {statusCounts.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-4">
                  {statusCounts.map(([label, count]) => (
                    <span
                      key={label}
                      className="text-xs px-3 py-1 rounded-full bg-periwinkle-deep text-ink-variant"
                    >
                      {label}: <span className="font-semibold">{count}</span>
                    </span>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Filters */}
      {!authError && (
        <div className="glass-panel rounded-2xl p-4 mb-6 flex flex-wrap items-end gap-3">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-sm font-medium text-ink mb-1">
              Search
            </label>
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") load();
              }}
              placeholder="Company, name, email, city, phone"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Status
            </label>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All statuses</SelectItem>
                {statusCounts.map(([label]) => (
                  <SelectItem key={label} value={label}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium text-ink mb-1">
              Service
            </label>
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={ALL_SERVICES}>All services</SelectItem>
                {services.map((service) => (
                  <SelectItem key={service.id} value={String(service.id)}>
                    {service.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button onClick={load} disabled={loading}>
            Apply
          </Button>
        </div>
      )}

      {/* Leads table */}
      {!authError && (
        <div className="glass-panel rounded-2xl mb-6 overflow-hidden">
          <div className="px-4 py-3 border-b border-hairline-variant">
            <h2 className="text-lg font-semibold text-ink">
              Leads ({leads.length})
            </h2>
          </div>
          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-10 bg-periwinkle rounded animate-pulse" />
              ))}
            </div>
          ) : leads.length === 0 ? (
            <div className="p-12 text-center text-ink-variant">
              No leads found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Company</TableHead>
                  <TableHead>Contact</TableHead>
                  <TableHead>Email / Phone</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Sent</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {leads.map((lead, index) => (
                  <TableRow key={lead.id ?? index}>
                    <TableCell className="font-medium text-ink">
                      {lead.company || "—"}
                    </TableCell>
                    <TableCell className="text-ink-variant">
                      {lead.contact_name || "—"}
                      {lead.title ? (
                        <span className="block text-xs text-ink-variant/70">
                          {lead.title}
                        </span>
                      ) : null}
                    </TableCell>
                    <TableCell className="text-ink-variant">
                      {lead.email && (
                        <span className="block text-xs">{lead.email}</span>
                      )}
                      {lead.phone && (
                        <span className="block text-xs text-ink-variant/70">
                          {lead.phone}
                        </span>
                      )}
                      {!lead.email && !lead.phone && "—"}
                    </TableCell>
                    <TableCell className="text-ink-variant">
                      {lead.city || "—"}
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant">
                        {lead.status || "—"}
                      </span>
                    </TableCell>
                    <TableCell className="text-ink-variant">
                      {lead.service_name || "—"}
                    </TableCell>
                    <TableCell className="text-xs text-ink-variant">
                      {lead.emails_sent ?? 0} email / {lead.whatsapp_sent ?? 0} WA
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
      )}

      {/* Services */}
      {!authError && services.length > 0 && (
        <div className="glass-panel rounded-2xl p-4">
          <h2 className="text-lg font-semibold text-ink mb-3">Services</h2>
          <div className="flex flex-wrap gap-2">
            {services.map((service) => (
              <span
                key={service.id}
                className={`text-xs px-3 py-1 rounded-full ${
                  service.active === false
                    ? "bg-periwinkle-deep text-ink-variant/70"
                    : "bg-navy-fixed text-express"
                }`}
              >
                {service.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default LeadsManager;
