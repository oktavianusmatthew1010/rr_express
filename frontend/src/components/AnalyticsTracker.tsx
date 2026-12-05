import { useEffect } from "react";
import { getAPIBaseURL } from "@/lib/config";

const SESSION_KEY = "analytics_session_id";

/**
 * Returns a stable per-session id (the analytics endpoint requires >= 8 chars).
 * Falls back to a random id when storage or crypto is unavailable.
 */
const getSessionId = (): string => {
  const randomId = () =>
    `sess-${Date.now()}-${Math.random().toString(36).slice(2, 12)}`;

  try {
    let id = window.sessionStorage.getItem(SESSION_KEY);
    if (!id || id.length < 8) {
      id =
        typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
          ? crypto.randomUUID()
          : randomId();
      window.sessionStorage.setItem(SESSION_KEY, id);
    }
    return id;
  } catch {
    return randomId();
  }
};

const buildPayload = () => ({
  event_type: "page_view" as const,
  session_id: getSessionId(),
  page_path: window.location.pathname || "/",
  page_title: document.title || undefined,
  referrer: document.referrer || undefined,
});

/**
 * Best-effort page-view beacon. Prefers navigator.sendBeacon and falls back to
 * fetch(..., { keepalive: true }). Never throws.
 */
const sendPageView = (): void => {
  const url = `${getAPIBaseURL()}/api/v1/analytics/events`;
  let body: string;
  try {
    body = JSON.stringify(buildPayload());
  } catch {
    return;
  }

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([body], { type: "application/json" });
      const queued = navigator.sendBeacon(url, blob);
      if (queued) return;
    }
  } catch {
    /* fall through to fetch */
  }

  try {
    void fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => {
      /* ignore tracking failures */
    });
  } catch {
    /* ignore tracking failures */
  }
};

export default function AnalyticsTracker() {
  useEffect(() => {
    try {
      sendPageView();
    } catch {
      /* never crash the app because of analytics */
    }
  }, []);

  return null;
}
