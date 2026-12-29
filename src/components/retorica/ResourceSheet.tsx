import { useMemo, useState } from "react";
import { ArrowRight, Check, CheckCircle2, ChevronDown, Lock, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  categories,
  contexts,
  kinds,
  levels,
  missingForNext,
  profileContexts,
  resourceState,
  states,
  type Resource,
} from "@/lib/rhetoric";
import { useLab } from "./lab-context";
import {
  Chip,
  Eyebrow,
  OralRunner,
  Panel,
  QuizItem,
  ViewHeader,
  WriteItem,
  categoryTone,
  primary,
  secondary,
  useElapsed,
} from "./ui";

const stageNames = [
  "Conoce",
  "Identifica",
  "Transforma",
  "Construye",
  "Improvisa",
  "Domina",
] as const;
const stageLeads = [
  "Qué es y para qué sirve.",
  "Reconócelo en frases, conversaciones y discursos.",
  "Convierte un mensaje ordinario en uno que lo use.",
  "Crea frases y mensajes originales.",
  "Úsalo en voz alta, con tiempo limitado.",
  "Combínalo con otras técnicas en situaciones reales.",
];

export function StateBadge({ id }: { id: string }) {
  const { progress } = useLab();
  const s = resourceState(progress(id));
  const style = [
    "",
    "border-slate-600 text-slate-300",
    "border-sky-300/40 text-sky-200",
    "border-cyan-300/40 text-cyan-200",
    "border-amber-300/40 text-amber-200",
    "border-emerald-300/50 text-emerald-200",
    "border-emerald-300 bg-emerald-300/15 text-emerald-100",
  ][s.state];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${style}`}
    >
      {s.state === 6 && <Sparkles className="size-3" aria-hidden="true" />}
      {states[s.state - 1].short}
      {s.validatedBy === "instructor" && " · validado"}
    </span>
  );
}

function Know({ resource, onKnown }: { resource: Resource; onKnown: () => void }) {
  const { record, profile, progress, go, resource: find } = useLab();
  const elapsed = useElapsed();
  const [technical, setTechnical] = useState(false);
  const [done, setDone] = useState(!!progress(resource.id)?.explored_at);
  const preferred = profileContexts[profile];
  const examples = useMemo(
    () =>
      [...resource.examples].sort(
        (a, b) => (preferred.includes(a.context) ? 0 : 1) - (preferred.includes(b.context) ? 0 : 1),
      ),
    [resource, preferred],
  );
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="font-editorial text-2xl leading-snug text-white sm:text-[1.7rem]">
          {resource.simple}
        </p>
        <button
          type="button"
          onClick={() => setTechnical((v) => !v)}
          className="inline-flex items-center gap-1 text-sm font-medium text-sky-200 hover:text-sky-100"
          aria-expanded={technical}
        >
          Definición técnica{" "}
          <ChevronDown className={`size-4 transition ${technical ? "rotate-180" : ""}`} />
        </button>
        {technical && <p className="max-w-[70ch] text-slate-300">{resource.technical}</p>}
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-700/70 bg-slate-900/50 p-4">
          <Eyebrow className="text-sky-200">Para qué sirve</Eyebrow>
          <p className="mt-2 text-slate-200">{resource.purpose}</p>
        </div>
        <div className="rounded-2xl border border-slate-700/70 bg-slate-900/50 p-4">
          <Eyebrow className="text-sky-200">Cuándo usarlo</Eyebrow>
          <p className="mt-2 text-slate-200">{resource.when}</p>
        </div>
      </div>
      <div className="rounded-2xl border border-amber-300/25 bg-amber-200/[0.04] p-5">
        <Eyebrow>Del mensaje ordinario al mensaje con impacto</Eyebrow>
        <p className="mt-3 text-slate-400 line-through decoration-slate-600">
          {resource.ordinary.before}
        </p>
        <p className="mt-2 font-editorial text-xl text-white">{resource.ordinary.after}</p>
      </div>
      <div className="grid gap-4 md:grid-cols-[1.2fr_1fr]">
        <div>
          <Eyebrow className="text-sky-200">Cómo construirlo</Eyebrow>
          <ol className="mt-3 space-y-2">
            {resource.how.map((step, index) => (
              <li key={index} className="flex gap-3 text-slate-200">
                <span className="grid size-6 shrink-0 place-items-center rounded-full bg-slate-800 text-xs font-semibold text-amber-200">
                  {index + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </div>
        {resource.formula && (
          <div className="self-start rounded-2xl border border-slate-700 bg-slate-900/70 p-4">
            <Eyebrow className="text-sky-200">Fórmula práctica</Eyebrow>
            <p className="mt-2 font-editorial text-2xl text-white">{resource.formula}</p>
            {resource.formulaNote && (
              <p className="mt-2 text-sm text-slate-400">{resource.formulaNote}</p>
            )}
          </div>
        )}
      </div>
      <div>
        <Eyebrow className="text-sky-200">Ejemplos</Eyebrow>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {examples.map((example, index) => (
            <figure
              key={index}
              className="rounded-2xl border border-slate-700/70 bg-slate-900/40 p-4"
            >
              <figcaption className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                {contexts[example.context]}
              </figcaption>
              <blockquote className="mt-2 text-slate-100">«{example.text}»</blockquote>
              {example.note && <p className="mt-2 text-sm text-slate-400">{example.note}</p>}
            </figure>
          ))}
        </div>
      </div>
      <details className="group rounded-2xl border border-slate-700/70 bg-slate-900/30 p-4 open:bg-slate-900/50">
        <summary className="cursor-pointer font-semibold text-white">
          Usos incorrectos y errores frecuentes
        </summary>
        <div className="mt-4 space-y-4">
          {resource.incorrect.map((item, index) => (
            <div
              key={index}
              className="rounded-xl border border-rose-300/20 bg-rose-300/[0.05] p-3"
            >
              <p className="text-slate-200">«{item.text}»</p>
              <p className="mt-1 text-sm text-rose-100/90">{item.why}</p>
            </div>
          ))}
          <ul className="list-disc space-y-1 pl-5 text-slate-300">
            {resource.mistakes.map((mistake, index) => (
              <li key={index}>{mistake}</li>
            ))}
          </ul>
        </div>
      </details>
      <details className="rounded-2xl border border-slate-700/70 bg-slate-900/30 p-4 open:bg-slate-900/50">
        <summary className="cursor-pointer font-semibold text-white">No lo confundas con…</summary>
        <div className="mt-4 space-y-3">
          {resource.differences.map((difference) => (
            <div key={difference.vs}>
              <button
                type="button"
                className="font-semibold text-sky-200 underline-offset-4 hover:underline"
                onClick={() => go({ name: "resource", id: difference.vs })}
              >
                {find(difference.vs)?.name ?? difference.vs}
              </button>
              <p className="text-slate-300">{difference.text}</p>
            </div>
          ))}
        </div>
      </details>
      <div className="rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.04] p-4">
        <Eyebrow className="text-emerald-200">Para usarlo con naturalidad</Eyebrow>
        <ul className="mt-2 space-y-1.5 text-slate-200">
          {resource.naturalness.map((tip, index) => (
            <li key={index} className="flex gap-2">
              <Check className="mt-1 size-4 shrink-0 text-emerald-300" aria-hidden="true" /> {tip}
            </li>
          ))}
        </ul>
      </div>
      <Button
        className={primary}
        disabled={done}
        onClick={async () => {
          const problem = await record({
            kind: "conoce",
            resources: [resource.id],
            seconds: elapsed(),
          });
          if (!problem) {
            setDone(true);
            onKnown();
          }
        }}
      >
        {done ? (
          <>
            <CheckCircle2 /> Etapa completada
          </>
        ) : (
          <>
            Lo entendí, seguir a Identifica <ArrowRight />
          </>
        )}
      </Button>
    </div>
  );
}

function Identify({ resource, onNext }: { resource: Resource; onNext: () => void }) {
  const { record } = useLab();
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const elapsed = useElapsed();
  const item = resource.identify[index];
  if (!item)
    return (
      <p className="text-slate-400">Este recurso aún no tiene ejercicios de identificación.</p>
    );
  const last = index === resource.identify.length - 1;
  return (
    <div className="space-y-5">
      <p className="text-sm text-slate-400">
        Ejercicio {index + 1} de {resource.identify.length} · aciertos: {score}
      </p>
      <QuizItem
        key={index}
        item={item}
        onAnswered={(correct, selection) => {
          setAnswered(true);
          if (correct) setScore((value) => value + 1);
          void record({
            kind: "identifica",
            resources: [resource.id],
            seconds: elapsed(),
            correct: correct ? 1 : 0,
            total: 1,
            payload: { item: index, selection },
          });
        }}
      />
      {answered && (
        <Button
          variant="outline"
          className={secondary}
          onClick={() => {
            if (last) onNext();
            else {
              setIndex((value) => value + 1);
              setAnswered(false);
            }
          }}
        >
          {last ? "Seguir a Transforma" : "Siguiente ejercicio"} <ArrowRight />
        </Button>
      )}
    </div>
  );
}

function Writing({
  resource,
  type,
  onNext,
}: {
  resource: Resource;
  type: "transform" | "construct";
  onNext: () => void;
}) {
  const items = resource.practice
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.type === type);
  const fallback = resource.practice.map((item, index) => ({ item, index }));
  const list = items.length ? items : fallback;
  const [at, setAt] = useState(0);
  const current = list[at];
  if (!current)
    return <p className="text-slate-400">Este recurso aún no tiene ejercicios de esta etapa.</p>;
  return (
    <div className="space-y-5">
      {list.length > 1 && (
        <div className="flex gap-2" role="tablist" aria-label="Ejercicios">
          {list.map((entry, i) => (
            <button
              key={entry.index}
              role="tab"
              aria-selected={i === at}
              onClick={() => setAt(i)}
              className={`rounded-full px-3 py-1 text-sm ${i === at ? "bg-slate-100 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
            >
              Ejercicio {i + 1}
            </button>
          ))}
        </div>
      )}
      <WriteItem key={current.index} item={current.item} resource={resource.id} />
      <Button
        variant="ghost"
        className="rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
        onClick={onNext}
      >
        Seguir a la siguiente etapa <ArrowRight />
      </Button>
    </div>
  );
}

