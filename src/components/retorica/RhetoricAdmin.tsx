import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Check, Eye, EyeOff, Loader2, Plus, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  activityNames,
  contentKinds,
  profiles,
  resourceState,
  rubric,
  selfCriteria,
  states,
  type ContentKind,
  type ContentOverride,
  type LabContent,
  type ProfileId,
  type ProgressRow,
} from "@/lib/rhetoric";
import {
  labAction,
  labAdmin,
  loadLabContent,
  type LabActivity,
  type LabState,
} from "@/lib/rhetoric-client";

type Overview = {
  student_id: string;
  full_name: string;
  profile: ProfileId | null;
  progress: ProgressRow[];
  activities: number;
  seconds: number;
  last_activity: string | null;
  pending_reviews: number;
}[];
type Assignment = {
  id: string;
  student_id: string | null;
  kind: "ejercicio" | "reto-diario" | "reto-semanal";
  title: string;
  instructions: string;
  resource_ids: string[];
  starts_on: string;
  due_on: string | null;
  active: boolean;
  created_at: string;
  completed: number;
};
type Stats = {
  students: number;
  active_7d: number;
  activities_30d: number;
  seconds_30d: number;
  by_kind: Record<string, number>;
  resources: { id: string; students: number; ok: number; total: number; practiced: number }[];
};

const box = "rounded-2xl border border-border bg-card p-5";
const field = "h-10 w-full rounded-md border border-input bg-background px-3 text-sm";
const fmtDate = (iso: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString("es-MX", { day: "numeric", month: "short", year: "numeric" })
    : "—";

function useLoad<T>(load: () => Promise<T>) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await load());
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo cargar.");
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => void reload(), [reload]);
  return { data, error, loading, reload };
}

function Status({
  loading,
  error,
  onRetry,
}: {
  loading: boolean;
  error: string;
  onRetry: () => void;
}) {
  if (loading)
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
        <Loader2 className="size-4 animate-spin" /> Cargando…
      </p>
    );
  if (error)
    return (
      <div className="flex flex-wrap items-center gap-3">
        <p className="text-sm text-destructive">{error}</p>
        <Button size="sm" variant="outline" onClick={onRetry}>
          Reintentar
        </Button>
      </div>
    );
  return null;
}

