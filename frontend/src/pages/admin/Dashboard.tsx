import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { adminApi } from "@/lib/admin-api";
import { Link } from "react-router-dom";
import {
  Briefcase,
  FolderOpen,
  FileText,
  MessageSquare,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

interface StatsData {
  services: number;
  portfolio: number;
  articles: number;
  messages: number;
}

const Dashboard = () => {
  const [stats, setStats] = useState<StatsData>({
    services: 0,
    portfolio: 0,
    articles: 0,
    messages: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const [servicesData, portfolioData, articlesData, messagesData] =
          await Promise.all(["services", "portfolio_items", "blog_articles", "contact_messages"]
            .map((entity) => adminApi.list<{ total: number }>(entity, { limit: 1 })));

        setStats({
          services: servicesData.total,
          portfolio: portfolioData.total,
          articles: articlesData.total,
          messages: messagesData.total,
        });
      } catch (err) {
        console.error("Failed to fetch stats:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    {
      label: "Services",
      value: stats.services,
      icon: Briefcase,
      color: "blue",
      link: "/admin/services",
    },
    {
      label: "Portfolio Items",
      value: stats.portfolio,
      icon: FolderOpen,
      color: "indigo",
      link: "/admin/portfolio",
    },
    {
      label: "Blog Articles",
      value: stats.articles,
      icon: FileText,
      color: "violet",
      link: "/admin/blog",
    },
    {
      label: "Messages",
      value: stats.messages,
      icon: MessageSquare,
      color: "emerald",
      link: "/admin/messages",
    },
  ];

  const colorMap: Record<string, string> = {
    blue: "from-navy to-navy-container",
    indigo: "from-navy-container to-navy-soft",
    violet: "from-express to-express-deep",
    emerald: "from-navy-soft to-express",
  };

  return (
    <div>
      <SEO noindex />
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
        <p className="text-ink-variant text-sm mt-1">
          Welcome back! Here's an overview of your website content.
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className="glass-panel rounded-2xl p-5 animate-pulse"
            >
              <div className="h-10 w-10 bg-periwinkle-deep rounded-lg mb-3" />
              <div className="h-8 w-16 bg-periwinkle-deep rounded mb-2" />
              <div className="h-4 w-24 bg-periwinkle-deep rounded" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((card) => (
            <Link
              key={card.label}
              to={card.link}
              className="glass-panel rounded-2xl p-5 hover:shadow-lg transition-shadow group"
            >
              <div
                className={`w-10 h-10 rounded-lg bg-gradient-to-br ${
                  colorMap[card.color]
                } flex items-center justify-center text-white mb-3`}
              >
                <card.icon className="w-5 h-5" />
              </div>
              <div className="text-3xl font-bold text-ink">
                {card.value}
              </div>
              <div className="flex items-center justify-between mt-1">
                <span className="text-ink-variant text-sm">{card.label}</span>
                <ArrowRight className="w-4 h-4 text-ink-variant/70 group-hover:text-express transition-colors" />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-ink mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-express" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              title: "Edit Website Content",
              desc: "Update and publish public page sections",
              link: "/admin/content",
            },
            {
              title: "Add New Service",
              desc: "Create a new service offering",
              link: "/admin/services",
            },
            {
              title: "Add Portfolio Item",
              desc: "Showcase a new project",
              link: "/admin/portfolio",
            },
            {
              title: "Write Blog Article",
              desc: "Publish new content",
              link: "/admin/blog",
            },
          ].map((action) => (
            <Link
              key={action.title}
              to={action.link}
              className="glass-panel rounded-2xl p-4 hover:border-navy-dim hover:shadow-sm transition-all group"
            >
              <h3 className="font-medium text-ink group-hover:text-express transition-colors">
                {action.title}
              </h3>
              <p className="text-ink-variant text-sm mt-1">{action.desc}</p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