function Improvise({ resource }: { resource: Resource }) {
  const [at, setAt] = useState(0);
  const item = resource.oral[at];
  if (!item) return <p className="text-slate-400">Este recurso aún no tiene retos orales.</p>;
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Retos">
        {resource.oral.map((oral, i) => (
          <button
            key={i}
            role="tab"
            aria-selected={i === at}
            onClick={() => setAt(i)}
            className={`rounded-full px-3 py-1 text-sm ${i === at ? "bg-slate-100 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"}`}
          >
            Reto {i + 1} · {oral.speakSeconds} s
          </button>
        ))}
      </div>
      <OralRunner
        key={at}
        kind="improvisa"
        resources={[resource.id]}
        prompt={item.prompt}
        prepSeconds={item.prepSeconds}
        speakSeconds={item.speakSeconds}
        payload={{ challenge: at }}
        details={
          <>
            <Chip>{contexts[item.context]}</Chip>
            <Chip>
              Usa el recurso {item.minUses} {item.minUses === 1 ? "vez" : "veces"}
            </Chip>
          </>
        }
      />
    </div>
  );
}

function Master({ resource }: { resource: Resource }) {
  const { resource: find } = useLab();
  const partners = resource.combinesWith.slice(0, 2);
  const [checks, setChecks] = useState<boolean[]>(resource.selfCheck.map(() => false));
  return (
    <div className="space-y-6">
      <OralRunner
        kind="domina"
        resources={[resource.id, ...partners]}
        prompt={`${resource.professional.prompt} Combínalo de forma natural con ${partners.map((id) => find(id)?.name.toLowerCase() ?? id).join(" y ")}.`}
        prepSeconds={30}
        speakSeconds={90}
        details={
          <>
            <Chip>{contexts[resource.professional.context]}</Chip>
            {partners.map((id) => (
              <Chip key={id}>{find(id)?.name ?? id}</Chip>
            ))}
          </>
        }
      />
      <div className="rounded-2xl border border-slate-700/70 bg-slate-900/40 p-5">
        <p className="font-semibold text-white">¿Qué tan bien lo dominas?</p>
        <p className="mt-1 text-sm text-slate-400">
          Marca lo que ya puedes hacer. Es solo para ti y no cambia tu progreso.
        </p>
        <ul className="mt-3 space-y-2">
          {resource.selfCheck.map((statement, index) => (
            <li key={index}>
              <label className="flex items-start gap-2 text-slate-200">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={checks[index]}
                  onChange={() => setChecks((list) => list.map((v, i) => (i === index ? !v : v)))}
                />
                {statement}
              </label>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export function ResourceSheet({ id, initialStage = 0 }: { id: string; initialStage?: number }) {
  const { resource: find, progress, go } = useLab();
  const resource = find(id);
  const [stage, setStage] = useState(initialStage);
  if (!resource)
    return (
      <Panel>
        <p className="text-slate-300">Este recurso no está disponible.</p>
        <Button className={`mt-4 ${primary}`} onClick={() => go({ name: "library" })}>
          Ir a la biblioteca
        </Button>
      </Panel>
    );
  const row = progress(resource.id);
  const status = resourceState(row);
  const t = categoryTone(resource.category);
  const missing = missingForNext(row);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow={`${String(resource.number).padStart(2, "0")} · ${categories[resource.category].name}`}
        title={resource.name}
        back={{ name: "library", category: resource.category }}
      />
      <div className="-mt-2 flex flex-wrap items-center gap-2">
        <Chip className={`${t.border} ${t.bg} ${t.text}`}>{kinds[resource.kind]}</Chip>
        <Chip>{resource.subkind}</Chip>
        <Chip>{levels[resource.level]}</Chip>
        {resource.pronunciation && <Chip>Se pronuncia: {resource.pronunciation}</Chip>}
        <StateBadge id={resource.id} />
      </div>
      {status.next && (
        <p className="text-sm text-slate-400">
          <strong className="text-slate-200">
            Para avanzar a «{states[Math.min(status.state, 5)].name}»:
          </strong>{" "}
          {missing.length ? missing.join(" · ") : status.next}
        </p>
      )}
      <nav aria-label="Etapas" className="grid grid-cols-3 gap-2 sm:grid-cols-6">
        {stageNames.map((name, index) => {
          const active = index === stage;
          const done =
            (index === 0 && status.state >= 2) ||
            (index === 1 && status.state >= 3) ||
            (index === 2 && (row?.written ?? 0) >= 1) ||
            (index === 3 && (row?.written ?? 0) >= 2) ||
            (index === 4 && (row?.oral ?? 0) >= 1) ||
            (index === 5 && status.state >= 6);
          return (
            <button
              key={name}
              type="button"
              aria-current={active ? "step" : undefined}
              onClick={() => setStage(index)}
              className={`rounded-2xl border px-3 py-2 text-left transition ${active ? "border-amber-300 bg-amber-300/10" : "border-slate-700 bg-slate-900/60 hover:border-slate-500"}`}
            >
              <span className="flex items-center gap-1.5 text-xs text-slate-400">
                {done ? (
                  <CheckCircle2 className="size-3.5 text-emerald-300" />
                ) : index > 0 && status.state < 2 ? (
                  <Lock className="size-3 opacity-60" />
                ) : null}
                Etapa {index + 1}
              </span>
              <span
                className={`block text-sm font-semibold ${active ? "text-white" : "text-slate-200"}`}
              >
                {name}
              </span>
            </button>
          );
        })}
      </nav>
      <Panel className="campus-rise" key={stage}>
        <p className="mb-5 text-sm text-slate-400">{stageLeads[stage]}</p>
        {stage === 0 && <Know resource={resource} onKnown={() => setStage(1)} />}
        {stage === 1 && <Identify resource={resource} onNext={() => setStage(2)} />}
        {stage === 2 && <Writing resource={resource} type="transform" onNext={() => setStage(3)} />}
        {stage === 3 && <Writing resource={resource} type="construct" onNext={() => setStage(4)} />}
        {stage === 4 && <Improvise resource={resource} />}
        {stage === 5 && <Master resource={resource} />}
      </Panel>
    </div>
  );
}
