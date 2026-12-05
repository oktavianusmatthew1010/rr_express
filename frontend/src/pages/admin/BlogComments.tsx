import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RefreshCw, Check, X, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface BlogComment {
  id: number;
  article_id: number;
  parent_id?: number | null;
  author_name: string;
  author_email?: string | null;
  content: string;
  is_approved?: boolean | null;
  created_at?: string | null;
}

type StatusFilter = "all" | "pending" | "approved";

const FILTERS: { key: StatusFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
];

const formatDate = (value?: string | null) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const BlogComments = () => {
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<StatusFilter>("pending");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);

  const fetchComments = async (filter: StatusFilter) => {
    setLoading(true);
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/blog_comments?status=${filter}&limit=200`
      );
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const result = await response.json();
      setComments(result?.items || []);
      setTotal(result?.total || 0);
    } catch (err) {
      console.error("Failed to fetch comments:", err);
      toast.error("Failed to load comments");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComments(status);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleToggleApprove = async (comment: BlogComment) => {
    const nextApproved = !comment.is_approved;
    setBusyId(comment.id);
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/blog_comments/${comment.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_approved: nextApproved }),
        }
      );
      if (!response.ok) {
        throw new Error(`Failed to update comment: ${response.status}`);
      }
      toast.success(nextApproved ? "Comment approved" : "Comment unapproved");
      fetchComments(status);
    } catch (err) {
      toast.error("Failed to update comment");
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this comment and its replies? This cannot be undone."))
      return;
    setBusyId(id);
    try {
      const response = await fetch(
        `${getAPIBaseURL()}/api/v1/entities/blog_comments/${id}`,
        { method: "DELETE" }
      );
      if (!response.ok) {
        throw new Error(`Failed to delete comment: ${response.status}`);
      }
      toast.success("Comment deleted");
      fetchComments(status);
    } catch (err) {
      toast.error("Failed to delete comment");
      console.error(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div>
      <SEO noindex />
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink">Blog Comments</h1>
          <p className="text-ink-variant text-sm mt-1">
            Moderate comments submitted on your blog articles
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => fetchComments(status)}
          disabled={loading}
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {FILTERS.map((filter) => (
          <button
            key={filter.key}
            onClick={() => setStatus(filter.key)}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-all ${
              status === filter.key
                ? "bg-navy text-white border-navy"
                : "bg-white text-ink-variant border-hairline-variant hover:border-navy-dim"
            }`}
          >
            {filter.label}
          </button>
        ))}
        <span className="ml-auto self-center text-sm text-ink-variant/70">
          {total} total
        </span>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="glass-panel rounded-2xl p-4 animate-pulse"
            >
              <div className="h-5 w-40 bg-periwinkle-deep rounded mb-2" />
              <div className="h-4 w-full bg-periwinkle rounded" />
            </div>
          ))}
        </div>
      ) : comments.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-ink-variant">No comments found for this filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {comments.map((comment) => (
            <div
              key={comment.id}
              className="glass-panel rounded-2xl p-4 hover:shadow-lg transition-shadow"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-ink">
                      {comment.author_name}
                    </span>
                    {comment.is_approved ? (
                      <Badge className="bg-emerald-100 text-emerald-700 hover:bg-emerald-100">
                        Approved
                      </Badge>
                    ) : (
                      <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
                        Pending
                      </Badge>
                    )}
                    <span className="text-xs px-2 py-0.5 rounded-full bg-periwinkle-deep text-ink-variant">
                      Article #{comment.article_id}
                    </span>
                    <span className="text-xs text-ink-variant/70">
                      {formatDate(comment.created_at)}
                    </span>
                  </div>
                  {comment.author_email && (
                    <p className="text-xs text-ink-variant/70 mt-0.5">
                      {comment.author_email}
                    </p>
                  )}
                  <p className="text-ink-variant text-sm mt-2 whitespace-pre-wrap break-words">
                    {comment.content}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleApprove(comment)}
                    disabled={busyId === comment.id}
                    className={
                      comment.is_approved
                        ? "text-amber-600 hover:text-amber-700 hover:bg-amber-50"
                        : "text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
                    }
                    title={comment.is_approved ? "Unapprove" : "Approve"}
                  >
                    {comment.is_approved ? (
                      <X className="w-3.5 h-3.5" />
                    ) : (
                      <Check className="w-3.5 h-3.5" />
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDelete(comment.id)}
                    disabled={busyId === comment.id}
                    className="text-express hover:text-express-deep hover:bg-express/10"
                    title="Delete"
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

export default BlogComments;
