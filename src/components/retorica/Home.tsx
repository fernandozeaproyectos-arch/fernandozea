import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Brain,
  ClipboardCheck,
  Dices,
  Factory,
  Flame,
  Layers,
  Library as LibraryIcon,
  Mic,
  Scale,
  Search,
  Sparkles,
  Target,
  TrendingUp,
  Bookmark,
  Columns2,
  PenLine,
  Shuffle,
  FileText,
  Compass,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  categories,
  categoryIds,
  contexts,
  kinds,
  levels,
  priorityResources,
  profiles,
  resourceState,
  type CategoryId,
  type KindId,
  type LevelId,
} from "@/lib/rhetoric";
import { useLab, type LabView } from "./lab-context";
import { StateBadge } from "./ResourceSheet";
import { Chip, Eyebrow, Panel, ViewHeader, categoryTone, primary, secondary } from "./ui";

const tools: { view: LabView["name"]; title: string; text: string; icon: typeof Mic }[] = [
  {
    view: "ruleta",
    title: "Ruleta de improvisación",
    text: "Tema, recurso, audiencia y tiempo al azar.",
    icon: Dices,
  },
  {
    view: "fabrica",
    title: "Fábrica de frases memorables",
    text: "Convierte ideas comunes en frases que se recuerdan.",
    icon: Factory,
  },
  {
    view: "batalla",
    title: "Batalla de argumentos",
    text: "Defiende una postura y luego la contraria.",
    icon: Scale,
  },
  {
    view: "presion",
    title: "Respuestas bajo presión",
    text: "Preguntas inesperadas con tiempo limitado.",
    icon: Flame,
  },
  {
    view: "combinaciones",
    title: "Combinaciones retóricas",
    text: "Varios recursos en una sola intervención.",
    icon: Layers,
  },
  {
    view: "detectives",
    title: "Detectives de la retórica",
    text: "Descubre qué recursos se usaron.",
    icon: Search,
  },
  {
    view: "transforma",
    title: "Transforma el mensaje",
    text: "Una frase simple, cinco recursos distintos.",
    icon: PenLine,
  },
  {
    view: "ideas",
    title: "Una idea, diez maneras",
    text: "Flexibilidad verbal en 3, 5 y 10 versiones.",
    icon: Shuffle,
  },
  {
    view: "discursos",
    title: "Completa el discurso",
    text: "Aperturas, transiciones y cierres que faltan.",
    icon: FileText,
  },
  {
    view: "antes-despues",
    title: "Antes y después",
    text: "Compara tu intervención sin y con recursos.",
    icon: Columns2,
  },
  {
    view: "fundamentos",
    title: "Fundamentos de la retórica",
    text: "Ethos, pathos, logos, kairos y topos.",
    icon: Compass,
  },
];

