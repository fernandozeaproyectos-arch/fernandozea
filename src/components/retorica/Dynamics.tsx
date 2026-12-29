import { useMemo, useState } from "react";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Dices,
  Lock,
  RefreshCw,
  Shuffle,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  contexts,
  levels,
  pick,
  profileScenarios,
  profiles,
  scenarios,
  shuffle,
  type Pillar,
  type ProfileId,
} from "@/lib/rhetoric";
import { useLab } from "./lab-context";
import {
  Chip,
  Eyebrow,
  LocalRecorder,
  OralRunner,
  Panel,
  SaveToRepertoire,
  SelfEvaluation,
  ViewHeader,
  primary,
  secondary,
  useElapsed,
} from "./ui";

const random = () => Math.random();
const select =
  "h-11 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 text-sm text-slate-100";

function ResourceName({ id }: { id: string }) {
  const { resource, go } = useLab();
  return (
    <button
      type="button"
      onClick={() => go({ name: "resource", id })}
      className="font-semibold text-sky-200 underline-offset-4 hover:underline"
    >
      {resource(id)?.name ?? id}
    </button>
  );
}

function Empty({ what }: { what: string }) {
  return (
    <Panel>
      <p className="text-slate-300">
        Todavía no hay {what} disponibles. Tu instructor puede agregarlos desde el panel.
      </p>
    </Panel>
  );
}

