import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import {
  ArrowRight,
  AudioLines,
  BookMarked,
  CalendarClock,
  Copy,
  Dices,
  Film,
  Lock,
  Mic2,
  MonitorPlay,
  Quote,
  ScrollText,
  Search,
  Sparkles,
  Trash2,
  Type,
  UsersRound,
} from "lucide-react";
import { AnnexWorkspace } from "./AnnexTools";
import { annexToolKind } from "./annex-tools";
import type { Course, CourseUnit } from "./types";
import {
  bankUnits,
  repertoireEntries,
  searchEntries,
  todayPlan,
  voiceUnits,
  type Entry,
  type RepertoireTab,
  type SpaceId,
  type VoiceTab,
} from "./training-spaces";
import { labAction, loadLabState } from "@/lib/rhetoric-client";

const shell = "mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10";
const tabClass = (on: boolean) =>
  `inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 ${
    on
      ? "border-amber-300 bg-amber-300 text-slate-950 shadow-[0_0_0_4px_rgba(252,211,77,0.15)]"
      : "border-slate-600 bg-slate-900/80 text-slate-200 hover:border-amber-200 hover:text-white"
  }`;

export function SpaceHeader({
  eyebrow,
  title,
  children,
  icon,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
  icon: ReactNode;
}) {
  return (
    <div className="campus-rise relative overflow-hidden rounded-3xl border border-slate-700 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 p-6 sm:p-9">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-amber-300/10 blur-3xl"
      />
      <div className="relative flex items-start gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-amber-300/15 text-amber-200 ring-1 ring-amber-200/30">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/90">
            {eyebrow}
          </p>
          <h2 className="font-editorial mt-1 text-3xl text-white sm:text-4xl">{title}</h2>
          <div className="mt-3 max-w-3xl text-[15px] leading-relaxed text-slate-300">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- Hub */

const cards: {
  id: SpaceId;
  title: string;
  tagline: string;
  points: string[];
  icon: typeof Film;
}[] = [
  {
    id: "videoteca",
    title: "Videoteca de Oratoria",
    tagline: "Aprende mirando a quienes comunican bien.",
    points: ["Videos comentados por categoría", "Notas y técnicas para imitar"],
    icon: Film,
  },
  {
    id: "retorica",
    title: "Laboratorio de Retórica",
    tagline: "Convierte tus ideas en mensajes que conectan.",
    points: ["56 recursos en 6 etapas", "10 dinámicas y tu reto de hoy"],
    icon: Sparkles,
  },
  {
    id: "simulador",
    title: "Simulador de Conversaciones",
    tagline: "Practica con alguien que te escucha y te responde.",
    points: ["2 situaciones reales de tu curso", "Voz natural y reporte al final"],
    icon: UsersRound,
  },
  {
    id: "voz",
    title: "Estudio de Voz",
    tagline: "Que te escuchen, que te entiendan, que no se note que lees.",
    points: [
      "Voz con presencia y reto de 21 días",
      "Dicción con trabalenguas por sonido",
      "Teleprompter",
    ],
    icon: Mic2,
  },
  {
    id: "repertorio",
    title: "Mi Repertorio",
    tagline: "Tus datos, frases e historias, listos para cualquier discurso.",
    points: [
      "Búsqueda en todo tu repertorio",
      "Sorpréndeme: práctica al azar",
      "Frases del Laboratorio",
    ],
    icon: BookMarked,
  },
];

const longDate = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "America/Mexico_City",
});

