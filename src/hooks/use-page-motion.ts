import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";

/** Progressive enhancement: server-rendered content is always visible. */
export function usePageMotion() {
  const ref = useRef<HTMLElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const main = ref.current;
    if (!main || typeof IntersectionObserver === "undefined") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = new Set<HTMLElement>();
    let observer: IntersectionObserver | undefined;
    let mutations: MutationObserver | undefined;

    const reveal = (element: HTMLElement) => {
      element.dataset.motionState = "visible";
      observer?.unobserve(element);
    };
    const reset = () => {
      observer?.disconnect();
      mutations?.disconnect();
      elements.forEach((element) => {
        delete element.dataset.motionState;
        element.style.removeProperty("--motion-delay");
      });
      elements.clear();
      delete main.dataset.motionReady;
    };
    const initialize = () => {
      reset();
      if (preference.matches) return;
      observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.target instanceof HTMLElement) reveal(entry.target);
        });
      }, { threshold: 0, rootMargin: "0px 0px -32px 0px" });

      const register = () => {
        main.querySelectorAll<HTMLElement>("section > .container-px").forEach((container) => {
          if (container.closest("[data-motion-hero]")) return;
          let stagger = 0;
          const add = (element: HTMLElement) => {
            if (elements.has(element) || element.classList.contains("sr-only")) return;
            elements.add(element);
            // Already readable content stays visible, including restored scroll positions.
            if (element.getBoundingClientRect().top < window.innerHeight - 32) {
              element.dataset.motionState = "visible";
              return;
            }
            element.style.setProperty("--motion-delay", `${Math.min(stagger++, 3) * 60}ms`);
            observer?.observe(element);
            element.dataset.motionState = "pending";
          };
          Array.from(container.children).forEach((child) => {
            if (!(child instanceof HTMLElement)) return;
            if (child.classList.contains("grid")) {
              stagger = 0;
              Array.from(child.children).forEach((item) => {
                if (item instanceof HTMLElement) add(item);
              });
            } else add(child);
          });
        });
      };
      register();
      main.dataset.motionReady = "true";
      // Filtered lists can introduce new content without changing the route.
      mutations = new MutationObserver(register);
      mutations.observe(main, { childList: true, subtree: true });
    };
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("[data-motion-state='pending']");
      if (element) reveal(element);
    };
    initialize();
    preference.addEventListener("change", initialize);
    main.addEventListener("focusin", onFocus);
    return () => {
      reset();
      preference.removeEventListener("change", initialize);
      main.removeEventListener("focusin", onFocus);
    };
  }, [pathname]);

  return ref;
}