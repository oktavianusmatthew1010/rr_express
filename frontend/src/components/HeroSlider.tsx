import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { getAPIBaseURL } from "@/lib/config";
import { resolveMediaUrl } from "@/lib/media";

interface HeroSlide {
  id: number;
  badge?: string | null;
  title: string;
  highlight?: string | null;
  subtitle?: string | null;
  bullets?: string | null;
  cta_label?: string | null;
  cta_url?: string | null;
  cta2_label?: string | null;
  cta2_url?: string | null;
  image_url?: string | null;
  sort_order?: number | null;
  is_active?: boolean | null;
}

const isInternal = (url: string): boolean => url.startsWith("/") && !url.startsWith("//");

const parseBullets = (bullets?: string | null): string[] => {
  if (!bullets) return [];
  try {
    const parsed = JSON.parse(bullets);
    if (Array.isArray(parsed)) {
      return parsed.map((b) => String(b)).filter((b) => b.trim().length > 0);
    }
  } catch {
    /* not JSON, fall back to newline splitting */
  }
  return bullets
    .split("\n")
    .map((b) => b.trim())
    .filter((b) => b.length > 0);
};

export default function HeroSlider() {
  const [slides, setSlides] = useState<HeroSlide[]>([]);
  const [index, setIndex] = useState(0);
  const [intervalSeconds, setIntervalSeconds] = useState(6);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const base = getAPIBaseURL();
        const [slidesRes, settingsRes] = await Promise.all([
          fetch(`${base}/api/v1/entities/hero_slides?active=true`),
          fetch(`${base}/api/v1/entities/hero_slides/settings`),
        ]);

        const slidesData = slidesRes.ok ? await slidesRes.json() : null;
        const settingsData = settingsRes.ok ? await settingsRes.json() : null;

        if (cancelled) return;
        setSlides(Array.isArray(slidesData?.items) ? slidesData.items : []);
        const interval = Number(settingsData?.interval_seconds);
        if (Number.isFinite(interval) && interval >= 2) {
          setIntervalSeconds(interval);
        }
      } catch (err) {
        console.error("Failed to load hero slides:", err);
        if (!cancelled) setSlides([]);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = window.setTimeout(() => {
      setIndex((i) => (i + 1) % slides.length);
    }, Math.max(2, intervalSeconds) * 1000);
    return () => window.clearTimeout(timer);
  }, [index, slides.length, intervalSeconds]);

  const goTo = useCallback(
    (next: number) => {
      if (slides.length === 0) return;
      setIndex(((next % slides.length) + slides.length) % slides.length);
    },
    [slides.length],
  );

  if (slides.length === 0) return null;

  const slide = slides[index];
  const bullets = parseBullets(slide.bullets);
  const imageUrl = slide.image_url ? resolveMediaUrl(slide.image_url) : "";

  const renderCta = (
    label?: string | null,
    url?: string | null,
    variant: "primary" | "secondary" = "primary",
  ) => {
    if (!label || !url) return null;
    const classes =
      variant === "primary"
        ? "inline-flex items-center justify-center rounded-full bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:bg-blue-700"
        : "inline-flex items-center justify-center rounded-full border border-blue-200 bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50";
    if (isInternal(url)) {
      return (
        <Link to={url} className={classes}>
          {label}
        </Link>
      );
    }
    return (
      <a href={url} className={classes} target="_blank" rel="noopener noreferrer">
        {label}
      </a>
    );
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-50 via-white to-blue-50">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-6 py-16 md:grid-cols-2 md:py-24">
        <div key={slide.id} className="transition-opacity duration-500">
          {slide.badge && (
            <span className="inline-block rounded-full bg-blue-100 px-4 py-1 text-xs font-semibold uppercase tracking-wide text-blue-700">
              {slide.badge}
            </span>
          )}
          <h1 className="mt-4 text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
            {slide.title}
            {slide.highlight && (
              <>
                {" "}
                <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                  {slide.highlight}
                </span>
              </>
            )}
          </h1>
          {slide.subtitle && (
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-slate-600">
              {slide.subtitle}
            </p>
          )}
          {bullets.length > 0 && (
            <ul className="mt-6 space-y-2">
              {bullets.map((bullet, i) => (
                <li key={i} className="flex items-start gap-2 text-slate-700">
                  <span className="mt-1 h-2 w-2 flex-shrink-0 rounded-full bg-blue-500" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          )}
          {(slide.cta_label || slide.cta2_label) && (
            <div className="mt-8 flex flex-wrap gap-3">
              {renderCta(slide.cta_label, slide.cta_url, "primary")}
              {renderCta(slide.cta2_label, slide.cta2_url, "secondary")}
            </div>
          )}
        </div>

        {imageUrl && (
          <div className="relative">
            <img
              src={imageUrl}
              alt={slide.title}
              className="w-full rounded-2xl shadow-2xl transition-opacity duration-500"
              loading="eager"
            />
          </div>
        )}
      </div>

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 flex -translate-x-1/2 items-center gap-4">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() => goTo(index - 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow transition hover:bg-white"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex items-center gap-2">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-label={`Go to slide ${i + 1}`}
                onClick={() => goTo(i)}
                className={`h-2.5 rounded-full transition-all ${
                  i === index ? "w-6 bg-blue-600" : "w-2.5 bg-blue-300 hover:bg-blue-400"
                }`}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => goTo(index + 1)}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow transition hover:bg-white"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