export function Home() {
  const { content, state, go, profile, progress } = useLab();
  const recommended = useMemo(
    () => priorityResources(content.resources, state.progress).slice(0, 3),
    [content, state.progress],
  );
  const last = state.activity.find((a) => a.resource_ids.length);
  const continueId = last?.resource_ids[0] ?? recommended[0]?.id;
  const counts = content.resources.reduce(
    (sum, r) => {
      const s = resourceState(progress(r.id)).state;
      if (s >= 2) sum.explored++;
      if (s >= 5) sum.demonstrated++;
      if (s === 6) sum.mastered++;
      return sum;
    },
    { explored: 0, demonstrated: 0, mastered: 0 },
  );
  const due = state.progress.filter((row) => resourceState(row).due).length;
  const pending = state.assignments.filter((a) => !a.done);
  return (
    <div className="space-y-8">
      <header className="campus-rise relative overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 px-6 py-8 shadow-2xl sm:px-10 sm:py-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_0%,rgb(252_211_77/0.14),transparent_55%)]"
        />
        <Eyebrow className="relative text-amber-200">Laboratorio de Retórica e Impacto</Eyebrow>
        <h2 className="relative mt-2 max-w-3xl font-editorial text-[2.2rem] font-semibold leading-tight text-white sm:text-5xl">
          Transforma tus ideas en mensajes que conectan, convencen e inspiran.
        </h2>
        <p className="relative mt-3 max-w-2xl text-base text-slate-300 sm:text-lg">
          Poca teoría, mucha práctica: {content.resources.length} recursos para entrenar hasta que
          salgan solos.
        </p>
        <div className="relative mt-6 flex flex-wrap gap-3">
          {continueId && (
            <Button className={primary} onClick={() => go({ name: "resource", id: continueId })}>
              {last ? "Continuar mi entrenamiento" : "Empezar mi entrenamiento"} <ArrowRight />
            </Button>
          )}
          <Button variant="outline" className={secondary} onClick={() => go({ name: "hoy" })}>
            <Target /> Tu reto de hoy
          </Button>
        </div>
        <dl className="relative mt-6 grid max-w-xl grid-cols-3 gap-3 text-sm">
          {[
            ["Explorados", counts.explored],
            ["Aplicación demostrada", counts.demonstrated],
            ["Dominados", counts.mastered],
          ].map(([label, value]) => (
            <div
              key={label as string}
              className="rounded-2xl border border-slate-700/70 bg-slate-900/60 px-3 py-2"
            >
              <dt className="text-slate-400">{label}</dt>
              <dd className="font-editorial text-2xl font-semibold text-white">
                {value}
                <span className="text-sm font-normal text-slate-500">
                  {" "}
                  / {content.resources.length}
                </span>
              </dd>
            </div>
          ))}
        </dl>
        <button
          type="button"
          onClick={() => go({ name: "perfil" })}
          className="relative mt-4 text-sm text-slate-400 underline-offset-4 hover:text-white hover:underline"
        >
          Perfil de entrenamiento: <span className="text-slate-200">{profiles[profile]}</span> ·
          cambiar
        </button>
      </header>

      {!state.profile?.diagnostic && (
        <Panel className="flex flex-col gap-4 border-sky-300/30 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <Eyebrow className="text-sky-200">Antes de empezar</Eyebrow>
            <p className="mt-1 text-slate-200">
              Haz tu diagnóstico inicial (10 minutos). Al final del entrenamiento lo compararás con
              «El desafío del gran comunicador».
            </p>
          </div>
          <Button className={primary} onClick={() => go({ name: "diagnostico" })}>
            Hacer mi diagnóstico <ArrowRight />
          </Button>
        </Panel>
      )}

      {(pending.length > 0 || due > 0) && (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.slice(0, 2).map((assignment) => (
            <Panel key={assignment.id} className="border-amber-300/30">
              <Eyebrow>
                {assignment.personal
                  ? "Asignado por tu instructor"
                  : assignment.kind === "reto-semanal"
                    ? "Desafío de la semana"
                    : "Reto del día"}
              </Eyebrow>
              <p className="mt-2 font-editorial text-xl text-white">{assignment.title}</p>
              {assignment.instructions && (
                <p className="mt-1 text-sm text-slate-300">{assignment.instructions}</p>
              )}
              <Button
                variant="outline"
                className={`mt-4 ${secondary}`}
                onClick={() => go({ name: "hoy" })}
              >
                Hacerlo ahora <ArrowRight />
              </Button>
            </Panel>
          ))}
          {due > 0 && (
            <Panel className="border-sky-300/30">
              <Eyebrow className="text-sky-200">Repaso espaciado</Eyebrow>
              <p className="mt-2 text-slate-200">
                {due} {due === 1 ? "recurso toca" : "recursos tocan"} repaso hoy para que no se te
                olviden.
              </p>
              <Button
                variant="outline"
                className={`mt-4 ${secondary}`}
                onClick={() => go({ name: "hoy" })}
              >
                Repasar ahora <ArrowRight />
              </Button>
            </Panel>
          )}
        </div>
      )}

      <section className="space-y-3">
        <div className="flex items-end justify-between gap-3">
          <div>
            <Eyebrow className="text-sky-200">Recomendados para ti</Eyebrow>
            <p className="text-sm text-slate-400">
              Según tu avance, tus repasos pendientes y lo que llevas tiempo sin practicar.
            </p>
          </div>
        </div>
        <div className="grid gap-3 md:grid-cols-3">
          {recommended.map((r) => (
            <ResourceCard key={r.id} id={r.id} />
          ))}
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            view: "library" as const,
            title: "Biblioteca de recursos",
            text: `${content.resources.length} fichas en 6 rutas de aprendizaje.`,
            icon: LibraryIcon,
          },
          {
            view: "repertorio" as const,
            title: "Mi repertorio retórico",
            text: `${state.repertoire.length} frases guardadas.`,
            icon: Bookmark,
          },
          {
            view: "progreso" as const,
            title: "Mi progreso",
            text: "Estados, tiempo, fortalezas y repasos.",
            icon: TrendingUp,
          },
          {
            view: "evaluaciones" as const,
            title: "Evaluaciones",
            text: "Diagnóstico, desafío final y revisiones.",
            icon: ClipboardCheck,
          },
        ].map((item) => (
          <ToolCard key={item.view} {...item} onClick={() => go({ name: item.view })} highlight />
        ))}
      </section>

      <section className="space-y-3">
        <Eyebrow className="text-sky-200">Dinámicas de entrenamiento</Eyebrow>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <ToolCard
              key={tool.view}
              {...tool}
              onClick={() => go({ name: tool.view } as LabView)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function ToolCard({
  title,
  text,
  icon: Icon,
  onClick,
  highlight = false,
}: {
  title: string;
  text: string;
  icon: typeof Mic;
  onClick: () => void;
  highlight?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex items-start gap-4 rounded-3xl border p-5 text-left transition hover:-translate-y-0.5 hover:border-slate-500 focus-visible:outline-2 focus-visible:outline-amber-300 ${highlight ? "border-slate-600 bg-slate-900" : "border-slate-700/70 bg-slate-950/70"}`}
    >
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-slate-800 text-amber-200 transition group-hover:bg-amber-300 group-hover:text-slate-950">
        <Icon className="size-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block font-semibold text-white">{title}</span>
        <span className="mt-0.5 block text-sm text-slate-400">{text}</span>
      </span>
    </button>
  );
}

export function ResourceCard({ id }: { id: string }) {
  const { resource: find, go } = useLab();
  const r = find(id);
  if (!r) return null;
  const t = categoryTone(r.category);
  return (
    <button
      type="button"
      onClick={() => go({ name: "resource", id })}
      className="group flex h-full flex-col gap-3 rounded-3xl border border-slate-700/70 bg-slate-950/70 p-5 text-left transition hover:-translate-y-0.5 hover:border-slate-500 focus-visible:outline-2 focus-visible:outline-amber-300"
    >
      <span className="flex items-center justify-between gap-2">
        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${t.text}`}>
          <span className={`size-1.5 rounded-full ${t.dot}`} aria-hidden="true" />
          {categories[r.category].short}
        </span>
        <StateBadge id={id} />
      </span>
      <span className="font-editorial text-xl font-semibold leading-tight text-white">
        {r.name}
      </span>
      <span className="line-clamp-2 text-sm text-slate-400">{r.simple}</span>
      <span className="mt-auto text-xs text-slate-500">
        {kinds[r.kind]} · {levels[r.level]}
      </span>
    </button>
  );
}

