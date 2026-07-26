// ---------------------------------------------------------------------------
// Tracking IDs. Reemplaza estos valores por los tuyos (o define las variables
// de entorno VITE_GA4_ID / VITE_META_PIXEL_ID) para activar la medición.
// GA4:  G-XXXXXXXXXX      ·  Meta Pixel: 1234567890123456
// ---------------------------------------------------------------------------
export const GA4_ID: string =
  (import.meta.env.VITE_GA4_ID as string | undefined) ?? "G-HXKX5DLT5Z";
export const META_PIXEL_ID: string =
  (import.meta.env.VITE_META_PIXEL_ID as string | undefined) ?? "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & { callMethod?: (...args: unknown[]) => void; queue?: unknown[] };
    _fbq?: unknown;
  }
}

/** Envía un evento a GA4 y Meta Pixel (si están configurados). */
export function trackEvent(name: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", name, params);
  window.fbq?.("trackCustom", name, params);
}

/** Evento de conversión estándar (lead). */
export function trackLead(params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  window.gtag?.("event", "generate_lead", params);
  window.fbq?.("track", "Lead", params);
}

export function trackPageView(path: string) {
  if (typeof window === "undefined") return;
  if (GA4_ID) window.gtag?.("config", GA4_ID, { page_path: path });
  if (META_PIXEL_ID) window.fbq?.("track", "PageView");
}
