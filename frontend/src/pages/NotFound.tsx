import { Link } from "react-router-dom";
import SEO from "@/components/SEO";

const NotFound = () => {
  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden flex items-center justify-center p-6">
      <SEO noindex />
      <div className="blob top-10 -left-24" aria-hidden />
      <div className="blob bottom-10 -right-24" aria-hidden />

      <div className="glass-panel rounded-[3rem] p-12 text-center max-w-lg mx-auto relative">
        <div className="flex justify-center mb-6">
          <span className="material-symbols-outlined text-[80px] text-express">search_off</span>
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.3em] text-express font-bold mb-3">Error 404</p>
        <h1 className="text-4xl font-display font-extrabold text-navy mb-3">Page not found</h1>
        <p className="text-ink-variant mb-8 leading-relaxed">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
        >
          <span className="material-symbols-outlined text-xl">arrow_back</span>
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
