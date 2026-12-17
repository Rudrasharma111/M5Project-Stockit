export interface AnalyticsEventRecord {
  id: number;
  name: string;
  params?: Record<string, string | number | boolean>;
  timestamp: string;
}

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export const GA_MEASUREMENT_ID = (
  process.env.NEXT_PUBLIC_GA_ID ?? ""
).trim();
export const isGaEnabled = GA_MEASUREMENT_ID.length > 0;

const MAX_EVENTS = 25;
let nextEventId = 1;
let eventLog: AnalyticsEventRecord[] = [];
let cachedSnapshot = "[]";
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((listener) => listener());
}

export function subscribeAnalytics(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getAnalyticsSnapshot(): string {
  return cachedSnapshot;
}

export function getAnalyticsServerSnapshot(): string {
  return "[]";
}

function recordEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
) {
  if (typeof window === "undefined") return;

  const entry: AnalyticsEventRecord = {
    id: nextEventId++,
    name,
    ...(params ? { params } : {}),
    timestamp: new Date().toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    }),
  };

  eventLog = [entry, ...eventLog].slice(0, MAX_EVENTS);
  cachedSnapshot = JSON.stringify(eventLog);
  notifyListeners();

  if (typeof window.gtag === "function" && isGaEnabled) {
    window.gtag("event", name, params ?? {});
  }

  if (process.env.NODE_ENV === "development") {
    console.info("[Stockit Analytics]", name, params ?? {});
  }
}

export function trackEvent(
  name: string,
  params?: Record<string, string | number | boolean>,
) {
  recordEvent(name, params);
}

export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  if (typeof window.gtag === "function" && isGaEnabled) {
    window.gtag("config", GA_MEASUREMENT_ID, { page_path: path });
  }
  recordEvent("page_view", { path });
}