// ——— Fundamentos ———
export function Fundamentos() {
  const { content, record } = useLab();
  const f = content.fundamentals;
  const [open, setOpen] = useState<Pillar["id"]>("ethos");
  const items = useMemo(() => shuffle(f.classify, random).slice(0, 8), [f]);
  const [at, setAt] = useState(0);
  const [answer, setAnswer] = useState<Pillar["id"] | null>(null);
  const [score, setScore] = useState(0);
  const elapsed = useElapsed();
  const pillar = f.pillars.find((p) => p.id === open)!;
  const item = items[at];
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Fundamentos de la retórica"
        title="Cinco pilares detrás de cada mensaje que funciona"
        lead="La teoría justa para entender por qué funcionan los recursos. Luego, a practicar."
      />
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5" role="tablist">
        {f.pillars.map((p) => (
          <button
            key={p.id}
            role="tab"
            aria-selected={open === p.id}
            onClick={() => setOpen(p.id)}
            className={`rounded-2xl border px-3 py-3 text-left transition ${open === p.id ? "border-amber-300 bg-amber-300/10" : "border-slate-700 bg-slate-900/60 hover:border-slate-500"}`}
          >
            <span className="block font-editorial text-xl text-white">{p.name}</span>
            <span className="block text-xs text-slate-400">{p.label}</span>
          </button>
        ))}
      </div>
      <Panel className="campus-rise space-y-4" key={open}>
        <p className="font-editorial text-2xl text-white">{pillar.simple}</p>
        <p className="text-slate-300">{pillar.why}</p>
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-slate-900/60 p-4">
            <Eyebrow className="text-sky-200">En la vida diaria</Eyebrow>
            <p className="mt-2 text-slate-100">«{pillar.everyday}»</p>
          </div>
          <div className="rounded-2xl bg-slate-900/60 p-4">
            <Eyebrow className="text-sky-200">En lo profesional</Eyebrow>
            <p className="mt-2 text-slate-100">«{pillar.professional}»</p>
          </div>
        </div>
        <div>
          <Eyebrow className="text-sky-200">Cómo reconocerlo</Eyebrow>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-300">
            {pillar.signals.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </div>
      </Panel>
      <Panel className="space-y-3">
        <Eyebrow>Los cinco juntos</Eyebrow>
        <p className="text-slate-300">{f.combined.text}</p>
        <blockquote className="rounded-2xl border-l-2 border-amber-300 bg-amber-200/[0.04] px-5 py-4 font-editorial text-xl text-white">
          {f.combined.example}
        </blockquote>
        <ul className="space-y-1.5 text-sm">
          {f.combined.breakdown.map((b) => (
            <li key={b.pillar} className="text-slate-300">
              <strong className="text-amber-200">
                {f.pillars.find((p) => p.id === b.pillar)?.name}:
              </strong>{" "}
              {b.part}
            </li>
          ))}
        </ul>
      </Panel>
      <Panel className="space-y-4">
        <Eyebrow className="text-sky-200">Práctica · clasifica el mensaje</Eyebrow>
        {item ? (
          <>
            <p className="text-sm text-slate-400">
              {at + 1} de {items.length} · aciertos: {score}
            </p>
            <p className="font-editorial text-xl text-white">«{item.text}»</p>
            <div className="flex flex-wrap gap-2">
              {f.pillars.map((p) => {
                const state = !answer
                  ? ""
                  : p.id === item.answer
                    ? "border-emerald-300 bg-emerald-300/15"
                    : p.id === answer
                      ? "border-rose-300 bg-rose-300/10"
                      : "opacity-60";
                return (
                  <button
                    key={p.id}
                    disabled={!!answer}
                    onClick={() => {
                      setAnswer(p.id);
                      if (p.id === item.answer) setScore((v) => v + 1);
                      if (at === items.length - 1)
                        void record({
                          kind: "fundamentos",
                          resources: [],
                          seconds: elapsed(),
                          correct: score + (p.id === item.answer ? 1 : 0),
                          total: items.length,
                        });
                    }}
                    className={`min-h-11 rounded-full border border-slate-600 bg-slate-900 px-4 text-sm text-slate-100 ${state}`}
                  >
                    {p.name}
                  </button>
                );
              })}
            </div>
            {answer && (
              <>
                <p className="rounded-xl bg-slate-900/70 px-4 py-3 text-sm text-slate-200">
                  {item.explanation}
                </p>
                {at < items.length - 1 ? (
                  <Button
                    variant="outline"
                    className={secondary}
                    onClick={() => {
                      setAt(at + 1);
                      setAnswer(null);
                    }}
                  >
                    Siguiente <ArrowRight />
                  </Button>
                ) : (
                  <p className="font-semibold text-emerald-200">
                    Resultado: {score} de {items.length}.
                  </p>
                )}
              </>
            )}
          </>
        ) : (
          <p className="text-slate-400">Sin ejercicios.</p>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.1 Detectives ———
export function Detectives() {
  const { content, record, resource } = useLab();
  const [deck, setDeck] = useState(() => shuffle(content.fragments, random));
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const elapsed = useElapsed();
  const fragment = deck[at % Math.max(deck.length, 1)];
  const options = useMemo(() => {
    if (!fragment) return [];
    const extras = shuffle(
      content.resources.filter((r) => !fragment.resources.includes(r.id)),
      random,
    ).slice(0, Math.max(3, 6 - fragment.resources.length));
    return shuffle([...fragment.resources, ...extras.map((r) => r.id)], random);
  }, [fragment, content.resources]);
  if (!fragment) return <Empty what="fragmentos" />;
  const right = chosen.filter((id) => fragment.resources.includes(id)).length;
  const wrong = chosen.length - right;
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Detectives de la retórica"
        title="¿Qué recursos se usaron aquí?"
        lead="Lee el fragmento, marca los recursos que encuentres y comprueba. Puede haber más de uno."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <Chip>{fragment.context}</Chip>
          <Chip>
            Contiene {fragment.resources.length}{" "}
            {fragment.resources.length === 1 ? "recurso" : "recursos"}
          </Chip>
        </div>
        <blockquote className="font-editorial text-xl leading-relaxed text-white sm:text-2xl">
          «{fragment.text}»
        </blockquote>
        <div className="flex flex-wrap gap-2">
          {options.map((id) => {
            const on = chosen.includes(id);
            const status = !checked
              ? on
                ? "border-amber-300 bg-amber-300/15 text-amber-50"
                : ""
              : fragment.resources.includes(id)
                ? "border-emerald-300 bg-emerald-300/15 text-emerald-50"
                : on
                  ? "border-rose-300 bg-rose-300/10 text-rose-50"
                  : "opacity-50";
            return (
              <button
                key={id}
                disabled={checked}
                aria-pressed={on}
                onClick={() =>
                  setChosen((list) => (on ? list.filter((x) => x !== id) : [...list, id]))
                }
                className={`min-h-11 rounded-full border border-slate-600 bg-slate-900 px-4 text-sm text-slate-100 transition ${status}`}
              >
                {resource(id)?.name ?? id}
              </button>
            );
          })}
        </div>
        {!checked ? (
          <Button
            className={primary}
            disabled={!chosen.length}
            onClick={() => {
              setChecked(true);
              void record({
                kind: "detectives",
                resources: fragment.resources,
                seconds: elapsed(),
                correct: Math.max(0, right - wrong),
                total: fragment.resources.length,
                payload: { fragment: fragment.id, chosen },
              });
            }}
          >
            Comprobar
          </Button>
        ) : (
          <div className="space-y-4">
            <p className="rounded-xl bg-slate-900/70 px-4 py-3 text-slate-200">
              <strong className="text-white">
                Encontraste {right} de {fragment.resources.length}
                {wrong ? ` y marcaste ${wrong} que no estaba${wrong > 1 ? "n" : ""}` : ""}.
              </strong>{" "}
              {fragment.explanation}
            </p>
            <Button
              variant="outline"
              className={secondary}
              onClick={() => {
                if (at + 1 >= deck.length) setDeck(shuffle(content.fragments, random));
                setAt(at + 1);
                setChosen([]);
                setChecked(false);
              }}
            >
              Otro fragmento <ArrowRight />
            </Button>
          </div>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.2 Transforma el mensaje ———
export function Transforma() {
  const { content, record, resource } = useLab();
  const base = useMemo(() => content.resources.filter((r) => r.ordinary?.before), [content]);
  const [seed, setSeed] = useState(() => pick(base, random));
  const targets = useMemo(
    () =>
      shuffle(
        content.resources.filter((r) => r.id !== seed.id),
        random,
      )
        .slice(0, 4)
        .concat(seed),
    [seed, content.resources],
  );
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [done, setDone] = useState(false);
  const elapsed = useElapsed();
  const filled = targets.filter((t) => (answers[t.id] ?? "").trim().length > 4);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Transforma el mensaje"
        title="Una frase simple, cinco versiones con impacto"
        lead="Reescribe la misma idea usando cada recurso. Al terminar verás ejemplos para comparar."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <blockquote className="font-editorial text-2xl text-white">
            «{seed.ordinary.before}»
          </blockquote>
          <Button
            variant="ghost"
            className="rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => {
              setSeed(pick(base, random));
              setAnswers({});
              setDone(false);
            }}
          >
            <RefreshCw /> Otra frase
          </Button>
        </div>
        {targets.map((t) => (
          <div key={t.id} className="space-y-2">
            <p className="text-sm text-slate-300">
              Con <ResourceName id={t.id} />:{" "}
              <span className="text-slate-500">{t.formula ?? t.simple}</span>
            </p>
            <Textarea
              value={answers[t.id] ?? ""}
              onChange={(e) => setAnswers({ ...answers, [t.id]: e.target.value })}
              maxLength={500}
              className="min-h-20 rounded-2xl border-slate-700 bg-slate-950/70 text-base text-white"
              aria-label={`Versión con ${t.name}`}
            />
            {done && (
              <div className="flex flex-wrap items-center gap-2">
                {t.id === seed.id && (
                  <p className="text-sm text-emerald-200">Ejemplo: «{seed.ordinary.after}»</p>
                )}
                {t.id !== seed.id && t.examples[0] && (
                  <p className="text-sm text-slate-400">
                    Referencia del recurso: «{t.examples[0].text}»
                  </p>
                )}
                <SaveToRepertoire text={answers[t.id] ?? ""} resource={t.id} />
              </div>
            )}
          </div>
        ))}
        {!done && (
          <Button
            className={primary}
            disabled={filled.length < 3}
            onClick={async () => {
              setDone(true);
              await record({
                kind: "transforma",
                resources: filled.map((t) => t.id),
                seconds: elapsed(),
                payload: {
                  base: seed.ordinary.before,
                  answers: Object.fromEntries(filled.map((t) => [t.id, answers[t.id]])),
                },
              });
            }}
          >
            <Check /> Terminar y comparar ({filled.length}/5)
          </Button>
        )}
        {filled.length < 3 && !done && (
          <p className="text-xs text-slate-500">Escribe al menos 3 versiones.</p>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.3 Una idea, diez maneras ———
export function Ideas() {
  const { content, record } = useLab();
  const [idea, setIdea] = useState(() => pick(content.ideas, random));
  const [goal, setGoal] = useState<3 | 5 | 10>(3);
  const [lines, setLines] = useState<string[]>(Array(10).fill(""));
  const [done, setDone] = useState(false);
  const elapsed = useElapsed();
  if (!idea) return <Empty what="ideas" />;
  const count = lines.slice(0, goal).filter((l) => l.trim().length > 4).length;
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Una idea, diez maneras"
        title="Flexibilidad verbal: la misma idea, muchas voces"
        lead="Nivel 1: tres versiones. Nivel 2: cinco. Nivel 3: diez. Cambia de recurso en cada una."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-editorial text-2xl text-white">«{idea.idea}»</p>
          <Button
            variant="ghost"
            className="rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => {
              setIdea(pick(content.ideas, random));
              setLines(Array(10).fill(""));
              setDone(false);
            }}
          >
            <RefreshCw /> Otra idea
          </Button>
        </div>
        <div className="flex gap-2" role="radiogroup" aria-label="Nivel">
          {([3, 5, 10] as const).map((n, i) => (
            <button
              key={n}
              role="radio"
              aria-checked={goal === n}
              onClick={() => setGoal(n)}
              className={`rounded-full px-4 py-2 text-sm ${goal === n ? "bg-amber-300 text-slate-950" : "bg-slate-800 text-slate-200"}`}
            >
              Nivel {i + 1} · {n}
            </button>
          ))}
        </div>
        <ol className="space-y-2">
          {lines.slice(0, goal).map((line, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="mt-3 w-5 text-right text-sm text-slate-500">{i + 1}</span>
              <Textarea
                value={line}
                maxLength={300}
                onChange={(e) => setLines(lines.map((l, j) => (j === i ? e.target.value : l)))}
                className="min-h-14 rounded-2xl border-slate-700 bg-slate-950/70 text-base text-white"
                aria-label={`Versión ${i + 1}`}
              />
            </li>
          ))}
        </ol>
        {!done ? (
          <Button
            className={primary}
            disabled={count < goal}
            onClick={() => {
              setDone(true);
              void record({
                kind: "ideas",
                resources: [],
                seconds: elapsed(),
                payload: { idea: idea.id, goal, versions: lines.slice(0, goal) },
              });
            }}
          >
            <Check /> Terminar ({count}/{goal})
          </Button>
        ) : (
          <div className="campus-rise space-y-2 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4">
            <p className="text-sm font-semibold text-emerald-100">
              Diez maneras posibles (hay muchas más)
            </p>
            <ul className="space-y-1.5 text-sm text-slate-200">
              {idea.versions.map((v, i) => (
                <li key={i}>
                  <ResourceName id={v.resource} />: «{v.text}»
                </li>
              ))}
            </ul>
          </div>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.4 Ruleta ———
type Lever =
  "tema" | "recurso" | "audiencia" | "contexto" | "objetivo" | "preparacion" | "duracion" | "nivel";
const audiences = [
  "un grupo de estudiantes",
  "tu equipo de trabajo",
  "un jurado",
  "un cliente escéptico",
  "una audiencia de 200 personas",
  "tu familia",
  "un comité directivo",
  "seguidores en redes sociales",
  "un periodista",
  "personas que no te conocen",
];
const objectives = [
  "informar",
  "convencer",
  "inspirar",
  "motivar a actuar",
  "defender una postura",
  "conectar emocionalmente",
  "explicar algo complejo",
  "cerrar un acuerdo",
];
const preps = [0, 10, 30, 60];
const durations = [30, 60, 90, 120, 180];
const levelIds = ["principiante", "intermedio", "avanzado", "dominio"] as const;

export function Ruleta() {
  const { content, profile, state } = useLab();
  const topics = useMemo(() => {
    const own = content.topics.filter((t) => t.profiles.includes(profile));
    return own.length > 20 ? own : content.topics;
  }, [content, profile]);
  const roll = () => {
    const level = pick([...levelIds], random);
    const count = { principiante: 1, intermedio: 2, avanzado: 3, dominio: 4 }[level];
    return {
      tema: pick(topics, random).topic,
      recurso: shuffle(content.resources, random)
        .slice(0, count)
        .map((r) => r.id),
      audiencia: pick(audiences, random),
      contexto: pick(Object.values(contexts), random),
      objetivo: pick(objectives, random),
      preparacion: pick(preps, random),
      duracion: pick(durations, random),
      nivel: level,
    };
  };
  const [spin, setSpin] = useState(roll);
  const [locked, setLocked] = useState<Lever[]>([]);
  const [round, setRound] = useState(0);
  const respin = () => {
    const next = roll();
    setSpin((current) => {
      const out = { ...next };
      for (const lever of locked) (out as Record<Lever, unknown>)[lever] = current[lever];
      return out;
    });
    setRound((r) => r + 1);
  };
  const recent = state.activity.filter((a) => a.kind === "ruleta").slice(0, 5);
  const levers: [Lever, string, string][] = [
    ["tema", "Tema", spin.tema],
    [
      "recurso",
      "Recurso",
      spin.recurso.map((id) => content.resources.find((r) => r.id === id)?.name ?? id).join(" + "),
    ],
    ["audiencia", "Audiencia", spin.audiencia],
    ["contexto", "Contexto", spin.contexto],
    ["objetivo", "Objetivo", spin.objetivo],
    ["preparacion", "Preparación", spin.preparacion ? `${spin.preparacion} s` : "Sin preparación"],
    ["duracion", "Duración", `${spin.duracion} s`],
    ["nivel", "Nivel", levels[spin.nivel]],
  ];
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Ruleta de improvisación retórica"
        title="Gira, prepárate y habla"
        lead="Bloquea lo que quieras conservar y vuelve a girar el resto. Al terminar, autoevalúate."
      />
      <Panel className="space-y-5">
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {levers.map(([id, label, value]) => {
            const isLocked = locked.includes(id);
            return (
              <button
                key={`${id}-${round}`}
                type="button"
                onClick={() =>
                  setLocked((l) => (isLocked ? l.filter((x) => x !== id) : [...l, id]))
                }
                aria-pressed={isLocked}
                className={`campus-rise rounded-2xl border p-3 text-left transition ${isLocked ? "border-amber-300 bg-amber-300/10" : "border-slate-700 bg-slate-900/60 hover:border-slate-500"}`}
              >
                <span className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.12em] text-slate-400">
                  {label}{" "}
                  {isLocked ? (
                    <Lock className="size-3.5 text-amber-300" />
                  ) : (
                    <Unlock className="size-3.5 opacity-40" />
                  )}
                </span>
                <span className="mt-1 block text-[0.95rem] font-semibold leading-snug text-white">
                  {value}
                </span>
              </button>
            );
          })}
        </div>
        <Button className={primary} onClick={respin}>
          <Dices /> Girar de nuevo
        </Button>
        <OralRunner
          key={round}
          kind="ruleta"
          resources={spin.recurso}
          prompt={`Habla ${spin.duracion} segundos ante ${spin.audiencia} sobre «${spin.tema}». Tu objetivo: ${spin.objetivo}.`}
          prepSeconds={spin.preparacion}
          speakSeconds={spin.duracion}
          payload={{ ...spin }}
          details={spin.recurso.map((id) => (
            <Chip key={id}>{content.resources.find((r) => r.id === id)?.name}</Chip>
          ))}
        />
      </Panel>
      {recent.length > 0 && (
        <Panel>
          <Eyebrow className="text-sky-200">Tus últimos giros</Eyebrow>
          <ul className="mt-3 space-y-2 text-sm text-slate-300">
            {recent.map((a) => (
              <li
                key={a.id}
                className="flex flex-wrap justify-between gap-2 border-b border-slate-800 pb-2"
              >
                <span>{String((a.payload as { tema?: string }).tema ?? "Reto")}</span>
                <span className="text-slate-500">
                  {new Date(a.created_at).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "short",
                  })}{" "}
                  · autoevaluación{" "}
                  {a.self_scores ? (a.self_scores.reduce((x, y) => x + y, 0) / 4).toFixed(1) : "—"}
                </span>
              </li>
            ))}
          </ul>
        </Panel>
      )}
    </div>
  );
}

// ——— 6.5 Fábrica ———
export function Fabrica() {
  const { content, record, state, go } = useLab();
  const [idea, setIdea] = useState(() => pick(content.factory, random));
  const [text, setText] = useState("");
  const [resource, setResource] = useState("");
  const [done, setDone] = useState(false);
  const elapsed = useElapsed();
  if (!idea) return <Empty what="ideas para la fábrica" />;
  const options = idea.resources.length
    ? idea.resources
    : content.resources.slice(0, 6).map((r) => r.id);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Fábrica de frases memorables"
        title="De una idea común a una frase que se recuerda"
        lead="Elige un recurso, escribe tu frase y guárdala en Mi repertorio retórico para usarla cuando la necesites."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-editorial text-2xl text-white">«{idea.idea}»</p>
          <Button
            variant="ghost"
            className="rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => {
              setIdea(pick(content.factory, random));
              setText("");
              setDone(false);
              setResource("");
            }}
          >
            <Shuffle /> Otra idea
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {options.map((id) => (
            <button
              key={id}
              aria-pressed={resource === id}
              onClick={() => setResource(id)}
              className={`min-h-11 rounded-full border px-4 text-sm ${resource === id ? "border-amber-300 bg-amber-300/15 text-amber-50" : "border-slate-600 bg-slate-900 text-slate-200"}`}
            >
              {content.resources.find((r) => r.id === id)?.name ?? id}
            </button>
          ))}
        </div>
        <Textarea
          value={text}
          maxLength={400}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tu frase…"
          className="min-h-24 rounded-2xl border-slate-700 bg-slate-950/70 text-lg text-white"
          aria-label="Tu frase"
        />
        <div className="flex flex-wrap gap-2">
          {!done ? (
            <Button
              className={primary}
              disabled={!resource || text.trim().length < 5}
              onClick={() => {
                setDone(true);
                void record({
                  kind: "fabrica",
                  resources: [resource],
                  seconds: elapsed(),
                  payload: { idea: idea.id, text },
                });
              }}
            >
              <Check /> Listo, comparar
            </Button>
          ) : (
            <SaveToRepertoire text={text} resource={resource} />
          )}
          <Button
            variant="ghost"
            className="min-h-11 rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => go({ name: "repertorio" })}
          >
            Mi repertorio ({state.repertoire.length})
          </Button>
        </div>
        {done && (
          <div className="campus-rise space-y-1.5 rounded-2xl border border-emerald-300/20 bg-emerald-300/[0.05] p-4 text-sm text-slate-200">
            <p className="font-semibold text-emerald-100">Otras formas de decirlo</p>
            {idea.samples.map((s, i) => (
              <p key={i}>
                <ResourceName id={s.resource} />: «{s.text}»
              </p>
            ))}
          </div>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.6 Batalla ———
export function Batalla() {
  const { content, profile } = useLab();
  const pool = useMemo(() => {
    const own = content.arguments.filter((a) => a.profiles.includes(profile));
    return own.length > 10 ? own : content.arguments;
  }, [content, profile]);
  const [scenario, setScenario] = useState(() => pick(pool, random));
  const [side, setSide] = useState<"favor" | "contra">("favor");
  const [phase, setPhase] = useState<"plan" | "favor" | "contra">("plan");
  const [round, setRound] = useState(0);
  if (!scenario) return <Empty what="escenarios de debate" />;
  const first = side;
  const second = side === "favor" ? "contra" : "favor";
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Batalla de argumentos"
        title="Defiende una postura. Luego, la contraria."
        lead="Pensamiento crítico: argumenta con razones y evidencia, anticipa objeciones y concede con inteligencia. Sin ataques personales ni información falsa."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-editorial text-2xl text-white">{scenario.claim}</p>
          <Button
            variant="ghost"
            className="rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => {
              setScenario(pick(pool, random));
              setPhase("plan");
              setRound((r) => r + 1);
            }}
          >
            <RefreshCw /> Otro tema
          </Button>
        </div>
        {phase === "plan" ? (
          <div className="space-y-4">
            <p className="text-slate-300">
              ¿Con qué postura empiezas? Tendrás 60 segundos para preparar y 90 para hablar; después
              defenderás la otra.
            </p>
            <div className="flex gap-2">
              {(["favor", "contra"] as const).map((s) => (
                <button
                  key={s}
                  aria-pressed={side === s}
                  onClick={() => setSide(s)}
                  className={`min-h-11 rounded-full px-5 text-sm ${side === s ? "bg-amber-300 text-slate-950" : "bg-slate-800 text-slate-200"}`}
                >
                  {s === "favor" ? "A favor" : "En contra"}
                </button>
              ))}
            </div>
            <details className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4">
              <summary className="cursor-pointer text-sm font-semibold text-white">
                ¿Necesitas ideas? Ver apoyo
              </summary>
              <div className="mt-3 grid gap-4 text-sm md:grid-cols-2">
                <div>
                  <p className="font-semibold text-emerald-200">Ideas a favor</p>
                  <ul className="mt-1 list-disc pl-5 text-slate-300">
                    {scenario.pro.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-rose-200">Ideas en contra</p>
                  <ul className="mt-1 list-disc pl-5 text-slate-300">
                    {scenario.con.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold text-sky-200">Qué evidencia buscar</p>
                  <ul className="mt-1 list-disc pl-5 text-slate-300">
                    {scenario.evidence.map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2 text-slate-300">
                  <p>
                    <strong className="text-amber-200">Objeción más fuerte:</strong>{" "}
                    {scenario.objection}
                  </p>
                  <p>
                    <strong className="text-amber-200">Concesión posible:</strong>{" "}
                    {scenario.concession}
                  </p>
                </div>
              </div>
            </details>
            <Button className={primary} onClick={() => setPhase(first)}>
              Empezar la batalla <ArrowRight />
            </Button>
          </div>
        ) : (
          <div className="space-y-4">
            <Eyebrow>
              {phase === first ? "Ronda 1" : "Ronda 2"} ·{" "}
              {phase === "favor" ? "A favor" : "En contra"}
            </Eyebrow>
            <OralRunner
              key={`${round}-${phase}`}
              kind="batalla"
              resources={[]}
              prompt={`Defiende la postura ${phase === "favor" ? "A FAVOR" : "EN CONTRA"}: «${scenario.claim}». Incluye al menos una razón, una evidencia verificable, una objeción anticipada y una conclusión.`}
              prepSeconds={60}
              speakSeconds={90}
              payload={{ scenario: scenario.id, side: phase }}
              onDone={() => phase === first && setTimeout(() => setPhase(second), 900)}
            />
          </div>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.7 Presión ———
export function Presion() {
  const { content, profile } = useLab();
  const preferred = profileScenarios[profile];
  const [scenario, setScenario] = useState<string>(preferred[0] ?? "trabajo");
  const [seconds, setSeconds] = useState(10);
  const pool = content.pressure.filter((q) => q.scenario === scenario);
  const [question, setQuestion] = useState(() =>
    pick(pool.length ? pool : content.pressure, random),
  );
  const [round, setRound] = useState(0);
  if (!question) return <Empty what="preguntas" />;
  const next = (s = scenario) => {
    const list = content.pressure.filter((q) => q.scenario === s);
    setQuestion(pick(list.length ? list : content.pressure, random));
    setRound((r) => r + 1);
  };
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Respuestas bajo presión"
        title="Pregunta inesperada, tiempo limitado"
        lead="Agilidad mental, claridad y seguridad. Responde con estructura: postura, razón y cierre."
      />
      <Panel className="space-y-5">
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="space-y-1 text-sm text-slate-300">
            <span>Escenario</span>
            <select
              className={select}
              value={scenario}
              onChange={(e) => {
                setScenario(e.target.value);
                next(e.target.value);
              }}
            >
              {Object.entries(scenarios).map(([id, name]) => (
                <option key={id} value={id}>
                  {name}
                  {preferred.includes(id as never) ? " · recomendado" : ""}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1 text-sm text-slate-300">
            <span>Tiempo para pensar</span>
            <select
              className={select}
              value={seconds}
              onChange={(e) => setSeconds(Number(e.target.value))}
            >
              {[0, 5, 10, 20, 30].map((s) => (
                <option key={s} value={s}>
                  {s ? `${s} segundos` : "Responder de inmediato"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <OralRunner
          key={round}
          kind="presion"
          resources={[]}
          prompt={question.question}
          prepSeconds={seconds}
          speakSeconds={60}
          payload={{ question: question.id, scenario }}
          details={<Chip>{scenarios[question.scenario]}</Chip>}
        />
        <details className="rounded-2xl border border-slate-700 bg-slate-900/40 p-4">
          <summary className="cursor-pointer text-sm font-semibold text-white">
            Ver recomendación para esta pregunta
          </summary>
          <p className="mt-2 text-sm text-slate-300">{question.tip}</p>
        </details>
        <Button variant="outline" className={secondary} onClick={() => next()}>
          Otra pregunta <ArrowRight />
        </Button>
      </Panel>
    </div>
  );
}

// ——— 6.8 Completa el discurso ———
export function Discursos() {
  const { content, profile, record } = useLab();
  const pool = useMemo(() => {
    const own = content.speeches.filter((s) => s.profiles.includes(profile));
    return own.length > 5 ? own : content.speeches;
  }, [content, profile]);
  const [speech, setSpeech] = useState(() => pick(pool, random));
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [done, setDone] = useState(false);
  const elapsed = useElapsed();
  if (!speech) return <Empty what="discursos" />;
  const gaps = speech.parts.map((p, i) => ({ p, i })).filter(({ p }) => p.kind === "gap");
  const complete = gaps.every(({ i }) => (answers[i] ?? "").trim().length > 4);
  const gapNames = {
    apertura: "Apertura",
    transicion: "Transición",
    argumento: "Argumento",
    analogia: "Analogía",
    frase: "Frase memorable",
    cierre: "Cierre",
  };
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Completa el discurso"
        title={speech.title}
        lead="Escribe las partes que faltan. Después léelo completo en voz alta."
      />
      <Panel className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Chip>{speech.context}</Chip>
          <Button
            variant="ghost"
            className="rounded-full text-slate-300 hover:bg-slate-800"
            onClick={() => {
              setSpeech(pick(pool, random));
              setAnswers({});
              setDone(false);
            }}
          >
            <RefreshCw /> Otro discurso
          </Button>
        </div>
        <div className="space-y-4 text-[1.05rem] leading-relaxed text-slate-200">
          {speech.parts.map((part, i) =>
            part.kind === "text" ? (
              <p key={i}>{part.text}</p>
            ) : (
              <div
                key={i}
                className="space-y-2 rounded-2xl border border-dashed border-amber-300/40 bg-amber-200/[0.03] p-4"
              >
                <p className="text-sm text-amber-100">
                  <strong>{gapNames[part.gap]}.</strong> {part.instruction}
                </p>
                <Textarea
                  value={answers[i] ?? ""}
                  maxLength={700}
                  disabled={done}
                  onChange={(e) => setAnswers({ ...answers, [i]: e.target.value })}
                  className="min-h-20 rounded-xl border-slate-700 bg-slate-950/70 text-base text-white"
                  aria-label={gapNames[part.gap]}
                />
                {done && <p className="text-sm text-slate-400">Una posibilidad: «{part.sample}»</p>}
              </div>
            ),
          )}
        </div>
        {!done ? (
          <Button
            className={primary}
            disabled={!complete}
            onClick={() => {
              setDone(true);
              void record({
                kind: "discurso",
                resources: [],
                seconds: elapsed(),
                payload: { speech: speech.id, answers },
              });
            }}
          >
            <Check /> Terminar y comparar
          </Button>
        ) : (
          <div className="space-y-3">
            <p className="flex items-center gap-2 text-sm text-emerald-200">
              <CheckCircle2 className="size-4" /> Guardado. Ahora léelo completo en voz alta y
              grábate.
            </p>
            <LocalRecorder />
          </div>
        )}
      </Panel>
    </div>
  );
}

// ——— 6.9 Combinaciones ———
export function Combinaciones() {
  const { content, resource } = useLab();
  const [level, setLevel] = useState<(typeof levelIds)[number]>("principiante");
  const pool = content.combinations.filter((c) => c.level === level);
  const [combo, setCombo] = useState(() => pick(pool, random));
  const [round, setRound] = useState(0);
  const change = (next: (typeof levelIds)[number]) => {
    setLevel(next);
    const list = content.combinations.filter((c) => c.level === next);
    setCombo(pick(list, random));
    setRound((r) => r + 1);
  };
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Combinaciones retóricas"
        title="Varios recursos, una sola intervención"
        lead="La maestría está en combinarlos sin que se note la costura."
      />
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Nivel">
        {levelIds.map((id) => (
          <button
            key={id}
            role="radio"
            aria-checked={level === id}
            onClick={() => change(id)}
            className={`min-h-11 rounded-full px-4 text-sm ${level === id ? "bg-amber-300 text-slate-950" : "bg-slate-800 text-slate-200"}`}
          >
            {levels[id]}
          </button>
        ))}
      </div>
      {combo ? (
        <Panel className="space-y-5">
          <OralRunner
            key={`${combo.id}-${round}`}
            kind="combinacion"
            resources={combo.resources}
            prompt={combo.prompt}
            prepSeconds={level === "principiante" ? 60 : 45}
            speakSeconds={combo.seconds}
            payload={{ combination: combo.id }}
            details={combo.resources.map((id) => (
              <Chip key={id}>{resource(id)?.name ?? id}</Chip>
            ))}
          />
          <Button
            variant="outline"
            className={secondary}
            onClick={() => {
              setCombo(pick(pool, random));
              setRound((r) => r + 1);
            }}
          >
            Otra combinación <ArrowRight />
          </Button>
        </Panel>
      ) : (
        <Empty what="combinaciones de este nivel" />
      )}
    </div>
  );
}

// ——— 6.10 Antes y después ———
export function AntesDespues() {
  const { content, record, profile } = useLab();
  const [topic, setTopic] = useState(() => pick(content.topics, random).topic);
  const [step, setStep] = useState<"antes" | "plan" | "despues" | "eval">("antes");
  const [chosen, setChosen] = useState<string[]>([]);
  const [before, setBefore] = useState([0, 0, 0, 0]);
  const [after, setAfter] = useState([0, 0, 0, 0]);
  const [saved, setSaved] = useState(false);
  const elapsed = useElapsed();
  const suggestions = useMemo(() => shuffle(content.resources, random).slice(0, 8), [content]);
  return (
    <div className="space-y-6">
      <ViewHeader
        eyebrow="Antes y después"
        title="Compara tu voz sin y con recursos retóricos"
        lead="Graba una intervención espontánea, elige recursos, vuelve a grabarla y compara. Las grabaciones se quedan en tu dispositivo."
      />
      <Panel className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="font-editorial text-2xl text-white">Tema: {topic}</p>
          {step === "antes" && (
            <Button
              variant="ghost"
              className="rounded-full text-slate-300 hover:bg-slate-800"
              onClick={() =>
                setTopic(
                  pick(
                    content.topics.filter((t) => t.profiles.includes(profile as ProfileId)),
                    random,
                  )?.topic ?? topic,
                )
              }
            >
              <RefreshCw /> Otro tema
            </Button>
          )}
        </div>
        <ol className="flex flex-wrap gap-2 text-xs">
          {["1. Versión espontánea", "2. Elige recursos", "3. Versión mejorada", "4. Compara"].map(
            (label, i) => (
              <li
                key={label}
                className={`rounded-full px-3 py-1 ${["antes", "plan", "despues", "eval"].indexOf(step) >= i ? "bg-amber-300 text-slate-950" : "bg-slate-800 text-slate-400"}`}
              >
                {label}
              </li>
            ),
          )}
        </ol>
        {step === "antes" && (
          <div className="space-y-4">
            <p className="text-slate-300">
              Habla 60 segundos sobre el tema, sin preparar recursos. Grábate.
            </p>
            <LocalRecorder />
            <SelfEvaluation value={before} onChange={setBefore} />
            <Button
              className={primary}
              disabled={before.some((v) => !v)}
              onClick={() => setStep("plan")}
            >
              Siguiente <ArrowRight />
            </Button>
          </div>
        )}
        {step === "plan" && (
          <div className="space-y-4">
            <p className="text-slate-300">Elige de 2 a 4 recursos para mejorar tu intervención.</p>
            <div className="flex flex-wrap gap-2">
              {suggestions.map((r) => {
                const on = chosen.includes(r.id);
                return (
                  <button
                    key={r.id}
                    aria-pressed={on}
                    onClick={() =>
                      setChosen((l) =>
                        on ? l.filter((x) => x !== r.id) : l.length < 4 ? [...l, r.id] : l,
                      )
                    }
                    className={`min-h-11 rounded-full border px-4 text-sm ${on ? "border-amber-300 bg-amber-300/15 text-amber-50" : "border-slate-600 bg-slate-900 text-slate-200"}`}
                  >
                    {r.name}
                  </button>
                );
              })}
            </div>
            <Button
              className={primary}
              disabled={chosen.length < 2}
              onClick={() => setStep("despues")}
            >
              Preparar versión mejorada <ArrowRight />
            </Button>
          </div>
        )}
        {step === "despues" && (
          <div className="space-y-4">
            <p className="text-slate-300">
              Ahora vuelve a hablar 60 segundos usando:{" "}
              {chosen.map((id) => content.resources.find((r) => r.id === id)?.name).join(", ")}.
            </p>
            <LocalRecorder />
            <SelfEvaluation value={after} onChange={setAfter} />
            <Button
              className={primary}
              disabled={after.some((v) => !v)}
              onClick={() => setStep("eval")}
            >
              Comparar <ArrowRight />
            </Button>
          </div>
        )}
        {step === "eval" && (
          <div className="space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[22rem] text-left text-sm">
                <thead className="text-slate-400">
                  <tr>
                    <th className="py-2">Criterio</th>
                    <th>Antes</th>
                    <th>Después</th>
                    <th>Cambio</th>
                  </tr>
                </thead>
                <tbody>
                  {["Aplicación", "Naturalidad", "Claridad", "Fluidez"].map((name, i) => (
                    <tr key={name} className="border-t border-slate-800 text-slate-200">
                      <td className="py-2">{name}</td>
                      <td>{before[i]}</td>
                      <td>{after[i]}</td>
                      <td
                        className={
                          after[i] - before[i] > 0
                            ? "text-emerald-300"
                            : after[i] - before[i] < 0
                              ? "text-rose-300"
                              : "text-slate-500"
                        }
                      >
                        {after[i] - before[i] > 0 ? "+" : ""}
                        {after[i] - before[i]}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-slate-400">
              Escucha ambas grabaciones: ¿qué cambió en el impacto, la claridad y la seguridad?
            </p>
            {!saved ? (
              <Button
                className={primary}
                onClick={async () => {
                  const problem = await record({
                    kind: "antes-despues",
                    resources: chosen,
                    seconds: elapsed(),
                    scores: after,
                    payload: { topic, before },
                  });
                  if (!problem) setSaved(true);
                }}
              >
                <Check /> Guardar comparación
              </Button>
            ) : (
              <p className="flex items-center gap-2 text-sm text-emerald-200">
                <CheckCircle2 className="size-4" /> Guardado en tu progreso.
              </p>
            )}
          </div>
        )}
      </Panel>
    </div>
  );
}
