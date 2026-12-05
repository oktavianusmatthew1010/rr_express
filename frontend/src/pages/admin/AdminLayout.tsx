import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate, Outlet } from "react-router-dom";
import {
  LayoutDashboard,
  Settings,
  Briefcase,
  FolderOpen,
  FileText,
  Images,
  MessageSquare,
  LogOut,
  Menu,
  X,
  ChevronRight,
  Home,
  Users,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { adminTokenKey, apiRequest } from "@/lib/admin-api";

const sidebarLinks = [
  { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
  { name: "Website Content", path: "/admin/content", icon: FileText },
  { name: "About Us", path: "/admin/about", icon: Users },
  { name: "Services", path: "/admin/services", icon: Briefcase },
  { name: "Portfolio", path: "/admin/portfolio", icon: FolderOpen },
  { name: "Blog", path: "/admin/blog", icon: FileText },
  { name: "Media", path: "/admin/media", icon: Images },
  { name: "Messages", path: "/admin/messages", icon: MessageSquare },
  { name: "Site Settings", path: "/admin/settings", icon: Settings },
];

const AdminLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    let active = true;
    apiRequest("/admin/session").then(() => {
      if (active) {
        setAuthenticated(true);
        setLoading(false);
      }
    }).catch(() => {
      if (!active) return;
      sessionStorage.removeItem(adminTokenKey);
      navigate("/admin", { replace: true });
    });
    return () => { active = false; };
  }, [navigate]);

  const handleLogout = () => {
    sessionStorage.removeItem(adminTokenKey);
    navigate("/admin");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-periwinkle">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-express" />
      </div>
    );
  }

  if (!authenticated) return null;

  return (
    <div className="min-h-screen bg-periwinkle flex">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-navy text-white transform transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-between p-5 border-b border-white/10">
            <Link to="/admin/dashboard" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-express to-express-deep flex items-center justify-center text-white font-bold text-sm">
                O
              </div>
              <span className="font-bold text-lg">
                RR <span className="text-navy-dim">Express</span>
              </span>
            </Link>
            <button
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-navy-fixed/70 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Nav Links */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {sidebarLinks.map((link) => {
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                    isActive
                      ? "bg-express text-white shadow-lg shadow-express/30"
                      : "text-navy-fixed/70 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <link.icon className="w-5 h-5" />
                  {link.name}
                  {isActive && <ChevronRight className="w-4 h-4 ml-auto" />}
                </Link>
              );
            })}
          </nav>

          {/* Bottom Actions */}
          <div className="p-3 border-t border-white/10 space-y-1">
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-navy-fixed/70 hover:bg-white/10 hover:text-white transition-all"
            >
              <Home className="w-5 h-5" />
              View Website
            </Link>
            <button
              onClick={handleLogout}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-navy-fixed/70 hover:bg-express/15 hover:text-express-fixed transition-all w-full"
            >
              <LogOut className="w-5 h-5" />
              Sign Out
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="bg-white/70 backdrop-blur-xl border-b border-hairline-variant px-4 lg:px-6 h-14 flex items-center justify-between sticky top-0 z-30">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-ink-variant hover:text-ink"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div className="label-caps text-xs text-ink-variant hidden lg:block">
            Admin Portal
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="text-xs"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" />
              Logout
            </Button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