export function Library({ category }: { category?: string }) {
  const { content, progress } = useLab();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState<CategoryId | "todas">(
    (category as CategoryId) ?? "atencion",
  );
  const [limit, setLimit] = useState(12);
  const [kind, setKind] = useState<KindId | "">("");
  const [level, setLevel] = useState<Exclude<LevelId, "dominio"> | "">("");
  const [context, setContext] = useState("");
  const [status, setStatus] = useState("");
  const normalize = (text: string) =>
    text
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  const filtered = content.resources.filter((r) => {
    if (active !== "todas" && r.category !== active && !r.alsoIn.includes(active)) return false;
    if (kind && r.kind !== kind) return false;
    if (level && r.level !== level) return false;
    if (context && !r.examples.some((e) => e.context === context)) return false;
    if (status && String(resourceState(progress(r.id)).state) !== status) return false;
    if (query && !normalize(`${r.name} ${r.simple} ${r.purpose}`).includes(normalize(query)))
      return false;
    return true;
  });
  const select = "h-11 rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100";
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Biblioteca de recursos retóricos"
        title="Seis rutas, un mismo objetivo: comunicar mejor"
        lead="La clasificación es pedagógica y funcional: un recurso puede servir en más de una ruta. Cada ficha distingue si es una figura retórica, un modo de argumentación, una técnica narrativa o una estrategia discursiva."
      />
      <div
        className="flex gap-2 overflow-x-auto pb-1"
        role="tablist"
        aria-label="Rutas de aprendizaje"
      >
        {(["todas", ...categoryIds] as const).map((id) => {
          const selected = active === id;
          const count =
            id === "todas"
              ? content.resources.length
              : content.resources.filter((r) => r.category === id).length;
          return (
            <button
              key={id}
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setActive(id);
                setLimit(12);
              }}
              className={`shrink-0 rounded-full border px-4 py-2 text-sm transition ${selected ? "border-amber-300 bg-amber-300 text-slate-950" : "border-slate-700 bg-slate-900 text-slate-200 hover:border-slate-500"}`}
            >
              {id === "todas" ? "Todas" : categories[id].name}{" "}
              <span className="opacity-70">· {count}</span>
            </button>
          );
        })}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
        <label className="relative sm:col-span-2 lg:col-span-1">
          <span className="sr-only">Buscar recurso</span>
          <Search
            className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Buscar…"
            className="h-11 rounded-xl border-slate-700 bg-slate-950 pl-9 text-slate-100"
          />
        </label>
        <select
          aria-label="Tipo"
          className={select}
          value={kind}
          onChange={(e) => setKind(e.target.value as KindId | "")}
        >
          <option value="">Todos los tipos</option>
          {Object.entries(kinds).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Nivel"
          className={select}
          value={level}
          onChange={(e) => setLevel(e.target.value as typeof level)}
        >
          <option value="">Todos los niveles</option>
          <option value="principiante">Principiante</option>
          <option value="intermedio">Intermedio</option>
          <option value="avanzado">Avanzado</option>
        </select>
        <select
          aria-label="Contexto"
          className={select}
          value={context}
          onChange={(e) => setContext(e.target.value)}
        >
          <option value="">Todos los contextos</option>
          {Object.entries(contexts).map(([id, name]) => (
            <option key={id} value={id}>
              {name}
            </option>
          ))}
        </select>
        <select
          aria-label="Estado"
          className={select}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">Todos los estados</option>
          {[
            "Por descubrir",
            "Conocido",
            "Identificado",
            "Practicado",
            "Aplicación demostrada",
            "Dominado",
          ].map((name, i) => (
            <option key={name} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {active !== "todas" && (
        <p className="flex items-center gap-2 text-sm text-slate-400">
          <BookOpen className="size-4" aria-hidden="true" /> Ruta sugerida: empieza por los recursos
          de nivel principiante y avanza en orden.
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {[...filtered]
          .sort((a, b) =>
            active === "todas"
              ? a.number - b.number
              : ["principiante", "intermedio", "avanzado"].indexOf(a.level) -
                  ["principiante", "intermedio", "avanzado"].indexOf(b.level) ||
                a.number - b.number,
          )
          .slice(0, limit)
          .map((r) => (
            <ResourceCard key={r.id} id={r.id} />
          ))}
      </div>
      {filtered.length > limit && (
        <Button variant="outline" className={secondary} onClick={() => setLimit((n) => n + 12)}>
          Mostrar más ({filtered.length - limit} restantes)
        </Button>
      )}
      {!filtered.length && (
        <Panel>
          <p className="flex items-center gap-2 text-slate-300">
            <Brain className="size-5" /> Ningún recurso coincide con esos filtros.
          </p>
        </Panel>
      )}
      <p className="flex items-center gap-2 text-xs text-slate-500">
        <Sparkles className="size-3.5" /> Ningún estado se gana solo con leer: los niveles altos
        piden práctica oral demostrada.
      </p>
    </div>
  );
}
