import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BookOpen } from "lucide-react";
import { Button } from "../../src/components/ui/button";
import type { Course } from "./types";

// Isolated preparation: no route, auth simulation, content import or persistence.
// A future authenticated caller must supply only authorized course content.
export function CourseReader({ course }: { course: Course }) {
  const [selected, setSelected] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);
  const unit = course.units[selected];
  if (!unit) return null;
  const choose = (index: number) => {
    if (index < 0 || index >= course.units.length) return;
    setSelected(index);
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      heading.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  };
  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border px-6 py-6 lg:px-10">
        <p className="font-display text-xl font-semibold">Academia Fernando Zea</p>
        <p className="mt-1 text-sm text-muted-foreground">Pensar. Cuestionar. Comunicar.</p>
      </header>
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[19rem_minmax(0,1fr)]">
        <nav aria-label="Índice del curso" className="min-w-0 border-b border-border bg-secondary px-4 py-6 lg:border-r lg:border-b-0">
          <p className="mb-5 flex items-center gap-2 px-2 font-display text-lg"><BookOpen aria-hidden="true" />Método Fernando Zea</p>
          {(["introduction", "session", "annex"] as const).map((kind) => (
            <section key={kind} className="mb-6">
              <h2 className="px-2 pb-2 text-xs font-medium uppercase tracking-normal text-muted-foreground">
                {kind === "introduction" ? "Introducción y fichas" : kind === "session" ? "Clases" : "Anexos"}
              </h2>
              <ul className="space-y-1">
                {course.units.map((item, index) => item.kind === kind && (
                  <li key={item.id}>
                    <Button variant={selected === index ? "secondary" : "ghost"}
                      aria-current={selected === index ? "step" : undefined}
                      onClick={() => choose(index)}
                      className={`h-auto min-h-10 w-full justify-start whitespace-normal px-3 py-2 text-left text-sm leading-relaxed ${selected === index ? "border border-border bg-accent text-foreground" : "text-muted-foreground"}`}>
                      {item.title}
                    </Button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>
        <main className="min-w-0 px-6 py-10 lg:px-12 lg:py-12">
          <article className="mx-auto max-w-2xl" aria-labelledby="course-unit-title">
            <p className="mb-4 text-sm text-primary">
              {unit.sessionNumber ? `Clase ${String(unit.sessionNumber).padStart(2, "0")} / 12` : unit.kind === "annex" ? "Anexo" : "Introducción y fichas"}
            </p>
            <h1 id="course-unit-title" ref={heading} tabIndex={-1} className="scroll-mt-6 break-words font-display text-3xl leading-tight tracking-normal outline-none sm:text-4xl">
              {unit.title}
            </h1>
            <div className="mt-8 space-y-5 text-base leading-loose">
              {unit.blocks.map((block, index) => block.kind === "heading" ? (
                <h2 key={index} className="pt-4 font-display text-xl font-semibold leading-snug tracking-normal">{block.text}</h2>
              ) : block.kind === "prompt" ? (
                <p key={index} className="border-l-2 border-border pl-4 font-medium">{block.text}</p>
              ) : (
                <p key={index} className="break-words text-muted-foreground">{block.text}</p>
              ))}
            </div>
            <footer className="mt-12 border-t border-border pt-6">
              <div className="flex items-center justify-between gap-3">
                <Button variant="outline" disabled={selected === 0} onClick={() => choose(selected - 1)}><ArrowLeft aria-hidden="true" />Anterior</Button>
                <Button variant="outline" disabled={selected === course.units.length - 1} onClick={() => choose(selected + 1)}>Siguiente<ArrowRight aria-hidden="true" /></Button>
              </div>
              <p className="mt-6 text-xs text-muted-foreground">© 2026 Fernando Zea. Material de uso personal de participantes.</p>
            </footer>
          </article>
        </main>
      </div>
    </div>
  );
}