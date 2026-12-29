import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { SimulatorReportCard } from "./SimulatorReport";
import { previewCourseOptions } from "@/lib/campus-preview-courses";
import type { SimulatorAdminItem } from "@/lib/simulator";
import { loadSimulatorAdmin } from "@/lib/simulator-client";

const courseLabel = (slug: string) =>
  previewCourseOptions.find((item) => item.slug === slug)?.label ?? slug;

/** Every finished conversation of the academy, newest first, so the instructor can prepare each class. */
export function SimulatorAdmin() {
  const [items, setItems] = useState<SimulatorAdminItem[]>();
  const [error, setError] = useState("");
  const [course, setCourse] = useState("all");
  const [query, setQuery] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    setError("");
    void loadSimulatorAdmin()
      .then((data) => active && setItems(data))
      .catch(
        (reason: unknown) =>
          active && setError(reason instanceof Error ? reason.message : "No se pudo cargar."),
      );
    return () => {
      active = false;
    };
  }, [revision]);

  const visible = useMemo(() => {
    const words = query
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .split(/\s+/)
      .filter(Boolean);
    return (items ?? []).filter((item) => {
      if (course !== "all" && item.course !== course) return false;
      const name = (item.full_name ?? "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "");
      return words.every((word) => name.includes(word));
    });
  }, [items, course, query]);

  const thisMonth = (items ?? []).filter(
    (item) => new Date(item.completed_at).getMonth() === new Date().getMonth(),
  ).length;

  return (
    <section className="space-y-5" aria-labelledby="simulator-admin-heading">
      <div className="space-y-1">
        <h2 id="simulator-admin-heading" className="font-display text-2xl">
          Simulador de Conversaciones
        </h2>
        <p className="text-sm text-muted-foreground">
          Reportes de las conversaciones que terminaron tus estudiantes. Revísalos antes de las
          clases en vivo. No se guarda audio ni transcripción: solo el reporte.
        </p>
      </div>
      <div className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm">
          <span className="block text-muted-foreground">Curso</span>
          <select
            value={course}
            onChange={(event) => setCourse(event.currentTarget.value)}
            className="min-h-10 rounded-md border border-border bg-background px-3"
          >
            <option value="all">Todos los cursos</option>
            {previewCourseOptions.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span className="block text-muted-foreground">Estudiante</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            placeholder="Buscar por nombre"
            className="min-h-10 rounded-md border border-border bg-background px-3"
          />
        </label>
        <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>
          Actualizar
        </Button>
        {items && (
          <p className="text-sm text-muted-foreground">
            {items.length} {items.length === 1 ? "reporte" : "reportes"} · {thisMonth} este mes
          </p>
        )}
      </div>
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      {!items && !error && <p className="text-sm text-muted-foreground">Cargando…</p>}
      {items && !visible.length && (
        <p className="text-sm text-muted-foreground">
          {items.length
            ? "Ningún reporte coincide con el filtro."
            : "Todavía no hay conversaciones terminadas."}
        </p>
      )}
      <ul className="space-y-3">
        {visible.map((item) => (
          <li key={item.id}>
            <details className="rounded-xl border border-border bg-card">
              <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-2 p-4">
                <span>
                  <span className="font-medium">{item.full_name || "Sin nombre"}</span>
                  <span className="text-muted-foreground">
                    {" "}
                    · {courseLabel(item.course)} · {item.report.title}
                  </span>
                </span>
                <span className="text-sm text-muted-foreground">
                  {new Date(item.completed_at).toLocaleString("es-MX", {
                    day: "numeric",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}{" "}
                  · <strong className="text-gold">{item.report.average.toFixed(1)} / 5</strong>
                </span>
              </summary>
              <div className="rounded-b-xl bg-slate-950 p-4 sm:p-6">
                <SimulatorReportCard report={item.report} />
              </div>
            </details>
          </li>
        ))}
      </ul>
    </section>
  );
}
