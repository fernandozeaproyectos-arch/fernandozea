// ---------------------------------------------------------------------------
// Tracking IDs. Reemplaza estos valores por los tuyos (o define las variables
// de entorno VITE_GA4_ID / VITE_META_PIXEL_ID) para activar la medición.
// GA4:  G-XXXXXXXXXX      ·  Meta Pixel: 1234567890123456
// ---------------------------------------------------------------------------
export const GA4_ID: string = (import.meta.env.VITE_GA4_ID as string | undefined) ?? "G-1BZMRLVS1J";
export const META_PIXEL_ID: string =
  (import.meta.env.VITE_META_PIXEL_ID as string | undefined) ?? "";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    fbq?: ((...args: unknown[]) => void) & {
      callMethod?: (...args: unknown[]) => void;
      queue?: unknown[];
    };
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
  if (GA4_ID)
    window.gtag?.("event", "page_view", {
      page_path: path,
      page_location: window.location.href,
      page_title: document.title,
    });
  if (META_PIXEL_ID) window.fbq?.("track", "PageView");
}

// ---------------------------------------------------------------------------
// Eventos de conversión
// ---------------------------------------------------------------------------

/** Clic en un enlace de WhatsApp (wa.me). */
export function trackWhatsAppClick(location: string, url?: string) {
  trackEvent("whatsapp_click", { method: "whatsapp", location, link_url: url });
  trackLead({ method: "whatsapp", location });
}

/** Clic en un teléfono (tel:) o correo (mailto:). */
export function trackContactClick(channel: "phone" | "email", location: string, value?: string) {
  trackEvent(`${channel}_click`, { method: channel, location, contact: value });
  trackLead({ method: channel, location });
}

/** El usuario empieza a llenar el formulario (una sola vez por sesión de página). */
export function trackFormStart(formName: string) {
  trackEvent("form_start", { form_name: formName });
}

/** Envío exitoso de un formulario → conversión. */
export function trackFormSubmit(formName: string, params: Record<string, unknown> = {}) {
  trackEvent("form_submit", { form_name: formName, ...params });
  trackLead({ method: "form", form_name: formName, ...params });
  if (typeof window !== "undefined") window.fbq?.("track", "Contact", { form_name: formName });
}
