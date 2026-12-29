import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  Flame,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  activityNames,
  categories,
  categorySummary,
  dailySession,
  pick,
  profileIds,
  profiles,
  resourceState,
  rubric,
  shuffle,
  stateCriteria,
  states,
  type ProfileId,
} from "@/lib/rhetoric";
import { labAction } from "@/lib/rhetoric-client";
import { useLab } from "./lab-context";
import { ResourceCard } from "./Home";
import {
  Chip,
  Eyebrow,
  OralRunner,
  Panel,
  QuizItem,
  ViewHeader,
  WriteItem,
  primary,
  secondary,
  useElapsed,
} from "./ui";

const todayKey = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(new Date());

// ——— Tu reto de hoy ———
export function Hoy() {
  const { content, state, record, resource, go } = useLab();
  const [minutes, setMinutes] = useState<5 | 10 | 15 | 20 | null>(null);
  const [chosen, setChosen] = useState<string[]>([]);
  const [manual, setManual] = useState(false);
  const [at, setAt] = useState(0);
  const [finished, setFinished] = useState(false);
  const elapsed = useElapsed();
  const steps = useMemo(
    () =>
      minutes
        ? dailySession(
            minutes,
            content,
            state.progress,
            `${todayKey()}-${minutes}-${chosen.join()}`,
            chosen,
          )
        : [],
    // The plan is fixed when the session starts.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [minutes],
  );
  const assignments = state.assignments.filter((a) => !a.done);
  if (!minutes)
    return (
      <div className="space-y-6">
        <ViewHeader
          eyebrow="Tu reto de hoy"
          title="¿Cuánto tiempo tienes?"
          lead="Armamos una sesión que mezcla identificar, escribir y hablar, priorizando tus repasos pendientes y lo que más te cuesta."
        />
        {assignments.length > 0 && (
          <Panel className="space-y-3 border-amber-300/30">
            <Eyebrow>Asignado para ti</Eyebrow>
            {assignments.map((a) => (
              <div
                key={a.id}
                className="flex flex-col gap-2 border-t border-slate-800 pt-3 first:border-0 first:pt-0 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-semibold text-white">{a.title}</p>
                  {a.instructions && <p className="text-sm text-slate-300">{a.instructions}</p>}
                  {a.due_on && <p className="text-xs text-slate-500">Fecha límite: {a.due_on}</p>}
                </div>
                {a.resource_ids[0] && (
                  <Button
                    variant="outline"
                    className={secondary}
                    onClick={() => go({ name: "resource", id: a.resource_ids[0], stage: 4 })}
                  >
                    Practicar {resource(a.resource_ids[0])?.name} <ArrowRight />
                  </Button>
                )}
              </div>
            ))}
          </Panel>
        )}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([5, 10, 15, 20] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMinutes(m)}
              className="rounded-3xl border border-slate-700 bg-slate-900/70 p-5 text-left transition hover:-translate-y-0.5 hover:border-amber-300"
            >
              <Clock className="size-5 text-amber-200" aria-hidden="true" />
              <span className="mt-3 block font-editorial text-4xl text-white">{m}</span>
              <span className="text-sm text-slate-400">minutos</span>
            </button>
          ))}
        </div>
        <Panel className="space-y-3">
          <label className="flex items-center gap-2 text-sm text-slate-200">
            <input type="checkbox" checked={manual} onChange={(e) => setManual(e.target.checked)} />
            Prefiero elegir yo los recursos de hoy
          </label>
          {manual && (
            <div className="flex flex-wrap gap-2">
              {content.resources.map((r) => {
                const on = chosen.includes(r.id);
                return (
                  <button
                    key={r.id}
                    aria-pressed={on}
                    onClick={() =>
                      setChosen((l) =>
                        on ? l.filter((x) => x !== r.id) : l.length < 5 ? [...l, r.id] : l,
                      )
                    }
                    className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-amber-300 bg-amber-300/15 text-amber-50" : "border-slate-700 bg-slate-900 text-slate-300"}`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
          )}
        </Panel>
      </div>
    );
  const step = steps[at];
  const next = () => {
    if (at + 1 < steps.length) setAt(at + 1);
    else {
      setFinished(true);
      void record({
        kind: "reto",
        resources: [...new Set(steps.flatMap((s) => ("resource" in s ? [s.resource] : [])))].slice(
          0,
          8,
        ),
        seconds: elapsed(),
        payload: { minutes, steps: steps.length },
      });
    }
  };
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow={`Tu reto de hoy · ${minutes} minutos`}
        title={finished ? "Reto completado" : `Paso ${at + 1} de ${steps.length}`}
        back={{ name: "home" }}
      />
      <div className="h-1.5 overflow-hidden rounded-full bg-slate-800" aria-hidden="true">
        <div
          className="h-full rounded-full bg-amber-300 transition-all duration-500"
          style={{ width: `${((finished ? steps.length : at) / steps.length) * 100}%` }}
        />
      </div>
      {finished ? (
        <Panel className="space-y-4 text-center">
          <Trophy className="mx-auto size-10 text-amber-300" />
          <p className="font-editorial text-2xl text-white">
            Bien hecho. La constancia es lo que convierte la técnica en hábito.
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <Button className={primary} onClick={() => go({ name: "progreso" })}>
              Ver mi progreso
            </Button>
            <Button variant="outline" className={secondary} onClick={() => go({ name: "home" })}>
              Volver al laboratorio
            </Button>
          </div>
        </Panel>
      ) : step ? (
        <Panel className="campus-rise space-y-4" key={at}>
          {"resource" in step && (
            <Eyebrow className="text-sky-200">{resource(step.resource)?.name}</Eyebrow>
          )}
          {step.kind === "identifica" && (
            <StepQuiz resourceId={step.resource} item={step.item} onNext={next} />
          )}
          {step.kind === "practica" && (
            <>
              <WriteItem
                item={resource(step.resource)!.practice[step.item]}
                resource={step.resource}
              />
              <Button variant="outline" className={secondary} onClick={next}>
                Siguiente paso <ArrowRight />
              </Button>
            </>
          )}
          {step.kind === "oral" && (
            <>
              <OralRunner
                kind="improvisa"
                resources={[step.resource]}
                prompt={resource(step.resource)!.oral[step.item].prompt}
                prepSeconds={resource(step.resource)!.oral[step.item].prepSeconds}
                speakSeconds={resource(step.resource)!.oral[step.item].speakSeconds}
              />
              <Button variant="outline" className={secondary} onClick={next}>
                Siguiente paso <ArrowRight />
              </Button>
            </>
          )}
          {step.kind === "detective" && <StepDetective id={step.fragment} onNext={next} />}
        </Panel>
      ) : (
        <Panel>
          <p className="text-slate-300">No hay ejercicios disponibles.</p>
        </Panel>
      )}
    </div>
  );
}

function StepQuiz({
  resourceId,
  item,
  onNext,
}: {
  resourceId: string;
  item: number;
  onNext: () => void;
}) {
  const { resource, record } = useLab();
  const [done, setDone] = useState(false);
  const elapsed = useElapsed();
  const r = resource(resourceId)!;
  return (
    <>
      <QuizItem
        item={r.identify[item]}
        onAnswered={(ok) => {
          setDone(true);
          void record({
            kind: "identifica",
            resources: [resourceId],
            seconds: elapsed(),
            correct: ok ? 1 : 0,
            total: 1,
          });
        }}
      />
      {done && (
        <Button variant="outline" className={secondary} onClick={onNext}>
          Siguiente paso <ArrowRight />
        </Button>
      )}
    </>
  );
}

function StepDetective({ id, onNext }: { id: string; onNext: () => void }) {
  const { content, resource } = useLab();
  const fragment = content.fragments.find((f) => f.id === id);
  const [show, setShow] = useState(false);
  if (!fragment) return null;
  return (
    <div className="space-y-4">
      <Eyebrow className="text-sky-200">Detective · ¿qué recursos encuentras?</Eyebrow>
      <p className="font-editorial text-xl text-white">«{fragment.text}»</p>
      {!show ? (
        <Button className={primary} onClick={() => setShow(true)}>
          Lo pensé, ver respuesta
        </Button>
      ) : (
        <>
          <p className="rounded-xl bg-slate-900/70 px-4 py-3 text-sm text-slate-200">
            <strong className="text-white">
              {fragment.resources.map((r) => resource(r)?.name).join(", ")}.
            </strong>{" "}
            {fragment.explanation}
          </p>
          <Button variant="outline" className={secondary} onClick={onNext}>
            Siguiente paso <ArrowRight />
          </Button>
        </>
      )}
    </div>
  );
}

// ——— Mi progreso ———
const achievements = [
  {
    id: "primer",
    name: "Primer paso",
    text: "Completaste tu primera actividad.",
    test: (s: Stats) => s.activities >= 1,
  },
  {
    id: "explorador",
    name: "Explorador",
    text: "Conoces 10 recursos.",
    test: (s: Stats) => s.known >= 10,
  },
  {
    id: "ruta",
    name: "Ruta completa",
    text: "Conoces todos los recursos de una ruta.",
    test: (s: Stats) => s.fullCategory,
  },
  {
    id: "voz",
    name: "Voz propia",
    text: "10 retos orales autoevaluados.",
    test: (s: Stats) => s.oral >= 10,
  },
  {
    id: "constancia",
    name: "Constancia",
    text: "Practicaste 7 días distintos.",
    test: (s: Stats) => s.days >= 7,
  },
  {
    id: "aplicacion",
    name: "Aplicación demostrada",
    text: "5 recursos con aplicación demostrada.",
    test: (s: Stats) => s.demonstrated >= 5,
  },
  {
    id: "repertorio",
    name: "Repertorio",
    text: "20 frases en tu repertorio.",
    test: (s: Stats) => s.repertoire >= 20,
  },
  {
    id: "maestria",
    name: "Maestría",
    text: "10 recursos dominados.",
    test: (s: Stats) => s.mastered >= 10,
  },
];
type Stats = {
  activities: number;
  known: number;
  fullCategory: boolean;
  oral: number;
  days: number;
  demonstrated: number;
  repertoire: number;
  mastered: number;
};

export function Progreso() {
  const { content, state, progress, go } = useLab();
  const summary = categorySummary(content.resources, state.progress);
  const byState = states.map(
    (s) => content.resources.filter((r) => resourceState(progress(r.id)).state === s.id).length,
  );
  const stats: Stats = {
    activities: state.totals.activities,
    known: content.resources.length - byState[0],
    fullCategory: summary.some((c) =>
      content.resources
        .filter((r) => r.category === c.category)
        .every((r) => resourceState(progress(r.id)).state >= 2),
    ),
    oral: state.progress.reduce((sum, r) => sum + r.oral, 0),
    days: state.totals.days,
    demonstrated: byState[4] + byState[5],
    repertoire: state.repertoire.length,
    mastered: byState[5],
  };
  const sorted = [...summary].filter((c) => c.count).sort((a, b) => b.average - a.average);
  const due = content.resources.filter((r) => resourceState(progress(r.id)).due);
  const hours = Math.floor(state.totals.seconds / 3600);
  const mins = Math.round((state.totals.seconds % 3600) / 60);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Mi progreso retórico"
        title="Tu avance, con criterios claros"
        lead="Ningún estado se gana solo con completar actividades: los últimos niveles piden aplicación oral demostrada."
      />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[
          ["Actividades", state.totals.activities],
          ["Tiempo de práctica", hours ? `${hours} h ${mins} min` : `${mins} min`],
          ["Días practicados", state.totals.days],
          ["Frases en repertorio", state.repertoire.length],
        ].map(([label, value]) => (
          <Panel key={label as string} className="!p-4">
            <p className="text-sm text-slate-400">{label}</p>
            <p className="font-editorial text-3xl font-semibold text-white">{value}</p>
          </Panel>
        ))}
      </div>
      <Panel className="space-y-4">
        <Eyebrow>Estados de los {content.resources.length} recursos</Eyebrow>
        <div
          className="flex h-3 overflow-hidden rounded-full bg-slate-800"
          role="img"
          aria-label={states.map((s, i) => `${s.name}: ${byState[i]}`).join(", ")}
        >
          {byState.map(
            (count, i) =>
              count > 0 && (
                <div
                  key={i}
                  style={{ width: `${(count / content.resources.length) * 100}%` }}
                  className={
                    [
                      "bg-slate-700",
                      "bg-sky-400/70",
                      "bg-cyan-300/80",
                      "bg-amber-300",
                      "bg-emerald-400/80",
                      "bg-emerald-300",
                    ][i]
                  }
                />
              ),
          )}
        </div>
        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {states.map((s, i) => (
            <div key={s.id} className="rounded-2xl border border-slate-700/70 bg-slate-900/40 p-3">
              <dt className="flex items-center justify-between font-semibold text-white">
                {s.name} <span className="font-editorial text-xl">{byState[i]}</span>
              </dt>
              <dd className="mt-1 text-xs text-slate-400">{stateCriteria[s.id]}</dd>
            </div>
          ))}
        </dl>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="space-y-3">
          <Eyebrow className="text-emerald-200">Por ruta de aprendizaje</Eyebrow>
          {summary.map((c) => (
            <div key={c.category}>
              <div className="flex justify-between text-sm text-slate-200">
                <span>{categories[c.category].name}</span>
                <span className="text-slate-400">
                  {c.demonstrated}/{c.count} demostrados
                  {c.accuracy !== null ? ` · ${Math.round(c.accuracy * 100)} % aciertos` : ""}
                </span>
              </div>
              <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full rounded-full bg-amber-300"
                  style={{ width: `${((c.average - 1) / 5) * 100}%` }}
                />
              </div>
            </div>
          ))}
          {stats.activities > 3 && sorted.length > 1 && (
            <p className="pt-2 text-sm text-slate-300">
              <strong className="text-emerald-200">Fortaleza:</strong>{" "}
              {categories[sorted[0].category].name}.{" "}
              <strong className="text-amber-200">Oportunidad:</strong>{" "}
              {categories[sorted[sorted.length - 1].category].name}.
            </p>
          )}
        </Panel>
        <Panel className="space-y-3">
          <Eyebrow className="text-sky-200">Repasos programados</Eyebrow>
          <p className="text-sm text-slate-400">
            Repetición espaciada: cada recurso vuelve a los 1, 2, 4, 8 y 16 días según cómo te va.
          </p>
          {due.length ? (
            <div className="flex flex-wrap gap-2">
              {due.map((r) => (
                <button
                  key={r.id}
                  onClick={() => go({ name: "resource", id: r.id, stage: 1 })}
                  className="rounded-full border border-sky-300/40 bg-sky-300/10 px-3 py-1.5 text-sm text-sky-100"
                >
                  {r.name}
                </button>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-300">No tienes repasos pendientes hoy.</p>
          )}
        </Panel>
      </div>
      <Panel className="space-y-3">
        <Eyebrow>Logros</Eyebrow>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {achievements.map((a) => {
            const got = a.test(stats);
            return (
              <div
                key={a.id}
                className={`rounded-2xl border p-4 ${got ? "border-amber-300/50 bg-amber-300/[0.07]" : "border-slate-800 bg-slate-900/30 opacity-60"}`}
              >
                <p className="flex items-center gap-2 font-semibold text-white">
                  {got ? (
                    <Trophy className="size-4 text-amber-300" />
                  ) : (
                    <Target className="size-4 text-slate-500" />
                  )}
                  {a.name}
                </p>
                <p className="mt-1 text-xs text-slate-400">{a.text}</p>
              </div>
            );
          })}
        </div>
      </Panel>
      <Panel className="space-y-3">
        <Eyebrow className="text-sky-200">Actividad reciente</Eyebrow>
        {state.activity.length ? (
          <ul className="divide-y divide-slate-800 text-sm">
            {state.activity.slice(0, 15).map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2 text-slate-300"
              >
                <span>
                  {activityNames[a.kind] ?? a.kind}
                  {a.resource_ids.length
                    ? ` · ${a.resource_ids
                        .map((id) => content.resources.find((r) => r.id === id)?.name ?? id)
                        .slice(0, 3)
                        .join(", ")}`
                    : ""}
                </span>
                <span className="flex items-center gap-2 text-xs text-slate-500">
                  {a.total ? (
                    <span>{`${a.correct}/${a.total} aciertos ·`}</span>
                  ) : a.self_scores ? (
                    <span>{`autoevaluación ${(a.self_scores.reduce((x, y) => x + y, 0) / 4).toFixed(1)} ·`}</span>
                  ) : null}
                  {a.reviewed_at && (
                    <Chip className="border-emerald-300/40 text-emerald-200">Revisado</Chip>
                  )}
                  {new Date(a.created_at).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-slate-400">Aún no hay actividad.</p>
        )}
      </Panel>
    </div>
  );
}

// ——— Mi repertorio ———
export function Repertorio() {
  const { state, resource, refresh, go } = useLab();
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState("");
  const list = state.repertoire.filter(
    (r) =>
      !query ||
      `${r.text} ${resource(r.resource_id ?? "")?.name ?? ""}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Mi repertorio retórico"
        title="Tus mejores frases, listas para usar"
        lead="Guarda aquí lo que creas en la Fábrica y en los ejercicios. Repásalo antes de una presentación."
      />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Buscar en mi repertorio…"
        className="h-11 max-w-md rounded-xl border-slate-700 bg-slate-950 text-slate-100"
      />
      {list.length ? (
        <div className="grid gap-3 md:grid-cols-2">
          {list.map((item) => (
            <Panel key={item.id} className="!p-5 space-y-3">
              <p className="font-editorial text-xl leading-snug text-white">«{item.text}»</p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400">
                  {item.resource_id ? resource(item.resource_id)?.name : "Sin recurso"} ·{" "}
                  {new Date(item.created_at).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "short",
                  })}
                </span>
                <Button
                  variant="ghost"
                  size="sm"
                  disabled={busy === item.id}
                  aria-label="Eliminar frase"
                  className="rounded-full text-slate-400 hover:bg-slate-800 hover:text-rose-200"
                  onClick={async () => {
                    setBusy(item.id);
                    try {
                      await labAction({ action: "repertoire-delete", id: item.id });
                      await refresh();
                    } finally {
                      setBusy("");
                    }
                  }}
                >
                  <Trash2 />
                </Button>
              </div>
            </Panel>
          ))}
        </div>
      ) : (
        <Panel className="space-y-3">
          <p className="text-slate-300">
            {state.repertoire.length ? "Ninguna frase coincide." : "Todavía no guardas frases."}
          </p>
          <Button className={primary} onClick={() => go({ name: "fabrica" })}>
            Ir a la Fábrica de frases
          </Button>
        </Panel>
      )}
    </div>
  );
}

// ——— Perfil ———
export function Perfil() {
  const { state, profile, refresh, go } = useLab();
  const [chosen, setChosen] = useState<ProfileId>(profile);
  const [goal, setGoal] = useState(state.profile?.goal ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Perfil de entrenamiento"
        title="¿Para qué quieres comunicar mejor?"
        lead="Tu perfil cambia los ejemplos, temas y escenarios que verás primero. Siempre tendrás acceso a toda la biblioteca."
      />
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {profileIds.map((id) => (
          <button
            key={id}
            aria-pressed={chosen === id}
            onClick={() => setChosen(id)}
            className={`rounded-2xl border p-4 text-left ${chosen === id ? "border-amber-300 bg-amber-300/10" : "border-slate-700 bg-slate-900/60 hover:border-slate-500"}`}
          >
            <span className="font-semibold text-white">{profiles[id]}</span>
          </button>
        ))}
      </div>
      <label className="block max-w-xl space-y-2 text-sm text-slate-300">
        <span>Mi meta (opcional)</span>
        <Input
          value={goal}
          maxLength={300}
          onChange={(e) => setGoal(e.target.value)}
          placeholder="Ej.: presentar resultados a dirección con seguridad"
          className="h-11 rounded-xl border-slate-700 bg-slate-950 text-slate-100"
        />
      </label>
      <Button
        className={primary}
        disabled={saving}
        onClick={async () => {
          setSaving(true);
          setError("");
          try {
            await labAction({ action: "profile", profile: chosen, goal: goal.trim() || null });
            await refresh();
            go({ name: "home" });
          } catch (e) {
            setError(e instanceof Error ? e.message : "No se pudo guardar.");
          } finally {
            setSaving(false);
          }
        }}
      >
        <Check /> Guardar perfil
      </Button>
      {error && <p className="text-sm text-amber-200">{error}</p>}
    </div>
  );
}

// ——— Diagnóstico y desafío final ———
type Report = {
  date: string;
  identify: { ok: number; total: number };
  oral: number[];
  written?: number;
  resourcesUsed?: number;
};

function useQuizSet(size: number, seed: string) {
  const { content } = useLab();
  return useMemo(() => {
    const random = (() => {
      let x = [...seed].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
      return () => (x = (x * 1664525 + 1013904223) >>> 0) / 4294967296;
    })();
    return shuffle(
      content.resources.filter((r) => r.identify.length),
      random,
    )
      .slice(0, size)
      .map((r) => ({ resource: r.id, item: r.identify[0] }));
  }, [content, size, seed]);
}

export function Diagnostico() {
  const { refresh, go, content } = useLab();
  const quiz = useQuizSet(6, "diagnostico");
  const [at, setAt] = useState(0);
  const [ok, setOk] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [phase, setPhase] = useState<"quiz" | "oral" | "done">("quiz");
  const [error, setError] = useState("");
  const topic = useMemo(() => pick(content.topics, Math.random).topic, [content]);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Diagnóstico inicial"
        title="Tu punto de partida"
        lead="Seis preguntas de identificación y un minuto de improvisación. No es examen: es la foto de hoy para medir tu avance."
      />
      {phase === "quiz" && quiz[at] && (
        <Panel className="space-y-4" key={at}>
          <p className="text-sm text-slate-400">
            Pregunta {at + 1} de {quiz.length}
          </p>
          <QuizItem
            item={quiz[at].item}
            onAnswered={(correct) => {
              setAnswered(true);
              if (correct) setOk((v) => v + 1);
            }}
          />
          {answered && (
            <Button
              variant="outline"
              className={secondary}
              onClick={() => {
                setAnswered(false);
                if (at + 1 < quiz.length) setAt(at + 1);
                else setPhase("oral");
              }}
            >
              Siguiente <ArrowRight />
            </Button>
          )}
        </Panel>
      )}
      {phase === "oral" && (
        <Panel>
          <OralRunner
            kind="diagnostico"
            resources={[]}
            prompt={`Habla un minuto sobre «${topic}». Intenta usar cualquier recurso que conozcas para captar la atención y cerrar con fuerza.`}
            prepSeconds={20}
            speakSeconds={60}
            payload={{ identify: { ok, total: quiz.length } }}
            onDone={async () => {
              const last = await (await import("@/lib/rhetoric-client")).loadLabState();
              const scores = last.activity.find((a) => a.kind === "diagnostico")?.self_scores ?? [];
              const report: Report = {
                date: todayKey(),
                identify: { ok, total: quiz.length },
                oral: scores,
              };
              try {
                await labAction({ action: "profile", diagnostic: report });
                await refresh();
                setPhase("done");
              } catch (e) {
                setError(e instanceof Error ? e.message : "No se pudo guardar.");
              }
            }}
          />
          {error && <p className="mt-3 text-sm text-amber-200">{error}</p>}
        </Panel>
      )}
      {phase === "done" && (
        <Panel className="space-y-4">
          <p className="flex items-center gap-2 font-editorial text-2xl text-white">
            <CheckCircle2 className="text-emerald-300" /> Diagnóstico guardado
          </p>
          <p className="text-slate-300">
            Identificaste {ok} de {quiz.length}. Cuando termines tu entrenamiento, haz «El desafío
            del gran comunicador» para comparar.
          </p>
          <Button className={primary} onClick={() => go({ name: "home" })}>
            Empezar a entrenar <ArrowRight />
          </Button>
        </Panel>
      )}
    </div>
  );
}

const finalSteps = [
  "Identificación",
  "Transformación",
  "Frase memorable",
  "Argumento",
  "Pregunta sorpresa",
  "Discurso final",
] as const;

export function Final() {
  const { content, state, refresh, go } = useLab();
  const quiz = useQuizSet(6, `final-${todayKey()}`);
  const [step, setStep] = useState(0);
  const [at, setAt] = useState(0);
  const [ok, setOk] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [written, setWritten] = useState(0);
  const [used, setUsed] = useState<string[]>([]);
  const [report, setReport] = useState<Report | null>(null);
  const [error, setError] = useState("");
  const transform = useMemo(
    () =>
      shuffle(
        content.resources.filter((r) => r.practice.some((p) => p.type === "transform")),
        Math.random,
      )[0],
    [content],
  );
  const factory = useMemo(() => pick(content.factory, Math.random), [content]);
  const argument = useMemo(() => pick(content.arguments, Math.random), [content]);
  const question = useMemo(() => pick(content.pressure, Math.random), [content]);
  const topic = useMemo(() => pick(content.topics, Math.random).topic, [content]);
  const diagnostic = state.profile?.diagnostic as Report | null;
  const advance = () => setStep((s) => s + 1);
  async function finish() {
    const fresh = await (await import("@/lib/rhetoric-client")).loadLabState();
    const finals = fresh.activity.filter((a) => a.kind === "final" && a.self_scores);
    const oral = finals[0]?.self_scores ?? [];
    const result: Report = {
      date: todayKey(),
      identify: { ok, total: quiz.length },
      oral,
      written,
      resourcesUsed: used.length,
    };
    try {
      await labAction({ action: "profile", final: result });
      await refresh();
      setReport(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : "No se pudo guardar.");
    }
  }
  const avg = (list?: number[]) =>
    list?.length ? list.reduce((a, b) => a + b, 0) / list.length : null;
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Evaluación integral"
        title="El desafío del gran comunicador"
        lead="Seis pruebas que integran todo: identificar, transformar, crear, argumentar, responder bajo presión y un discurso de 3 minutos con al menos 5 recursos."
      />
      {!report && (
        <ol className="grid grid-cols-3 gap-2 text-xs sm:grid-cols-6">
          {finalSteps.map((name, i) => (
            <li
              key={name}
              className={`rounded-xl px-2 py-2 text-center ${i < step ? "bg-emerald-300/15 text-emerald-100" : i === step ? "bg-amber-300 text-slate-950" : "bg-slate-800 text-slate-400"}`}
            >
              {name}
            </li>
          ))}
        </ol>
      )}
      {!report && step === 0 && quiz[at] && (
        <Panel className="space-y-4" key={at}>
          <p className="text-sm text-slate-400">
            Pregunta {at + 1} de {quiz.length}
          </p>
          <QuizItem
            item={quiz[at].item}
            onAnswered={(c) => {
              setAnswered(true);
              if (c) setOk((v) => v + 1);
            }}
          />
          {answered && (
            <Button
              variant="outline"
              className={secondary}
              onClick={() => {
                setAnswered(false);
                if (at + 1 < quiz.length) setAt(at + 1);
                else advance();
              }}
            >
              Siguiente <ArrowRight />
            </Button>
          )}
        </Panel>
      )}
      {!report && step === 1 && transform && (
        <Panel className="space-y-4">
          <WriteItem
            item={transform.practice.find((p) => p.type === "transform")!}
            resource={transform.id}
            onDone={() => setWritten((w) => w + 1)}
          />
          <Button variant="outline" className={secondary} onClick={advance}>
            Siguiente prueba <ArrowRight />
          </Button>
        </Panel>
      )}
      {!report && step === 2 && factory && (
        <Panel className="space-y-4">
          <WriteItem
            kind="fabrica"
            resource={factory.resources[0]}
            item={{
              type: "construct",
              instruction: `Convierte esta idea en una frase memorable usando ${factory.resources.map((id) => content.resources.find((r) => r.id === id)?.name.toLowerCase()).join(" o ")}: «${factory.idea}»`,
              original: null,
              hints: [
                "Elige un solo recurso y cuídalo.",
                "Léela en voz alta: si suena natural, funciona.",
              ],
              solutions: factory.samples.map((s) => s.text),
            }}
            onDone={() => setWritten((w) => w + 1)}
          />
          <Button variant="outline" className={secondary} onClick={advance}>
            Siguiente prueba <ArrowRight />
          </Button>
        </Panel>
      )}
      {!report && step === 3 && argument && (
        <Panel className="space-y-4">
          <OralRunner
            kind="batalla"
            resources={[]}
            prompt={`Toma una postura y defiéndela: «${argument.claim}». Incluye una razón, una evidencia verificable, la objeción más fuerte y tu respuesta.`}
            prepSeconds={60}
            speakSeconds={90}
            payload={{ final: true, scenario: argument.id }}
          />
          <Button variant="outline" className={secondary} onClick={advance}>
            Siguiente prueba <ArrowRight />
          </Button>
        </Panel>
      )}
      {!report && step === 4 && question && (
        <Panel className="space-y-4">
          <OralRunner
            kind="presion"
            resources={[]}
            prompt={question.question}
            prepSeconds={10}
            speakSeconds={60}
            payload={{ final: true, question: question.id }}
          />
          <Button variant="outline" className={secondary} onClick={advance}>
            Última prueba <ArrowRight />
          </Button>
        </Panel>
      )}
      {!report && step === 5 && (
        <Panel className="space-y-5">
          <p className="text-slate-300">
            Elige al menos 5 recursos que vas a usar en tu discurso de 3 minutos sobre «{topic}».
          </p>
          <div className="flex flex-wrap gap-2">
            {content.resources.map((r) => {
              const on = used.includes(r.id);
              return (
                <button
                  key={r.id}
                  aria-pressed={on}
                  onClick={() =>
                    setUsed((l) =>
                      on ? l.filter((x) => x !== r.id) : l.length < 8 ? [...l, r.id] : l,
                    )
                  }
                  className={`rounded-full border px-3 py-1.5 text-sm ${on ? "border-amber-300 bg-amber-300/15 text-amber-50" : "border-slate-700 bg-slate-900 text-slate-300"}`}
                >
                  {r.name}
                </button>
              );
            })}
          </div>
          {used.length >= 5 && (
            <OralRunner
              kind="final"
              resources={used}
              prompt={`Discurso de 3 minutos sobre «${topic}». Usa con naturalidad: ${used.map((id) => content.resources.find((r) => r.id === id)?.name).join(", ")}.`}
              prepSeconds={60}
              speakSeconds={180}
              payload={{ topic, identify: { ok, total: quiz.length }, written }}
              onDone={() => void finish()}
            />
          )}
          {error && <p className="text-sm text-amber-200">{error}</p>}
        </Panel>
      )}
      {report && (
        <Panel className="space-y-5">
          <p className="flex items-center gap-2 font-editorial text-3xl text-white">
            <Trophy className="text-amber-300" /> Tu reporte final
          </p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[24rem] text-left text-sm">
              <thead className="text-slate-400">
                <tr>
                  <th className="py-2">Indicador</th>
                  <th>Diagnóstico</th>
                  <th>Desafío final</th>
                </tr>
              </thead>
              <tbody className="text-slate-200">
                <tr className="border-t border-slate-800">
                  <td className="py-2">Identificación</td>
                  <td>
                    {diagnostic ? `${diagnostic.identify.ok}/${diagnostic.identify.total}` : "—"}
                  </td>
                  <td>
                    {report.identify.ok}/{report.identify.total}
                  </td>
                </tr>
                {["Aplicación", "Naturalidad", "Claridad", "Fluidez"].map((name, i) => (
                  <tr key={name} className="border-t border-slate-800">
                    <td className="py-2">{name} (autoevaluación)</td>
                    <td>{diagnostic?.oral?.[i] ?? "—"}</td>
                    <td>{report.oral[i] ?? "—"}</td>
                  </tr>
                ))}
                <tr className="border-t border-slate-800">
                  <td className="py-2">Recursos usados en el discurso</td>
                  <td>—</td>
                  <td>{report.resourcesUsed}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-slate-400">
            Promedio oral: {avg(diagnostic?.oral)?.toFixed(1) ?? "—"} →{" "}
            {avg(report.oral)?.toFixed(1) ?? "—"}. Para una evaluación externa, marca «Pedir a mi
            instructor que revise» en tu discurso: tu instructor lo calificará con la rúbrica de 12
            criterios.
          </p>
          <Button className={primary} onClick={() => go({ name: "evaluaciones" })}>
            Ver mis evaluaciones
          </Button>
        </Panel>
      )}
    </div>
  );
}

export function Evaluaciones() {
  const { state, go, content } = useLab();
  const reviewed = state.activity.filter((a) => a.reviewed_at && a.teacher_scores);
  const pending = state.activity.filter(
    (a) => (a.payload as { forReview?: boolean }).forReview && !a.reviewed_at,
  );
  const diagnostic = state.profile?.diagnostic as Report | null;
  const final = state.profile?.final_report as Report | null;
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Evaluaciones"
        title="Diagnóstico, desafío final y revisiones"
        lead="Lo cerrado se califica automáticamente; lo abierto, con tu autoevaluación o la rúbrica de tu instructor. Nunca simulamos calificaciones automáticas de discursos."
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Panel className="space-y-3">
          <Eyebrow className="text-sky-200">Diagnóstico inicial</Eyebrow>
          {diagnostic ? (
            <p className="text-slate-200">
              Realizado el {diagnostic.date}. Identificación {diagnostic.identify.ok}/
              {diagnostic.identify.total}.
            </p>
          ) : (
            <p className="text-slate-400">Aún no lo haces.</p>
          )}
          <Button
            variant="outline"
            className={secondary}
            onClick={() => go({ name: "diagnostico" })}
          >
            {diagnostic ? "Repetir diagnóstico" : "Hacer diagnóstico"}
          </Button>
        </Panel>
        <Panel className="space-y-3">
          <Eyebrow>El desafío del gran comunicador</Eyebrow>
          {final ? (
            <p className="text-slate-200">
              Realizado el {final.date}. Identificación {final.identify.ok}/{final.identify.total} ·{" "}
              {final.resourcesUsed} recursos en el discurso.
            </p>
          ) : (
            <p className="text-slate-400">
              Recomendado cuando tengas al menos 15 recursos practicados.
            </p>
          )}
          <Button className={primary} onClick={() => go({ name: "final" })}>
            {final ? "Hacerlo de nuevo" : "Comenzar el desafío"} <ArrowRight />
          </Button>
        </Panel>
      </div>
      <Panel className="space-y-4">
        <Eyebrow className="text-emerald-200">Revisiones de tu instructor</Eyebrow>
        {pending.length > 0 && (
          <p className="flex items-center gap-2 text-sm text-amber-200">
            <Flame className="size-4" /> {pending.length}{" "}
            {pending.length === 1 ? "ejercicio espera" : "ejercicios esperan"} revisión.
          </p>
        )}
        {reviewed.length ? (
          reviewed.map((a) => (
            <details key={a.id} className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4">
              <summary className="cursor-pointer font-semibold text-white">
                {activityNames[a.kind]} ·{" "}
                {new Date(a.reviewed_at!).toLocaleDateString("es-MX", {
                  day: "numeric",
                  month: "long",
                })}
              </summary>
              {a.teacher_feedback && (
                <p className="mt-3 whitespace-pre-line text-slate-200">{a.teacher_feedback}</p>
              )}
              <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
                {rubric.map((c, i) =>
                  a.teacher_scores![i] ? (
                    <div key={c.id} className="rounded-xl bg-slate-950/60 px-3 py-2">
                      <dt className="flex justify-between text-slate-300">
                        {c.name}
                        <span className="font-semibold text-amber-200">
                          {a.teacher_scores![i]}/4
                        </span>
                      </dt>
                      <dd className="text-xs text-slate-500">
                        {c.levels[a.teacher_scores![i] - 1]}
                      </dd>
                    </div>
                  ) : null,
                )}
              </dl>
            </details>
          ))
        ) : (
          <p className="text-sm text-slate-400">
            Aún no tienes ejercicios revisados. En cualquier reto oral puedes marcar «Pedir a mi
            instructor que revise».
          </p>
        )}
      </Panel>
      <section className="space-y-3">
        <Eyebrow className="text-sky-200">Recursos sugeridos para reforzar</Eyebrow>
        <div className="grid gap-3 md:grid-cols-3">
          {content.resources
            .filter((r) => {
              const s = resourceState(state.progress.find((p) => p.resource_id === r.id));
              return s.accuracy !== null && s.accuracy < 0.7;
            })
            .slice(0, 3)
            .map((r) => (
              <ResourceCard key={r.id} id={r.id} />
            ))}
        </div>
      </section>
    </div>
  );
}
