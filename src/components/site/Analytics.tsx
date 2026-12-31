import { useEffect, useRef } from "react";
import { useRouterState } from "@tanstack/react-router";
import {
  GA4_ID,
  META_PIXEL_ID,
  trackPageView,
  trackWhatsAppClick,
  trackContactClick,
} from "@/lib/analytics";

function injectGA4() {
  if (!GA4_ID || document.getElementById("ga4-src")) return;
  const s = document.createElement("script");
  s.id = "ga4-src";
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  // gtag.js only processes the Arguments object; pushing a plain array is silently ignored.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  } as (...args: unknown[]) => void;
  window.gtag("js", new Date());
  window.gtag("config", GA4_ID, { send_page_view: false });
}

function injectMetaPixel() {
  if (!META_PIXEL_ID || document.getElementById("meta-pixel-src")) return;
  /* eslint-disable */
  (function (f: any, b: Document, e: string, v: string) {
    if (f.fbq) return;
    const n: any = (f.fbq = function (...args: any[]) {
      n.callMethod ? n.callMethod.apply(n, args) : n.queue.push(args);
    });
    if (!f._fbq) f._fbq = n;
    n.push = n;
    n.loaded = true;
    n.version = "2.0";
    n.queue = [];
    const t = b.createElement(e) as HTMLScriptElement;
    t.id = "meta-pixel-src";
    t.async = true;
    t.src = v;
    const s = b.getElementsByTagName(e)[0];
    s.parentNode!.insertBefore(t, s);
  })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  /* eslint-enable */
  window.fbq!("init", META_PIXEL_ID);
}

export function Analytics() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    injectGA4();
    injectMetaPixel();
  }, []);

  const lastPath = useRef<string | null>(null);
  useEffect(() => {
    if (lastPath.current === pathname) return;
    lastPath.current = pathname;
    trackPageView(pathname);
  }, [pathname]);

  // Captura global de clics en WhatsApp, teléfono y correo (cualquier enlace del sitio)
  useEffect(() => {
    function onClick(e: MouseEvent) {
      const el = (e.target as HTMLElement | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!el) return;
      const href = el.getAttribute("href") || "";
      const where =
        el.closest("[data-track-location]")?.getAttribute("data-track-location") ||
        el.getAttribute("data-track-location") ||
        window.location.pathname;
      if (/^https?:\/\/(api\.whatsapp\.com|wa\.me)/i.test(href)) trackWhatsAppClick(where, href);
      else if (href.startsWith("tel:")) trackContactClick("phone", where, href.slice(4));
      else if (href.startsWith("mailto:"))
        trackContactClick("email", where, href.slice(7).split("?")[0]);
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