export default function RhetoricAdmin() {
  const [tab, setTab] = useState<"alumnos" | "retos" | "contenido" | "estadisticas">("alumnos");
  const content = useLoad(loadLabContent);
  return (
    <section className="space-y-6">
      <header className="space-y-1">
        <h2 className="font-display text-2xl">Laboratorio de Retórica e Impacto</h2>
        <p className="text-sm text-muted-foreground">
          Seguimiento del alumnado, revisiones con rúbrica, retos y contenido. Los instructores ven
          solo a sus alumnos asignados; el contenido y las estadísticas generales son solo para
          administración.
        </p>
      </header>
      <nav className="flex flex-wrap gap-2" aria-label="Laboratorio de Retórica">
        {(
          [
            ["alumnos", "Alumnos y revisiones"],
            ["retos", "Retos y asignaciones"],
            ["contenido", "Contenido"],
            ["estadisticas", "Estadísticas"],
          ] as const
        ).map(([id, label]) => (
          <Button
            key={id}
            size="sm"
            variant={tab === id ? "default" : "outline"}
            aria-pressed={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </Button>
        ))}
      </nav>
      {!content.data ? (
        <Status loading={content.loading} error={content.error} onRetry={content.reload} />
      ) : tab === "alumnos" ? (
        <Students content={content.data} />
      ) : tab === "retos" ? (
        <Assignments content={content.data} />
      ) : tab === "contenido" ? (
        <ContentEditor content={content.data} onSaved={content.reload} />
      ) : (
        <StatsView content={content.data} />
      )}
    </section>
  );
}

// ——— Alumnos ———
function Students({ content }: { content: LabContent }) {
  const overview = useLoad(() => labAdmin<Overview>("overview"));
  const [selected, setSelected] = useState<{ id: string; name: string } | null>(null);
  const [query, setQuery] = useState("");
  if (selected)
    return (
      <StudentDetail
        content={content}
        student={selected}
        onBack={() => {
          setSelected(null);
          void overview.reload();
        }}
      />
    );
  const list = (overview.data ?? []).filter(
    (s) => !query || s.full_name.toLowerCase().includes(query.toLowerCase()),
  );
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar alumno…"
          className="max-w-xs"
        />
        <Button size="sm" variant="outline" onClick={() => void overview.reload()}>
          <RefreshCw /> Actualizar
        </Button>
      </div>
      <Status loading={overview.loading} error={overview.error} onRetry={overview.reload} />
      {overview.data && (
        <div className="overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[44rem] text-left text-sm">
            <thead className="bg-muted/60 text-muted-foreground">
              <tr>
                <th className="px-4 py-2">Alumno</th>
                <th>Perfil</th>
                <th>Demostrados</th>
                <th>Dominados</th>
                <th>Actividades</th>
                <th>Tiempo</th>
                <th>Última actividad</th>
                <th>Por revisar</th>
              </tr>
            </thead>
            <tbody>
              {list.map((s) => {
                const levels = s.progress.map((row) => resourceState(row).state);
                return (
                  <tr key={s.student_id} className="border-t border-border hover:bg-muted/30">
                    <td className="px-4 py-2">
                      <button
                        className="font-medium underline-offset-4 hover:underline"
                        onClick={() => setSelected({ id: s.student_id, name: s.full_name })}
                      >
                        {s.full_name}
                      </button>
                    </td>
                    <td>{s.profile ? profiles[s.profile] : "—"}</td>
                    <td>
                      {levels.filter((l) => l >= 5).length}/{content.resources.length}
                    </td>
                    <td>{levels.filter((l) => l === 6).length}</td>
                    <td>{s.activities}</td>
                    <td>{Math.round(s.seconds / 60)} min</td>
                    <td>{fmtDate(s.last_activity)}</td>
                    <td>
                      {s.pending_reviews ? (
                        <span className="rounded-full bg-amber-200 px-2 py-0.5 text-xs font-semibold text-amber-950">
                          {s.pending_reviews}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!list.length && (
            <p className="px-4 py-6 text-sm text-muted-foreground">Sin alumnos que mostrar.</p>
          )}
        </div>
      )}
    </div>
  );
}

function StudentDetail({
  content,
  student,
  onBack,
}: {
  content: LabContent;
  student: { id: string; name: string };
  onBack: () => void;
}) {
  const snapshot = useLoad(() => labAdmin<LabState>("student", `&id=${student.id}`));
  const [reviewing, setReviewing] = useState<LabActivity | null>(null);
  const name = (id: string) => content.resources.find((r) => r.id === id)?.name ?? id;
  const data = snapshot.data;
  const history = useMemo(() => {
    if (!data) return [];
    return data.activity
      .filter((a) => a.reviewed_at && a.teacher_scores)
      .map((a) => ({
        date: a.reviewed_at!,
        avg:
          a.teacher_scores!.filter(Boolean).reduce((x, y) => x + y, 0) /
          Math.max(1, a.teacher_scores!.filter(Boolean).length),
      }));
  }, [data]);
  return (
    <div className="space-y-5">
      <Button size="sm" variant="ghost" onClick={onBack}>
        <ArrowLeft /> Todos los alumnos
      </Button>
      <h3 className="font-display text-xl">{student.name}</h3>
      <Status loading={snapshot.loading} error={snapshot.error} onRetry={snapshot.reload} />
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["Perfil", data.profile ? profiles[data.profile.profile] : "General"],
              ["Actividades", data.totals.activities],
              ["Días practicados", data.totals.days],
              ["Tiempo", `${Math.round(data.totals.seconds / 60)} min`],
            ].map(([label, value]) => (
              <div key={label as string} className={box}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-semibold">{value}</p>
              </div>
            ))}
          </div>
          {data.profile?.goal && (
            <p className="text-sm">
              <strong>Meta:</strong> {data.profile.goal}
            </p>
          )}
          {(data.profile?.diagnostic || data.profile?.final_report) && (
            <div className={box}>
              <p className="font-semibold">Diagnóstico y desafío final</p>
              <ReportTable
                diagnostic={data.profile?.diagnostic as Report | null}
                final={data.profile?.final_report as Report | null}
              />
            </div>
          )}
          {history.length > 1 && (
            <div className={box}>
              <p className="font-semibold">Evolución de tus evaluaciones (promedio de rúbrica)</p>
              <ol className="mt-2 flex flex-wrap gap-2 text-sm">
                {[...history].reverse().map((h, i) => (
                  <li key={i} className="rounded-full bg-muted px-3 py-1">
                    {fmtDate(h.date)}: {h.avg.toFixed(1)}
                  </li>
                ))}
              </ol>
            </div>
          )}
          {reviewing ? (
            <ReviewForm
              activity={reviewing}
              resourceName={name}
              onDone={() => {
                setReviewing(null);
                void snapshot.reload();
              }}
            />
          ) : (
            <div className={box}>
              <p className="mb-3 font-semibold">Actividad (más reciente primero)</p>
              <ul className="divide-y divide-border text-sm">
                {data.activity.map((a) => {
                  const forReview = (a.payload as { forReview?: boolean }).forReview;
                  return (
                    <li
                      key={a.id}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span>
                        <strong>{activityNames[a.kind] ?? a.kind}</strong>
                        {a.resource_ids.length > 0 && ` · ${a.resource_ids.map(name).join(", ")}`}
                        <span className="text-muted-foreground"> · {fmtDate(a.created_at)}</span>
                        {a.total ? ` · ${a.correct}/${a.total}` : ""}
                        {a.self_scores ? ` · autoevaluación ${a.self_scores.join("/")}` : ""}
                      </span>
                      {a.reviewed_at ? (
                        <span className="text-xs text-emerald-700">Revisado</span>
                      ) : a.self_scores || forReview ? (
                        <Button
                          size="sm"
                          variant={forReview ? "default" : "outline"}
                          onClick={() => setReviewing(a)}
                        >
                          {forReview ? "Revisar (solicitado)" : "Evaluar"}
                        </Button>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
              {!data.activity.length && (
                <p className="text-sm text-muted-foreground">Sin actividad todavía.</p>
              )}
            </div>
          )}
          <div className={box}>
            <p className="mb-3 font-semibold">Estado por recurso</p>
            <div className="grid gap-1.5 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {content.resources.map((r) => {
                const s = resourceState(data.progress.find((p) => p.resource_id === r.id));
                return (
                  <p key={r.id} className="flex justify-between gap-2">
                    <span>{r.name}</span>
                    <span
                      className={
                        s.state >= 5 ? "font-semibold text-emerald-700" : "text-muted-foreground"
                      }
                    >
                      {states[s.state - 1].short}
                      {s.validatedBy === "instructor" ? " ✓" : ""}
                    </span>
                  </p>
                );
              })}
            </div>
          </div>
          <AssignmentForm
            content={content}
            studentId={student.id}
            onSaved={() => void snapshot.reload()}
          />
        </>
      )}
    </div>
  );
}

function ReviewForm({
  activity,
  resourceName,
  onDone,
}: {
  activity: LabActivity;
  resourceName: (id: string) => string;
  onDone: () => void;
}) {
  const [scores, setScores] = useState<number[]>(rubric.map(() => 0));
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const payload = activity.payload as {
    prompt?: string;
    notes?: string;
    answer?: string;
    answers?: unknown;
  };
  return (
    <div className={`${box} space-y-4`}>
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">Evaluar · {activityNames[activity.kind]}</p>
        <Button size="sm" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
      </div>
      {payload.prompt && (
        <p className="text-sm">
          <strong>Consigna:</strong> {payload.prompt}
        </p>
      )}
      {activity.resource_ids.length > 0 && (
        <p className="text-sm">
          <strong>Recursos:</strong> {activity.resource_ids.map(resourceName).join(", ")}
        </p>
      )}
      {(payload.notes || payload.answer) && (
        <p className="rounded-md bg-muted p-3 text-sm">{payload.notes ?? payload.answer}</p>
      )}
      {activity.self_scores && (
        <p className="text-sm text-muted-foreground">
          Autoevaluación:{" "}
          {selfCriteria.map((c, i) => `${c.name} ${activity.self_scores![i]}`).join(" · ")}
        </p>
      )}
      <p className="text-xs text-muted-foreground">
        La grabación nunca sale del dispositivo del alumno: evalúa en clase o con lo que te
        comparta. 0 = no aplica. Aplicación y Naturalidad en 3 o más validan «Aplicación
        demostrada»; en 4 sobre una combinación o el desafío final validan «Dominado».
      </p>
      <div className="grid gap-3 md:grid-cols-2">
        {rubric.map((criterion, i) => (
          <label key={criterion.id} className="space-y-1 text-sm">
            <span className="font-medium">{criterion.name}</span>
            <select
              className={field}
              value={scores[i]}
              onChange={(e) =>
                setScores(scores.map((v, j) => (j === i ? Number(e.target.value) : v)))
              }
            >
              <option value={0}>No aplica</option>
              {criterion.levels.map((text, level) => (
                <option key={level} value={level + 1}>
                  {level + 1} · {text}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <label className="block space-y-1 text-sm">
        <span className="font-medium">Retroalimentación para el alumno</span>
        <Textarea
          value={feedback}
          maxLength={3000}
          onChange={(e) => setFeedback(e.target.value)}
          className="min-h-28"
        />
      </label>
      <Button
        disabled={saving || scores.every((v) => !v)}
        onClick={async () => {
          setSaving(true);
          setError("");
          try {
            await labAction({ action: "review", activity: activity.id, scores, feedback });
            onDone();
          } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo guardar.");
          } finally {
            setSaving(false);
          }
        }}
      >
        <Check /> Guardar evaluación
      </Button>
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

type Report = {
  date: string;
  identify: { ok: number; total: number };
  oral: number[];
  resourcesUsed?: number;
};

function ReportTable({ diagnostic, final }: { diagnostic: Report | null; final: Report | null }) {
  const rows: [string, (r: Report | null) => string][] = [
    ["Fecha", (r) => r?.date ?? "—"],
    ["Identificación", (r) => (r ? `${r.identify.ok}/${r.identify.total}` : "—")],
    ...selfCriteria.map(
      (c, i) =>
        [`${c.name} (autoevaluación)`, (r: Report | null) => String(r?.oral?.[i] ?? "—")] as [
          string,
          (r: Report | null) => string,
        ],
    ),
    ["Recursos en el discurso final", (r) => (r?.resourcesUsed ? String(r.resourcesUsed) : "—")],
  ];
  return (
    <table className="mt-2 w-full max-w-lg text-left text-sm">
      <thead className="text-muted-foreground">
        <tr>
          <th className="py-1">Indicador</th>
          <th>Diagnóstico</th>
          <th>Desafío final</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(([label, value]) => (
          <tr key={label} className="border-t border-border">
            <td className="py-1">{label}</td>
            <td>{value(diagnostic)}</td>
            <td>{value(final)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// ——— Retos y asignaciones ———
function AssignmentForm({
  content,
  studentId = null,
  initial,
  onSaved,
}: {
  content: LabContent;
  studentId?: string | null;
  initial?: Assignment;
  onSaved: () => void;
}) {
  const [kind, setKind] = useState<Assignment["kind"]>(
    initial?.kind ?? (studentId ? "ejercicio" : "reto-semanal"),
  );
  const [title, setTitle] = useState(initial?.title ?? "");
  const [instructions, setInstructions] = useState(initial?.instructions ?? "");
  const [resources, setResources] = useState<string[]>(initial?.resource_ids ?? []);
  const [startsOn, setStartsOn] = useState(initial?.starts_on ?? "");
  const [dueOn, setDueOn] = useState(initial?.due_on ?? "");
  const [active, setActive] = useState(initial?.active ?? true);
  const [state, setState] = useState("");
  return (
    <form
      className={`${box} space-y-3`}
      onSubmit={async (event) => {
        event.preventDefault();
        setState("saving");
        try {
          await labAction({
            action: "assign",
            id: initial?.id ?? null,
            student: initial ? initial.student_id : studentId,
            kind,
            title,
            instructions,
            resources,
            startsOn: startsOn || null,
            dueOn: dueOn || null,
            active,
          });
          setState("saved");
          if (!initial) {
            setTitle("");
            setInstructions("");
            setResources([]);
          }
          onSaved();
        } catch (e) {
          setState(e instanceof Error ? e.message : "No se pudo guardar.");
        }
      }}
    >
      <p className="font-semibold">
        {initial
          ? "Editar"
          : studentId
            ? "Asignar un ejercicio a este alumno"
            : "Nuevo reto para todo el alumnado"}
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-sm">
          <span>Tipo</span>
          <select
            className={field}
            value={kind}
            onChange={(e) => setKind(e.target.value as Assignment["kind"])}
          >
            <option value="ejercicio">Ejercicio asignado</option>
            <option value="reto-diario">Reto del día</option>
            <option value="reto-semanal">Desafío de la semana</option>
          </select>
        </label>
        <label className="space-y-1 text-sm">
          <span>Título</span>
          <Input
            required
            minLength={3}
            maxLength={160}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
        </label>
        <label className="space-y-1 text-sm">
          <span>Inicia</span>
          <Input type="date" value={startsOn} onChange={(e) => setStartsOn(e.target.value)} />
        </label>
        <label className="space-y-1 text-sm">
          <span>Fecha límite</span>
          <Input type="date" value={dueOn} onChange={(e) => setDueOn(e.target.value)} />
        </label>
      </div>
      <label className="block space-y-1 text-sm">
        <span>Instrucciones</span>
        <Textarea
          maxLength={2000}
          value={instructions}
          onChange={(e) => setInstructions(e.target.value)}
        />
      </label>
      <fieldset className="space-y-1 text-sm">
        <legend>Recursos (hasta 8)</legend>
        <div className="flex max-h-40 flex-wrap gap-1.5 overflow-y-auto rounded-md border border-border p-2">
          {content.resources.map((r) => {
            const on = resources.includes(r.id);
            return (
              <button
                type="button"
                key={r.id}
                aria-pressed={on}
                onClick={() =>
                  setResources((l) =>
                    on ? l.filter((x) => x !== r.id) : l.length < 8 ? [...l, r.id] : l,
                  )
                }
                className={`rounded-full border px-2.5 py-1 text-xs ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />{" "}
        Activo
      </label>
      <div className="flex items-center gap-3">
        <Button type="submit" size="sm" disabled={state === "saving"}>
          <Check /> Guardar
        </Button>
        {state && state !== "saving" && (
          <p className={`text-sm ${state === "saved" ? "text-emerald-700" : "text-destructive"}`}>
            {state === "saved" ? "Guardado." : state}
          </p>
        )}
      </div>
    </form>
  );
}

function Assignments({ content }: { content: LabContent }) {
  const list = useLoad(() => labAdmin<Assignment[]>("assignments"));
  const [editing, setEditing] = useState<string | null>(null);
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Los retos para todo el alumnado los crea la administración. Los instructores asignan
        ejercicios a sus alumnos desde «Alumnos y revisiones».
      </p>
      <AssignmentForm content={content} onSaved={() => void list.reload()} />
      <Status loading={list.loading} error={list.error} onRetry={list.reload} />
      {list.data?.map((a) =>
        editing === a.id ? (
          <AssignmentForm
            key={a.id}
            content={content}
            initial={a}
            onSaved={() => {
              setEditing(null);
              void list.reload();
            }}
          />
        ) : (
          <div key={a.id} className={`${box} flex flex-wrap items-start justify-between gap-3`}>
            <div>
              <p className="font-semibold">
                {a.title}{" "}
                {!a.active && <span className="text-xs text-muted-foreground">(inactivo)</span>}
              </p>
              <p className="text-sm text-muted-foreground">
                {a.kind === "ejercicio"
                  ? "Ejercicio"
                  : a.kind === "reto-diario"
                    ? "Reto del día"
                    : "Desafío de la semana"}{" "}
                · {a.student_id ? "Personal" : "Todo el alumnado"} · desde {a.starts_on}
                {a.due_on ? ` hasta ${a.due_on}` : ""} · completado por {a.completed}
              </p>
            </div>
            <Button size="sm" variant="outline" onClick={() => setEditing(a.id)}>
              Editar
            </Button>
          </div>
        ),
      )}
    </div>
  );
}

// ——— Contenido ———
const kindNames: Record<ContentKind, string> = {
  recurso: "Recursos (fichas)",
  tema: "Temas de la ruleta",
  presion: "Preguntas bajo presión",
  argumento: "Escenarios de debate",
  combinacion: "Combinaciones",
  discurso: "Discursos incompletos",
  detective: "Fragmentos de detectives",
  fabrica: "Ideas de la fábrica",
  idea: "Una idea, diez maneras",
};

function ContentEditor({ content, onSaved }: { content: LabContent; onSaved: () => void }) {
  const overrides = useLoad(() => labAdmin<ContentOverride[]>("content"));
  const [kind, setKind] = useState<ContentKind>("recurso");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<{ id: string; text: string; isNew: boolean } | null>(null);
  const [importText, setImportText] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const items = content[contentKinds[kind]] as unknown as {
    id: string;
    name?: string;
    topic?: string;
    question?: string;
    claim?: string;
    title?: string;
    idea?: string;
    prompt?: string;
    text?: string;
  }[];
  const hidden = (overrides.data ?? []).filter((o) => o.kind === kind && !o.active);
  const own = new Set((overrides.data ?? []).filter((o) => o.kind === kind).map((o) => o.id));
  const label = (item: (typeof items)[number]) =>
    item.name ??
    item.topic ??
    item.question ??
    item.claim ??
    item.title ??
    item.idea ??
    item.prompt ??
    item.text ??
    item.id;
  const visible = items.filter(
    (i) => !query || `${i.id} ${label(i)}`.toLowerCase().includes(query.toLowerCase()),
  );
  async function save(
    list: { id: string; kind: ContentKind; active: boolean; data: Record<string, unknown> }[],
  ) {
    setBusy(true);
    setMessage("");
    try {
      const result = await labAction<{ saved: number }>({ action: "content-save", items: list });
      setMessage(`Guardado: ${result.saved} ${result.saved === 1 ? "elemento" : "elementos"}.`);
      setEditing(null);
      void overrides.reload();
      onSaved();
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        El contenido base viene con el sitio. Aquí puedes ocultar elementos, corregirlos o agregar
        nuevos sin tocar el código; cada cambio se valida antes de guardarse.
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <select
          className={`${field} max-w-xs`}
          value={kind}
          onChange={(e) => {
            setKind(e.target.value as ContentKind);
            setEditing(null);
          }}
        >
          {(Object.keys(kindNames) as ContentKind[]).map((k) => (
            <option key={k} value={k}>
              {kindNames[k]} ({(content[contentKinds[k]] as unknown[]).length})
            </option>
          ))}
        </select>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar…"
          className="max-w-xs"
        />
        <Button
          size="sm"
          variant="outline"
          onClick={() => {
            const template = items[0]
              ? { ...items[0], id: `nuevo-${Date.now().toString(36)}` }
              : { id: "nuevo" };
            setEditing({ id: template.id, text: JSON.stringify(template, null, 2), isNew: true });
          }}
        >
          <Plus /> Nuevo
        </Button>
      </div>
      {message && <p className="text-sm">{message}</p>}
      {editing && (
        <div className={`${box} space-y-3`}>
          <p className="font-semibold">
            {editing.isNew ? "Nuevo elemento" : `Editar ${editing.id}`}
          </p>
          <p className="text-xs text-muted-foreground">
            Formato JSON. El campo «id» identifica el elemento: usa minúsculas, números y guiones.
          </p>
          <Textarea
            value={editing.text}
            onChange={(e) => setEditing({ ...editing, text: e.target.value })}
            className="min-h-80 font-mono text-xs"
            spellCheck={false}
          />
          <div className="flex gap-2">
            <Button
              size="sm"
              disabled={busy}
              onClick={() => {
                try {
                  const data = JSON.parse(editing.text) as Record<string, unknown>;
                  void save([{ id: String(data.id ?? editing.id), kind, active: true, data }]);
                } catch {
                  setMessage("El JSON no es válido.");
                }
              }}
            >
              <Check /> Guardar
            </Button>
            <Button size="sm" variant="ghost" onClick={() => setEditing(null)}>
              Cancelar
            </Button>
          </div>
        </div>
      )}
      <Status loading={overrides.loading} error={overrides.error} onRetry={overrides.reload} />
      <div className="divide-y divide-border rounded-2xl border border-border">
        {visible.slice(0, 80).map((item) => (
          <div
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm"
          >
            <span className="min-w-0 flex-1 truncate">
              <span className="text-muted-foreground">{item.id}</span> · {label(item)}
              {own.has(item.id) && (
                <span className="ml-2 rounded-full bg-muted px-2 py-0.5 text-xs">editado</span>
              )}
            </span>
            <span className="flex gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={() =>
                  setEditing({ id: item.id, text: JSON.stringify(item, null, 2), isNew: false })
                }
              >
                Editar
              </Button>
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                aria-label="Ocultar"
                onClick={() => void save([{ id: item.id, kind, active: false, data: {} }])}
              >
                <EyeOff />
              </Button>
            </span>
          </div>
        ))}
        {visible.length > 80 && (
          <p className="px-4 py-2 text-xs text-muted-foreground">
            Mostrando 80 de {visible.length}. Usa la búsqueda.
          </p>
        )}
      </div>
      {hidden.length > 0 && (
        <div className={box}>
          <p className="mb-2 font-semibold">Ocultos</p>
          {hidden.map((h) => (
            <p key={h.id} className="flex items-center justify-between text-sm">
              {h.id}
              <Button
                size="sm"
                variant="ghost"
                disabled={busy}
                onClick={() =>
                  void save([
                    {
                      id: h.id,
                      kind,
                      active: true,
                      data: h.data && Object.keys(h.data).length ? h.data : {},
                    },
                  ])
                }
              >
                <Eye /> Mostrar
              </Button>
            </p>
          ))}
        </div>
      )}
      <div className={`${box} space-y-2`}>
        <p className="font-semibold">Importación masiva</p>
        <p className="text-xs text-muted-foreground">
          Pega un arreglo JSON de elementos de «{kindNames[kind]}» (hasta 300). Si un id ya existe,
          se reemplaza.
        </p>
        <Textarea
          value={importText}
          onChange={(e) => setImportText(e.target.value)}
          className="min-h-32 font-mono text-xs"
          spellCheck={false}
          placeholder='[{ "id": "...", ... }]'
        />
        <Button
          size="sm"
          disabled={busy || !importText.trim()}
          onClick={() => {
            try {
              const list = JSON.parse(importText) as Record<string, unknown>[];
              if (!Array.isArray(list)) throw new Error();
              void save(list.map((data) => ({ id: String(data.id), kind, active: true, data })));
            } catch {
              setMessage("El texto debe ser un arreglo JSON válido.");
            }
          }}
        >
          <Upload /> Importar
        </Button>
      </div>
    </div>
  );
}

// ——— Estadísticas ———
function StatsView({ content }: { content: LabContent }) {
  const stats = useLoad(() => labAdmin<Stats>("stats"));
  const data = stats.data;
  const name = (id: string) => content.resources.find((r) => r.id === id)?.name ?? id;
  const resources = [...(data?.resources ?? [])];
  return (
    <div className="space-y-4">
      <Status loading={stats.loading} error={stats.error} onRetry={stats.reload} />
      {data && (
        <>
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              ["Alumnos que han entrenado", data.students],
              ["Activos últimos 7 días", data.active_7d],
              ["Actividades (30 días)", data.activities_30d],
              ["Horas de práctica (30 días)", (data.seconds_30d / 3600).toFixed(1)],
            ].map(([label, value]) => (
              <div key={label as string} className={box}>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-2xl font-semibold">{value}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div className={box}>
              <p className="mb-2 font-semibold">Uso por dinámica (30 días)</p>
              {Object.entries(data.by_kind)
                .sort((a, b) => b[1] - a[1])
                .map(([kind, n]) => (
                  <p key={kind} className="flex justify-between text-sm">
                    <span>{activityNames[kind] ?? kind}</span>
                    <span>{n}</span>
                  </p>
                ))}
            </div>
            <div className={box}>
              <p className="mb-2 font-semibold">Recursos con menor acierto</p>
              {resources
                .filter((r) => r.total >= 5)
                .sort((a, b) => a.ok / a.total - b.ok / b.total)
                .slice(0, 10)
                .map((r) => (
                  <p key={r.id} className="flex justify-between text-sm">
                    <span>{name(r.id)}</span>
                    <span>
                      {Math.round((r.ok / r.total) * 100)} % · {r.total} respuestas
                    </span>
                  </p>
                ))}
              <p className="mt-3 mb-2 font-semibold">Recursos más practicados</p>
              {resources
                .sort((a, b) => b.practiced - a.practiced)
                .slice(0, 10)
                .map((r) => (
                  <p key={r.id} className="flex justify-between text-sm">
                    <span>{name(r.id)}</span>
                    <span>
                      {r.practiced} prácticas · {r.students} alumnos
                    </span>
                  </p>
                ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