/** Practice and review dates of the student's course, when the enrollment has them. */
function AccessDates({ access }: { access: NonNullable<Course["access"]> }) {
  if (!access.practiceUntil || !access.endsAt) return null;
  const practicing = new Date(access.practiceUntil).getTime() > Date.now();
  return (
    <div
      role="note"
      className={`campus-rise mt-5 flex items-start gap-3 rounded-2xl border p-4 text-[15px] leading-relaxed ${
        practicing
          ? "border-slate-700 bg-slate-900/60 text-slate-300"
          : "border-amber-200/40 bg-amber-300/10 text-slate-200"
      }`}
    >
      <CalendarClock aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-200" />
      <p>
        {practicing ? (
          <>
            <strong className="font-semibold text-white">Tu periodo de práctica:</strong> hasta el{" "}
            {longDate.format(new Date(access.practiceUntil))}. Completa tus 12 clases y usa el Coach
            Interactivo y el Simulador. Después tienes acceso al campus para repasar hasta el{" "}
            {longDate.format(new Date(access.endsAt))}.
          </>
        ) : (
          <>
            <strong className="font-semibold text-white">Periodo de repaso:</strong> el campus está
            abierto para que repases hasta el {longDate.format(new Date(access.endsAt))}. El Coach
            Interactivo y el Simulador se cerraron al terminar tu periodo de práctica. Para seguir
            practicando, pregunta por el Club de Oratoria.
          </>
        )}
      </p>
    </div>
  );
}

