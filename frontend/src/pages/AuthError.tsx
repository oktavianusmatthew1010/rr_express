import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export default function AuthErrorPage() {
  const [searchParams] = useSearchParams();
  const [countdown, setCountdown] = useState(3);
  const errorMessage =
    searchParams.get('msg') ||
    'Sorry, your authentication information is invalid or has expired';

  useEffect(() => {
    // Countdown logic
    const timer = setInterval(() => {
      setCountdown(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          // Redirect to home page
          window.location.href = '/';
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Clean up timer
    return () => clearInterval(timer);
  }, []);

  const handleReturnHome = () => {
    window.location.href = '/';
  };

  return (
    <div className="min-h-screen text-ink periwinkle-gradient overflow-x-hidden flex flex-col items-center justify-center p-6 text-center">
      <div className="blob top-10 -left-24" aria-hidden />
      <div className="blob bottom-10 -right-24" aria-hidden />

      <div className="glass-panel rounded-[3rem] p-12 max-w-lg mx-auto relative space-y-6">
        {/* Error icon */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="absolute inset-0 bg-express/20 blur-xl rounded-full"></div>
            <span className="material-symbols-outlined relative text-[72px] text-express">error</span>
          </div>
        </div>

        {/* Error title */}
        <h1 className="text-3xl font-display font-extrabold text-navy">
          Authentication Error
        </h1>

        {/* Error description */}
        <p className="text-ink-variant leading-relaxed">{errorMessage}</p>

        {/* Countdown提示 */}
        <div className="pt-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-ink-variant">
            {countdown > 0 ? (
              <>
                Will automatically return to the home page in{' '}
                <span className="text-express font-bold text-sm">
                  {countdown}
                </span>{' '}
                seconds
              </>
            ) : (
              'Redirecting...'
            )}
          </p>
        </div>

        {/* Return to home button */}
        <div className="flex justify-center pt-2">
          <Button
            onClick={handleReturnHome}
            className="inline-flex items-center justify-center gap-2 bg-navy text-white px-8 py-4 h-auto rounded-full font-bold hover:bg-express transition-all active:scale-95 shadow-xl"
          >
            <span className="material-symbols-outlined text-xl">arrow_back</span>
            Return to Home
          </Button>
        </div>
      </div>
    </div>
  );
}
