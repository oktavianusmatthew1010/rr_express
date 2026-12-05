import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { client } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Mail,
  Phone,
  Trash2,
  Eye,
  Clock,
  CheckCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

interface ContactMessage {
  id: number;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  service_interest: string;
  is_read: boolean;
  created_at: string;
}

const ContactMessages = () => {
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ContactMessage | null>(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const res = await client.entities.contact_messages.query({
        sort: "-created_at",
        limit: 50,
      });
      setMessages(res?.data?.items || []);
    } catch (err) {
      console.error("Failed to fetch messages:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const markAsRead = async (msg: ContactMessage) => {
    try {
      await client.entities.contact_messages.update({
        id: String(msg.id),
        data: { is_read: true },
      });
      setMessages((prev) =>
        prev.map((m) => (m.id === msg.id ? { ...m, is_read: true } : m))
      );
      if (selected?.id === msg.id) {
        setSelected({ ...msg, is_read: true });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this message?")) return;
    try {
      await client.entities.contact_messages.delete({ id: String(id) });
      toast.success("Message deleted");
      if (selected?.id === id) setSelected(null);
      fetchMessages();
    } catch (err) {
      toast.error("Failed to delete message");
      console.error(err);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return dateStr;
    }
  };

  const unreadCount = messages.filter((m) => !m.is_read).length;

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">
            Contact Messages
          </h1>
          <p className="text-ink-variant text-sm mt-1">
            {unreadCount > 0
              ? `${unreadCount} unread message${unreadCount > 1 ? "s" : ""}`
              : "All messages read"}
          </p>
        </div>
        <Button
          variant="outline"
          onClick={fetchMessages}
          className="text-ink-variant"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Message List */}
        <div className="lg:col-span-1 space-y-2">
          {loading ? (
            [1, 2, 3].map((i) => (
              <div
                key={i}
                className="glass-panel rounded-2xl p-4 animate-pulse"
              >
                <div className="h-4 w-32 bg-periwinkle-deep rounded mb-2" />
                <div className="h-3 w-full bg-periwinkle rounded" />
              </div>
            ))
          ) : messages.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center">
              <Mail className="w-8 h-8 text-hairline-variant mx-auto mb-2" />
              <p className="text-ink-variant text-sm">No messages yet</p>
            </div>
          ) : (
            messages.map((msg) => (
              <button
                key={msg.id}
                onClick={() => {
                  setSelected(msg);
                  if (!msg.is_read) markAsRead(msg);
                }}
                className={`w-full text-left glass-panel rounded-2xl border p-4 transition-all hover:shadow-lg ${
                  selected?.id === msg.id
                    ? "border-navy-dim ring-1 ring-navy/15"
                    : "border-hairline-variant"
                } ${!msg.is_read ? "border-l-4 border-l-express" : ""}`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-medium text-ink text-sm truncate">
                    {msg.name}
                  </span>
                  {!msg.is_read && (
                    <span className="w-2 h-2 rounded-full bg-express flex-shrink-0" />
                  )}
                </div>
                <p className="text-ink-variant text-xs truncate">
                  {msg.subject || msg.message}
                </p>
                <p className="text-ink-variant/70 text-xs mt-1 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {formatDate(msg.created_at)}
                </p>
              </button>
            ))
          )}
        </div>

        {/* Message Detail */}
        <div className="lg:col-span-2">
          {selected ? (
            <div className="glass-panel rounded-2xl p-6">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h2 className="text-lg font-semibold text-ink">
                    {selected.subject || "No Subject"}
                  </h2>
                  <div className="flex items-center gap-3 mt-1 text-sm text-ink-variant">
                    <span className="font-medium text-ink">
                      {selected.name}
                    </span>
                    <span>·</span>
                    <span>{formatDate(selected.created_at)}</span>
                    {selected.is_read && (
                      <span className="flex items-center gap-1 text-green-600 text-xs">
                        <CheckCircle className="w-3 h-3" /> Read
                      </span>
                    )}
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleDelete(selected.id)}
                  className="text-express hover:text-express-deep hover:bg-express/10"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </div>

              <div className="flex flex-wrap gap-4 mb-4 text-sm">
                <a
                  href={`mailto:${selected.email}`}
                  className="flex items-center gap-2 text-express hover:underline"
                >
                  <Mail className="w-4 h-4" />
                  {selected.email}
                </a>
                {selected.phone && (
                  <a
                    href={`tel:${selected.phone}`}
                    className="flex items-center gap-2 text-express hover:underline"
                  >
                    <Phone className="w-4 h-4" />
                    {selected.phone}
                  </a>
                )}
              </div>

              {selected.service_interest && (
                <div className="mb-4">
                  <span className="text-xs font-medium text-ink-variant uppercase">
                    Interested In:
                  </span>
                  <span className="ml-2 text-sm text-ink">
                    {selected.service_interest}
                  </span>
                </div>
              )}

              <div className="bg-periwinkle rounded-lg p-4 border border-hairline-variant/60">
                <p className="text-ink whitespace-pre-wrap leading-relaxed">
                  {selected.message}
                </p>
              </div>
            </div>
          ) : (
            <div className="glass-panel rounded-2xl p-12 text-center">
              <Mail className="w-10 h-10 text-hairline-variant mx-auto mb-3" />
              <p className="text-ink-variant">
                Select a message to view its details
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactMessages;