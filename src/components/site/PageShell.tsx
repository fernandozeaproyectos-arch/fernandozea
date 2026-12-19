import type { ReactNode } from "react";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { FloatingContact } from "./FloatingContact";
import { usePageMotion } from "@/hooks/use-page-motion";

export function PageShell({
  children,
  palette = "midnight",
}: {
  children: ReactNode;
  palette?: "midnight" | "academy";
}) {
  const motionRef = usePageMotion();
  return (
    <div data-site-palette={palette} className="min-h-screen bg-background text-foreground">
      <Header />
      <FloatingContact academy={palette === "academy"} />
      <main ref={motionRef} data-site-motion className="relative pt-24">
        <div data-motion-scroll-progress aria-hidden="true" />
        <div data-motion-light-scene aria-hidden="true" />
        {children}
      </main>
      <Footer />
    </div>
  );
}

export function SectionLabel({ children, className, textClassName }: { children: ReactNode; className?: string; textClassName?: string }) {
  return (
    <div className={`inline-flex items-center gap-3 mb-6 ${className || ""}`}>
      <span data-motion-rule className="h-px w-10 bg-gold" />
      <span className={`text-xs uppercase tracking-[0.25em] text-muted-foreground ${textClassName || ""}`}>{children}</span>
    </div>
  );
}
