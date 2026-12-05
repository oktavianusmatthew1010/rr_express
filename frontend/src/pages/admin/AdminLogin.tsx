import SEO from "@/components/SEO";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Lock, LogIn, User, Eye, EyeOff } from "lucide-react";
import { adminTokenKey, apiRequest } from "@/lib/admin-api";

const AdminLogin = () => {
  const [loading, setLoading] = useState(true);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (sessionStorage.getItem(adminTokenKey)) navigate("/admin/dashboard", { replace: true });
    setLoading(false);
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const { token } = await apiRequest<{ token: string }>("/admin/login", {
        method: "POST", auth: false, body: { username, password },
      });
      sessionStorage.setItem(adminTokenKey, token);
      navigate("/admin/dashboard", { replace: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-periwinkle">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-express" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center periwinkle-gradient relative overflow-hidden">
      <SEO noindex />
      <div className="blob top-10 -left-24" aria-hidden />
      <div className="blob bottom-10 -right-24" aria-hidden />
      <div className="glass-panel rounded-3xl shadow-2xl p-8 w-full max-w-md mx-4 relative">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-express to-express-deep flex items-center justify-center text-white font-bold text-2xl mx-auto mb-4 shadow-lg shadow-express/20">
            O
          </div>
          <h1 className="text-2xl font-bold text-ink">RR Express Admin</h1>
          <p className="text-ink-variant mt-2">Sign in to manage your website content</p>
        </div>

        {error && (
          <div className="mb-6 p-3 rounded-xl bg-express/10 border border-express/30 text-express text-sm text-center">
            {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <Label htmlFor="username" className="text-ink text-sm mb-1.5 block">
              Username
            </Label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-variant/70" />
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                placeholder="Enter your username"
                className="pl-10 bg-periwinkle border-hairline-variant text-ink placeholder:text-ink-variant/70 focus:border-navy focus:ring-navy/15 h-11"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="password" className="text-ink text-sm mb-1.5 block">
              Password
            </Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-variant/70" />
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="Enter your password"
                className="pl-10 pr-10 bg-periwinkle border-hairline-variant text-ink placeholder:text-ink-variant/70 focus:border-navy focus:ring-navy/15 h-11"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-variant/70 hover:text-ink-variant transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-12 bg-gradient-to-r from-navy to-navy-container hover:from-navy-container hover:to-navy-soft text-white font-medium text-base rounded-xl shadow-lg shadow-navy/20"
          >
            <LogIn className="w-5 h-5 mr-2" />
            {submitting ? "Signing in..." : "Sign In"}
          </Button>
        </form>

        <div className="mt-6 bg-periwinkle rounded-xl p-4 border border-hairline-variant">
          <div className="flex items-center gap-3 text-ink-variant">
            <Lock className="w-5 h-5 text-express flex-shrink-0" />
            <span className="text-sm">Secure admin access. Only authorized personnel.</span>
          </div>
        </div>

        <p className="text-center text-xs text-ink-variant/70 mt-6">
          Only authorized administrators can access this portal.
        </p>
      </div>
    </div>
  );
};

export default AdminLogin;
