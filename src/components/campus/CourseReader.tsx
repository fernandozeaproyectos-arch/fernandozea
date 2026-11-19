import { useEffect, useRef, useState } from "react";
import { BookOpen, FileText, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Stage, useAnswers } from "./Stage";
import type { Course } from "./types";

// The campus server supplies course data after checking the current enrollment.
export function CourseReader({
  course,
  onLogout,
  loadManual,
}: {
  course: Course;
  onLogout?: () => void;
  // Fetches the private PDF with the current session and returns a local object URL.
  loadManual?: () => Promise<string>;
}) {
  const [selected, setSelected] = useState(0);
  const { name, answers, saveAnswer, saving } = useAnswers();
  const [manual, setManual] = useState<{ status: "closed" | "loading" | "error" } | { status: "open"; url: string }>({ status: "closed" });
  const heading = useRef<HTMLHeadingElement>(null);
  const unit = course.units[selected];

  useEffect(() => {
    return () => {
      setManual((current) => {
        if (current.status === "open") URL.revokeObjectURL(current.url);
        return current;
      });
    };
  }, []);

  async function openManual() {
    if (!loadManual) return;
    setManual({ status: "loading" });
    try {
      const url = await loadManual();
      setManual({ status: "open", url });
    } catch {
      setManual({ status: "error" });
    }
  }

  function closeManual() {
    setManual((current) => {
      if (current.status === "open") URL.revokeObjectURL(current.url);
      return { status: "closed" };
    });
  }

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
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-border px-6 py-6 lg:px-10">
        <div>
          <p className="font-display text-xl font-semibold">Academia Fernando Zea</p>
          <p className="mt-1 text-sm text-muted-foreground">{name ? `Hola, ${name}. Pensar. Cuestionar. Comunicar.` : "Pensar. Cuestionar. Comunicar."}</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {loadManual && (
            <Button
              variant="outline"
              onClick={() => void openManual()}
              disabled={manual.status === "loading"}
            >
              <FileText aria-hidden="true" />
              {manual.status === "loading" ? "Cargando manual…" : "Manual en PDF"}
            </Button>
          )}
          {onLogout && (
            <Button variant="outline" onClick={onLogout}>
              Cerrar sesión
            </Button>
          )}
        </div>
      </header>
      {manual.status === "open" && (
        <section
          aria-label="Manual del participante en PDF"
          className="border-b border-border bg-secondary px-4 py-4 lg:px-10"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-3 flex items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Manual del participante. Documento de uso personal.
              </p>
              <Button variant="ghost" size="sm" onClick={closeManual}>
                <X aria-hidden="true" />
                Cerrar manual
              </Button>
            </div>
            <iframe
              title="Manual del participante en PDF"
              src={manual.url}
              className="h-[75vh] w-full rounded-md border border-border bg-background"
            />
          </div>
        </section>
      )}
      {manual.status === "error" && (
        <p role="alert" className="border-b border-border px-6 py-3 text-sm text-muted-foreground lg:px-10">
          No se pudo cargar el manual. Intenta de nuevo.
        </p>
      )}
      <div className="mx-auto grid max-w-7xl lg:grid-cols-[19rem_minmax(0,1fr)]">
        <nav
          aria-label="Índice del curso"
          className="min-w-0 border-b border-border bg-secondary px-4 py-6 lg:border-r lg:border-b-0"
        >
          <p className="mb-5 flex items-center gap-2 px-2 font-display text-lg">
            <BookOpen aria-hidden="true" />
            Método de Fernando Zea
          </p>
          {(["introduction", "session", "annex"] as const).map((kind) => (
            <section key={kind} className="mb-6">
              <h2 className="px-2 pb-2 text-xs font-medium uppercase tracking-normal text-muted-foreground">
                {kind === "introduction"
                  ? "Introducción y fichas"
                  : kind === "session"
                    ? "Clases"
                    : "Anexos"}
              </h2>
              <ul className="space-y-1">
                {course.units.map(
                  (item, index) =>
                    item.kind === kind && (
                      <li key={item.id}>
                        <Button
                          variant={selected === index ? "secondary" : "ghost"}
                          aria-current={selected === index ? "step" : undefined}
                          onClick={() => choose(index)}
                          className={`h-auto min-h-10 w-full justify-start whitespace-normal px-3 py-2 text-left text-sm leading-relaxed ${selected === index ? "border border-border bg-accent text-foreground" : "text-muted-foreground"}`}
                        >
                          {item.title.replace(/^MÉTODO FERNANDO ZEA$/, "MÉTODO DE FERNANDO ZEA")}
                        </Button>
                      </li>
                    ),
                )}
              </ul>
            </section>
          ))}
        </nav>
        <main className="min-w-0 px-4 py-8 lg:px-10 lg:py-10">
          <Stage key={unit.id} unit={unit} name={name} answers={answers} onAnswer={saveAnswer} saving={saving} isFirst={selected === 0} isLast={selected === course.units.length - 1} onPrev={() => choose(selected - 1)} onNext={() => choose(selected + 1)} headingRef={heading} />
        </main>
      </div>
    </div>
  );
}
