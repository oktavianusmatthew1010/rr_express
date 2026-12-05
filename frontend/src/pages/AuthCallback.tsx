import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { client } from '../lib/api';

export default function AuthCallback() {
  useEffect(() => {
    client.auth.login();
  }, []);

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden flex items-center justify-center p-6">
      <div className="blob top-10 -left-24" aria-hidden />
      <div className="blob bottom-10 -right-24" aria-hidden />

      <div className="glass-panel rounded-[3rem] p-12 text-center max-w-lg mx-auto relative">
        <div className="flex justify-center mb-6">
          <span className="material-symbols-outlined text-[80px] text-express animate-spin">progress_activity</span>
        </div>
        <h1 className="text-3xl font-display font-extrabold text-navy mb-3">Processing authentication</h1>
        <p className="text-ink-variant mb-8 leading-relaxed">
          Please wait a moment while we securely sign you in.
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
}