export function SpacesHub({
  onOpen,
  locked,
  counts,
  access,
}: {
  onOpen: (space: SpaceId, tab?: string) => void;
  /** Spaces that wait for the first payment, with the reason shown on the card. */
  locked: Partial<Record<SpaceId, string>>;
  counts: Partial<Record<SpaceId, string>>;
  access?: Course["access"];
}) {
  const plan = todayPlan();
  const planCard = cards.find(({ id }) => id === plan.space)!;
  return (
    <section id="espacios-entrenamiento" aria-labelledby="espacios-titulo" className={shell}>
      <div className="campus-rise">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200/90">
          Tus espacios de entrenamiento
        </p>
        <h2 id="espacios-titulo" className="font-editorial mt-1 text-3xl text-white sm:text-4xl">
          Entrena más allá de la clase
        </h2>
        <p className="mt-2 max-w-3xl text-[15px] leading-relaxed text-slate-300">
          Estos espacios son tuyos durante tu curso y tu periodo de repaso. Lo que guardas aquí
          queda en tu cuenta.
        </p>
      </div>
      {access && <AccessDates access={access} />}
      {!locked[plan.space] && (
        <button
          type="button"
          onClick={() => onOpen(plan.space, plan.tab)}
          className="campus-rise group mt-6 flex w-full items-center gap-4 rounded-2xl border border-amber-200/40 bg-amber-300/10 p-4 text-left transition-colors hover:bg-amber-300/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 sm:p-5"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-amber-300 text-slate-950">
            <planCard.icon aria-hidden="true" className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-xs font-semibold uppercase tracking-[0.14em] text-amber-200">
              Sugerencia de hoy · {planCard.title}
            </span>
            <span className="mt-0.5 block text-[15px] text-white">{plan.text}</span>
          </span>
          <ArrowRight
            aria-hidden="true"
            className="size-5 shrink-0 text-amber-200 transition-transform group-hover:translate-x-1"
          />
        </button>
      )}
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {cards.map((card, position) => {
          const reason = locked[card.id];
          return (
            <li
              key={card.id}
              className="campus-rise"
              style={{ animationDelay: `${position * 70}ms` }}
            >
              <button
                type="button"
                disabled={!!reason}
                onClick={() => onOpen(card.id)}
                className="group relative flex h-full w-full flex-col overflow-hidden rounded-3xl border border-slate-700 bg-slate-950/80 p-6 text-left transition-all duration-300 hover:-translate-y-1 hover:border-amber-200/60 hover:shadow-[0_18px_50px_-20px_rgba(252,211,77,0.35)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:border-slate-700 disabled:hover:shadow-none"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-amber-300/5 blur-2xl transition-opacity group-hover:bg-amber-300/15"
                />
                <span className="flex items-center gap-3">
                  <span className="grid size-11 place-items-center rounded-2xl bg-amber-300/15 text-amber-200 ring-1 ring-amber-200/25">
                    {reason ? (
                      <Lock aria-hidden="true" className="size-5" />
                    ) : (
                      <card.icon aria-hidden="true" className="size-5" />
                    )}
                  </span>
                  <span className="font-editorial text-2xl text-white">{card.title}</span>
                </span>
                <span className="mt-3 text-[15px] text-slate-300">{card.tagline}</span>
                <span className="mt-4 flex flex-wrap gap-2">
                  {card.points.map((point) => (
                    <span
                      key={point}
                      className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300"
                    >
                      {point}
                    </span>
                  ))}
                </span>
                <span className="mt-auto flex items-center justify-between gap-3 pt-5 text-sm">
                  <span className="text-slate-400">{reason ?? counts[card.id] ?? ""}</span>
                  {!reason && (
                    <span className="inline-flex items-center gap-1 font-semibold text-amber-200">
                      Entrar
                      <ArrowRight
                        aria-hidden="true"
                        className="size-4 transition-transform group-hover:translate-x-1"
                      />
                    </span>
                  )}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* --------------------------------------------------------- Shared props */

type WorkspaceProps = {
  units: CourseUnit[];
  answers: Record<string, string>;
  onAnswer: (unitId: string, key: string, value: string) => void;
  preview: boolean;
  accountId: string;
  onDraftChange: (locked: boolean) => void;
  onOpenUnit?: (id: string) => void;
};

function Workspace({ unitId, ...props }: WorkspaceProps & { unitId: string }) {
  const unit = props.units.find(({ id }) => id === unitId);
  const kind = annexToolKind(unit);
  if (!unit || !kind)
    return (
      <p className="rounded-2xl border border-slate-700 bg-slate-950/70 p-6 text-slate-300">
        Esta herramienta se abre con tu primer pago, cuando se habilita tu clase 1.
      </p>
    );
  return (
    <div className="campus-rise rounded-3xl border border-slate-700/80 bg-gradient-to-br from-slate-900/90 to-slate-950 p-4 sm:p-8">
      <AnnexWorkspace
        key={unit.id}
        kind={kind}
        unit={unit}
        units={props.units}
        answers={props.answers}
        onAnswer={(key, value) => props.onAnswer(unit.id, key, value)}
        preview={props.preview}
        accountId={props.accountId}
        onDraftChange={props.onDraftChange}
        onOpenUnit={props.onOpenUnit}
      />
    </div>
  );
}

function useRememberedTab<T extends string>(key: string, initial: T | undefined, allowed: T[]) {
  const [tab, setTab] = useState<T>(() => {
    if (initial && allowed.includes(initial)) return initial;
    try {
      const stored = localStorage.getItem(key) as T | null;
      if (stored && allowed.includes(stored)) return stored;
    } catch {
      // Browser storage is optional.
    }
    return allowed[0];
  });
  const choose = (next: T) => {
    setTab(next);
    try {
      localStorage.setItem(key, next);
    } catch {
      // Browser storage is optional.
    }
  };
  return [tab, choose] as const;
}

/* --------------------------------------------------------- Voice studio */

const voiceTabs: { id: VoiceTab; label: string; goal: string; hint: string; icon: typeof Mic2 }[] =
  [
    {
      id: "voz",
      label: "Voz con presencia",
      goal: "Que me escuchen",
      hint: "Respiración, proyección, ritmo y pausas. Rutina diaria y reto de 21 días.",
      icon: AudioLines,
    },
    {
      id: "diccion",
      label: "Dicción",
      goal: "Que me entiendan",
      hint: "Calentamiento y trabalenguas por sonido, en tres vueltas de velocidad.",
      icon: Type,
    },
    {
      id: "teleprompter",
      label: "Teleprompter",
      goal: "Que no se note que leo",
      hint: "Lectura a cámara por niveles, con velocidad ajustable y grabación.",
      icon: MonitorPlay,
    },
  ];

export function VoiceStudio({ initialTab, ...props }: WorkspaceProps & { initialTab?: VoiceTab }) {
  const [tab, setTab] = useRememberedTab<VoiceTab>(
    `estudio-voz:${props.accountId}`,
    initialTab,
    voiceTabs.map(({ id }) => id),
  );
  const top = useRef<HTMLDivElement>(null);
  const choose = (next: VoiceTab) => {
    setTab(next);
    requestAnimationFrame(() =>
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };
  return (
    <section aria-label="Estudio de Voz" className={shell}>
      <SpaceHeader
        eyebrow="Espacio de entrenamiento"
        title="Estudio de Voz"
        icon={<Mic2 aria-hidden="true" className="size-6" />}
      >
        Tu voz se entrena como un músculo: pocos minutos, todos los días. Elige qué quieres mejorar
        hoy y entrena con cronómetro, grabación y autoevaluación.
      </SpaceHeader>
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        {voiceTabs.map((item) => {
          const on = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={on}
              onClick={() => choose(item.id)}
              className={`group rounded-2xl border p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
                on
                  ? "border-amber-300 bg-amber-300/10 shadow-[0_12px_40px_-22px_rgba(252,211,77,0.6)]"
                  : "border-slate-700 bg-slate-950/70 hover:-translate-y-0.5 hover:border-slate-500"
              }`}
            >
              <span className="flex items-center gap-2">
                <item.icon
                  aria-hidden="true"
                  className={`size-5 ${on ? "text-amber-200" : "text-slate-400"}`}
                />
                <span className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                  {item.goal}
                </span>
              </span>
              <span className="mt-2 block font-editorial text-xl text-white">{item.label}</span>
              <span className="mt-1 block text-sm text-slate-400">{item.hint}</span>
            </button>
          );
        })}
      </div>
      <div ref={top} className="mt-6 scroll-mt-4">
        <Workspace key={tab} unitId={voiceUnits[tab]} {...props} />
      </div>
    </section>
  );
}

/* ------------------------------------------------------ Repertoire space */

type RhetoricItem = { id: string; resource_id: string | null; text: string; note: string | null };

const repertoireTabs: { id: RepertoireTab; label: string; icon: typeof Quote }[] = [
  { id: "datos", label: "Datos", icon: ScrollText },
  { id: "frases", label: "Frases", icon: Quote },
  { id: "historias", label: "Historias", icon: BookMarked },
  { id: "retorica", label: "Recursos retóricos", icon: Sparkles },
];
const tabNames: Record<RepertoireTab, string> = {
  datos: "Dato",
  frases: "Frase",
  historias: "Historia",
  retorica: "Recurso retórico",
};
const challenges: Record<RepertoireTab, string> = {
  datos:
    "Abre una respuesta de 60 segundos con este dato: di primero la fuente y haz una pausa después de la cifra.",
  frases:
    "Usa esta frase como cierre de una respuesta de 60 segundos sobre un tema que te importe.",
  historias:
    "Cuenta esta historia en 60 segundos: situación, conflicto, cambio y la enseñanza al final.",
  retorica: "Construye una respuesta de 60 segundos que termine con esta frase.",
};

function copy(text: string) {
  void navigator.clipboard?.writeText(text).catch(() => {});
}

export function RepertoireSpace({
  initialTab,
  onOpenLab,
  ...props
}: WorkspaceProps & { initialTab?: RepertoireTab; onOpenLab: () => void }) {
  const [tab, setTab] = useRememberedTab<RepertoireTab>(
    `mi-repertorio:${props.accountId}`,
    initialTab,
    repertoireTabs.map(({ id }) => id),
  );
  const [query, setQuery] = useState("");
  const [rhetoric, setRhetoric] = useState<RhetoricItem[] | null>(null);
  const [rhetoricError, setRhetoricError] = useState("");
  const [surprise, setSurprise] = useState<Entry>();
  const [seconds, setSeconds] = useState(0);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    loadLabState()
      .then((state) => active && setRhetoric(state.repertoire))
      .catch((error: unknown) => {
        if (!active) return;
        setRhetoric([]);
        setRhetoricError(error instanceof Error ? error.message : "");
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = setTimeout(() => setSeconds((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  const entries = useMemo(() => {
    const own = repertoireEntries(props.answers);
    const lab: Entry[] = (rhetoric ?? []).map((item) => ({
      id: `r-${item.id}`,
      tab: "retorica",
      title: item.text,
      detail: item.note ?? "",
      text: `${item.text} ${item.note ?? ""}`,
    }));
    return [...own, ...lab];
  }, [props.answers, rhetoric]);
  const counts = repertoireTabs.map(({ id }) => entries.filter((entry) => entry.tab === id).length);
  const found = searchEntries(entries, query);

  const choose = (next: RepertoireTab) => {
    setTab(next);
    setQuery("");
    requestAnimationFrame(() =>
      top.current?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  };
  const draw = () => {
    if (!entries.length) return;
    const options = entries.filter((entry) => entry.id !== surprise?.id);
    const next = (options.length ? options : entries)[
      Math.floor(Math.random() * (options.length || entries.length))
    ];
    setSurprise(next);
    setSeconds(0);
  };
  const removeRhetoric = async (id: string) => {
    if (props.preview || !window.confirm("¿Quitar esta frase de tu repertorio?")) return;
    try {
      await labAction({ action: "repertoire-delete", id });
      setRhetoric((current) => (current ?? []).filter((item) => item.id !== id));
    } catch (error) {
      setRhetoricError(error instanceof Error ? error.message : "No se pudo quitar la frase.");
    }
  };
  const hasPlanner = !!props.onOpenUnit && props.units.some(({ id }) => id === "anexo-g");

  return (
    <section aria-label="Mi Repertorio" className={shell}>
      <SpaceHeader
        eyebrow="Espacio de entrenamiento"
        title="Mi Repertorio"
        icon={<BookMarked aria-hidden="true" className="size-6" />}
      >
        Quien comunica bien no improvisa sus mejores recursos: los colecciona. Aquí están tus datos,
        frases, historias y las frases que creaste en el Laboratorio de Retórica.
      </SpaceHeader>

      <div className="mt-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {repertoireTabs.map((item, index) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => choose(item.id)}
            className={`rounded-2xl border p-4 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
              tab === item.id
                ? "border-amber-300 bg-amber-300/10"
                : "border-slate-700 bg-slate-950/70 hover:-translate-y-0.5 hover:border-slate-500"
            }`}
          >
            <item.icon aria-hidden="true" className="size-5 text-amber-200" />
            <span className="mt-2 block text-3xl font-semibold tabular-nums text-white">
              {item.id === "retorica" && rhetoric === null ? "…" : counts[index]}
            </span>
            <span className="block text-sm text-slate-400">{item.label}</span>
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="rounded-2xl border border-slate-700 bg-slate-950/70 p-4">
          <label htmlFor="buscar-repertorio" className="text-sm font-semibold text-slate-200">
            Busca en todo tu repertorio
          </label>
          <div className="relative mt-2">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
            />
            <input
              id="buscar-repertorio"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Por tema, autor o palabra: liderazgo, familia, cambio…"
              className="h-11 w-full rounded-xl border border-slate-600 bg-slate-900 pl-9 pr-3 text-slate-50 placeholder:text-slate-500 focus:border-amber-200 focus:outline-none"
            />
          </div>
          {query.trim() && (
            <div className="mt-3" aria-live="polite">
              <p className="text-sm text-slate-400">
                {found.length === 1 ? "1 resultado" : `${found.length} resultados`}
              </p>
              <ul className="mt-2 max-h-80 space-y-2 overflow-y-auto pr-1">
                {found.map((entry) => (
                  <li
                    key={entry.id}
                    className="campus-rise flex items-start gap-3 rounded-xl border border-slate-700 bg-slate-900/80 p-3"
                  >
                    <span className="mt-0.5 shrink-0 rounded-full bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold text-amber-200">
                      {tabNames[entry.tab]}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] text-white">{entry.title}</span>
                      {entry.detail && (
                        <span className="block text-sm text-slate-400">{entry.detail}</span>
                      )}
                    </span>
                    <button
                      type="button"
                      aria-label="Copiar"
                      onClick={() => copy(entry.title)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <Copy aria-hidden="true" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => choose(entry.tab)}
                      className="shrink-0 rounded-lg px-2 py-1 text-xs font-semibold text-amber-200 hover:bg-slate-800"
                    >
                      Ver
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rounded-2xl border border-amber-200/30 bg-gradient-to-br from-amber-300/10 to-slate-950 p-4">
          <p className="flex items-center gap-2 text-sm font-semibold text-amber-100">
            <Dices aria-hidden="true" className="size-4" /> Sorpréndeme
          </p>
          {surprise ? (
            <div key={surprise.id} className="campus-rise mt-3">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-amber-200/80">
                {tabNames[surprise.tab]}
              </p>
              <p className="mt-1 text-[15px] text-white">{surprise.title}</p>
              <p className="mt-2 text-sm text-slate-300">{challenges[surprise.tab]}</p>
              <div className="mt-3 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSeconds(seconds > 0 ? 0 : 60)}
                  className="rounded-full bg-amber-300 px-4 py-1.5 text-sm font-semibold text-slate-950 hover:bg-amber-200"
                >
                  {seconds > 0 ? "Detener" : "Iniciar 60 s"}
                </button>
                {seconds > 0 && (
                  <span className="font-mono text-2xl tabular-nums text-white" aria-live="polite">
                    {seconds}
                  </span>
                )}
                <button
                  type="button"
                  onClick={draw}
                  className="ml-auto rounded-full border border-slate-600 px-3 py-1.5 text-sm text-slate-200 hover:border-amber-200"
                >
                  Otro
                </button>
              </div>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm text-slate-300">
                {entries.length
                  ? "Saca al azar un recurso de tu repertorio y úsalo en una respuesta de 60 segundos."
                  : "Cuando guardes tus primeros datos, frases o historias, aquí practicarás con ellos al azar."}
              </p>
              <button
                type="button"
                disabled={!entries.length}
                onClick={draw}
                className="mt-3 rounded-full bg-amber-300 px-4 py-1.5 text-sm font-semibold text-slate-950 hover:bg-amber-200 disabled:opacity-50"
              >
                Sacar un recurso
              </button>
            </>
          )}
          {hasPlanner && (
            <button
              type="button"
              onClick={() => props.onOpenUnit?.("anexo-g")}
              className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-amber-200 hover:underline"
            >
              Armar un discurso con mi repertorio
              <ArrowRight aria-hidden="true" className="size-4" />
            </button>
          )}
        </div>
      </div>

      <div
        className="mt-6 flex flex-wrap gap-2"
        role="tablist"
        aria-label="Bancos de mi repertorio"
      >
        {repertoireTabs.map((item) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={tab === item.id}
            onClick={() => choose(item.id)}
            className={tabClass(tab === item.id)}
          >
            <item.icon aria-hidden="true" className="size-4" />
            {item.label}
          </button>
        ))}
      </div>
      <div ref={top} className="mt-5 scroll-mt-4">
        {tab === "retorica" ? (
          <div className="campus-rise rounded-3xl border border-slate-700/80 bg-slate-950/80 p-5 sm:p-8">
            <h3 className="font-editorial text-2xl text-white">Frases de recursos retóricos</h3>
            <p className="mt-1 text-sm text-slate-400">
              Las frases que guardas en el Laboratorio de Retórica aparecen aquí para usarlas en tus
              discursos.
            </p>
            {rhetoricError && <p className="mt-4 text-sm text-amber-200">{rhetoricError}</p>}
            {rhetoric === null ? (
              <p className="mt-4 text-slate-400">Cargando tus frases…</p>
            ) : rhetoric.length === 0 ? (
              <p className="mt-4 text-slate-300">
                Todavía no guardas frases del Laboratorio. En cada recurso, la etapa «Construye» te
                deja guardar la frase que creaste.
              </p>
            ) : (
              <ul className="mt-4 grid gap-3 md:grid-cols-2">
                {rhetoric.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-start gap-3 rounded-2xl border border-slate-700 bg-slate-900/80 p-4"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[15px] text-white">{item.text}</span>
                      {item.note && (
                        <span className="mt-1 block text-sm text-slate-400">{item.note}</span>
                      )}
                    </span>
                    <button
                      type="button"
                      aria-label="Copiar"
                      onClick={() => copy(item.text)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      <Copy aria-hidden="true" className="size-4" />
                    </button>
                    {!props.preview && (
                      <button
                        type="button"
                        aria-label="Quitar"
                        onClick={() => void removeRhetoric(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-rose-300"
                      >
                        <Trash2 aria-hidden="true" className="size-4" />
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
            <button
              type="button"
              onClick={onOpenLab}
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-300 px-5 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200"
            >
              <Sparkles aria-hidden="true" className="size-4" /> Ir al Laboratorio de Retórica
            </button>
          </div>
        ) : (
          <Workspace key={tab} unitId={bankUnits[tab].unit} {...props} />
        )}
      </div>
    </section>
  );
}
