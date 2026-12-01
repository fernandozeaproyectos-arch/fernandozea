import { useEffect, useRef } from "react";
import { useLocation } from "@tanstack/react-router";
import { countAtProgress } from "@/lib/site-metrics";

/** Progressive enhancement: server-rendered content is always visible. */
export function usePageMotion<T extends HTMLElement = HTMLElement>() {
  const ref = useRef<T>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const main = ref.current;
    if (!main || typeof IntersectionObserver === "undefined") return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const elements = new Set<HTMLElement>();
    let observer: IntersectionObserver | undefined;
    let counterObserver: IntersectionObserver | undefined;
    const counters = new Map<HTMLElement, string>();
    const countFrames = new Set<number>();
    let mutations: MutationObserver | undefined;
    const pointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let tracked: HTMLElement | null = null;
    let frame = 0;
    let scrollFrame = 0;
    const progress = main.querySelector<HTMLElement>("[data-motion-scroll-progress]");
    const updateProgress = () => {
      scrollFrame = 0;
      const distance = document.documentElement.scrollHeight - window.innerHeight;
      const value = distance > 0 ? Math.min(1, Math.max(0, window.scrollY / distance)) : 0;
      progress?.style.setProperty("--page-progress", String(value));
    };
    const trackScroll = () => {
      if (progress && !preference.matches && !scrollFrame)
        scrollFrame = window.requestAnimationFrame(updateProgress);
    };
    let clientX = 0;
    let clientY = 0;

    const clearPointer = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      if (!tracked) return;
      delete tracked.dataset.motionTracking;
      for (const property of ["--motion-x", "--motion-y", "--motion-pitch", "--motion-yaw"]) {
        tracked.style.removeProperty(property);
      }
      tracked = null;
    };
    const trackPointer = (event: PointerEvent) => {
      if (!pointer.matches || preference.matches || event.pointerType === "touch") return;
      const target =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-motion-pointer]")
          : null;
      if (target !== tracked) clearPointer();
      if (!target || !main.contains(target)) return;
      tracked = target;
      clientX = event.clientX;
      clientY = event.clientY;
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        if (!tracked) return;
        const box = tracked.getBoundingClientRect();
        if (!box.width || !box.height) return;
        const x = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
        const y = Math.max(0, Math.min(1, (clientY - box.top) / box.height));
        tracked.style.setProperty("--motion-x", `${x * 100}%`);
        tracked.style.setProperty("--motion-y", `${y * 100}%`);
        tracked.style.setProperty("--motion-pitch", `${(0.5 - y) * 7}deg`);
        tracked.style.setProperty("--motion-yaw", `${(x - 0.5) * 8}deg`);
        tracked.dataset.motionTracking = "true";
      });
    };

    const reveal = (element: HTMLElement) => {
      element.dataset.motionState = "visible";
      observer?.unobserve(element);
    };
    const reset = () => {
      clearPointer();
      window.cancelAnimationFrame(scrollFrame);
      scrollFrame = 0;
      progress?.style.removeProperty("--page-progress");
      observer?.disconnect();
      counterObserver?.disconnect();
      countFrames.forEach((id) => window.cancelAnimationFrame(id));
      countFrames.clear();
      counters.forEach((text, element) => {
        element.textContent = text;
      });
      counters.clear();
      mutations?.disconnect();
      elements.forEach((element) => {
        delete element.dataset.motionState;
        delete element.dataset.motionItem;
        element.style.removeProperty("--motion-delay");
      });
      elements.clear();
      delete main.dataset.motionReady;
    };
    const initialize = () => {
      reset();
      if (preference.matches) return;
      counterObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting || !(entry.target instanceof HTMLElement)) return;
            const element = entry.target;
            counterObserver?.unobserve(element);
            const target = Number(element.dataset.motionCount);
            if (!Number.isFinite(target)) return;
            const prefix = element.dataset.motionPrefix ?? "";
            let start: number | undefined;
            const tick = (time: number) => {
              start ??= time;
              const progress = Math.min(1, (time - start) / 1100);
              element.textContent = `${prefix}${countAtProgress(target, progress)}`;
              if (progress < 1) schedule();
            };
            const schedule = () => {
              const id = window.requestAnimationFrame((time) => {
                countFrames.delete(id);
                tick(time);
              });
              countFrames.add(id);
            };
            schedule();
          });
        },
        { threshold: 0.6 },
      );
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && entry.target instanceof HTMLElement) reveal(entry.target);
          });
        },
        { threshold: 0, rootMargin: "0px 0px -32px 0px" },
      );

      const register = () => {
        main.querySelectorAll<HTMLElement>("[data-motion-count]").forEach((element) => {
          if (counters.has(element)) return;
          counters.set(element, element.textContent ?? "");
          counterObserver?.observe(element);
        });
        for (const element of elements) {
          if (main.contains(element)) continue;
          observer?.unobserve(element);
          delete element.dataset.motionState;
          delete element.dataset.motionItem;
          element.style.removeProperty("--motion-delay");
          elements.delete(element);
        }
        main.querySelectorAll<HTMLElement>("section > .container-px, section.container-px").forEach((container) => {
          if (container.closest("[data-motion-hero]")) return;
          let stagger = 0;
          const add = (element: HTMLElement, gridItem = false) => {
            if (elements.has(element) || element.classList.contains("sr-only")) return;
            elements.add(element);
            if (gridItem) element.dataset.motionItem = "grid";
            // Already readable content stays visible, including restored scroll positions.
            if (element.getBoundingClientRect().top < window.innerHeight - 32) {
              element.dataset.motionState = "visible";
              return;
            }
            element.style.setProperty("--motion-delay", `${Math.min(stagger++, 4) * 75}ms`);
            observer?.observe(element);
            element.dataset.motionState = "pending";
          };
          Array.from(container.children).forEach((child) => {
            if (!(child instanceof HTMLElement)) return;
            if (child.classList.contains("grid")) {
              stagger = 0;
              Array.from(child.children).forEach((item) => {
                if (item instanceof HTMLElement) add(item, true);
              });
            } else add(child);
          });
        });
      };
      register();
      main.dataset.motionReady = "true";
      if (progress) updateProgress();
      // Filtered lists can introduce new content without changing the route.
      mutations = new MutationObserver(register);
      mutations.observe(main, { childList: true, subtree: true });
    };
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof Element)) return;
      const element = event.target.closest<HTMLElement>("[data-motion-state='pending']");
      if (element) {
        element.style.removeProperty("--motion-delay");
        reveal(element);
      }
    };
    initialize();
    window.addEventListener("scroll", trackScroll, { passive: true });
    window.addEventListener("resize", trackScroll);
    preference.addEventListener("change", initialize);
    main.addEventListener("focusin", onFocus);
    main.addEventListener("pointermove", trackPointer, { passive: true });
    main.addEventListener("pointerleave", clearPointer);
    pointer.addEventListener("change", clearPointer);
    return () => {
      reset();
      window.removeEventListener("scroll", trackScroll);
      window.removeEventListener("resize", trackScroll);
      preference.removeEventListener("change", initialize);
      main.removeEventListener("focusin", onFocus);
      main.removeEventListener("pointermove", trackPointer);
      main.removeEventListener("pointerleave", clearPointer);
      pointer.removeEventListener("change", clearPointer);
    };
  }, [pathname]);

  return ref;
}
