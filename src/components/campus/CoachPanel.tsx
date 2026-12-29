import { useEffect, useId, useRef, useState } from "react";
import { BrainCircuit, Gauge, MessageSquareQuote, PauseCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CoachHistoryItem, CoachReport, CoachStatus } from "@/lib/campus-coach";
import { CoachAudioError, prepareCoachAudio } from "@/lib/coach-audio";
import { analyzeTake, loadCoach } from "@/lib/coach-client";

const paceText: Record<CoachReport["pace"], string> = {
  lento: "Ritmo pausado",
  adecuado: "Ritmo adecuado",
  rápido: "Ritmo acelerado",
};

function seconds(value: number) {
  const total = Math.round(value);
  return total >= 60
    ? `${Math.floor(total / 60)} min ${String(total % 60).padStart(2, "0")} s`
    : `${total} s`;
}

function dateLabel(value: string) {
  return new Date(value).toLocaleDateString("es-MX", { day: "numeric", month: "long" });
}

/** Analyzes any practice take on request, with explicit consent for each analysis. */
export function CoachPanel({
  take,
  lesson,
  prompt,
}: {
  take: Blob;
  lesson?: number;
  prompt?: string;
}) {
  const consentId = useId();
  const [status, setStatus] = useState<CoachStatus | null>();
  const [history, setHistory] = useState<CoachHistoryItem[]>([]);
  const [consent, setConsent] = useState(false);
  const [phase, setPhase] = useState<"idle" | "preparing" | "analyzing">("idle");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ report: CoachReport; transcript: string }>();
  const mounted = useRef(true);

  useEffect(() => {
    mounted.current = true;
    void loadCoach()
      .then((data) => {
        if (!mounted.current) return;
        setStatus(data.status);
        setHistory(data.history);
      })
      .catch((reason: unknown) => {
        if (mounted.current) {
          setStatus(null);
          setError(reason instanceof Error ? reason.message : "No se pudo cargar el Coach.");
        }
      });
    return () => {
      mounted.current = false;
    };
  }, []);

  // A new take starts a new analysis and needs a new authorization.
  useEffect(() => {
    setResult(undefined);
    setConsent(false);
  }, [take]);

  const remaining = status ? Math.max(0, status.monthly_limit - status.used) : 0;

  async function analyze() {
    if (!consent || phase !== "idle") return;
    setError("");
    setPhase("preparing");
    try {
      const audio = await prepareCoachAudio(take);
      if (!mounted.current) return;
      setPhase("analyzing");
      const { wavBase64, ...summary } = audio;
      const response = await analyzeTake({
        consent: true,
        lesson: lesson ?? null,
        prompt: prompt?.slice(0, 500) ?? null,
        ...summary,
        wavBase64,
      });
      if (!mounted.current) return;
      setResult(response);
      setStatus((current) => (current ? { ...current, used: current.used + 1 } : current));
      setHistory((current) => [
        {
          id: response.id,
          lesson: lesson ?? null,
          prompt: prompt ?? null,
          completed_at: new Date().toISOString(),
          report: response.report,
        },
        ...current,
      ]);
    } catch (reason) {
      if (mounted.current)
        setError(
          reason instanceof CoachAudioError || reason instanceof Error
            ? reason.message
            : "No se pudo analizar la toma.",
        );
    } finally {
      if (mounted.current) {
        setPhase("idle");
        setConsent(false);
      }
    }
  }

  return (
    <section
      aria-labelledby={`${consentId}-title`}
      className="campus-rise space-y-5 rounded-2xl border border-cyan-200/25 bg-gradient-to-b from-slate-900 to-slate-950 p-5 text-white shadow-xl sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3
            id={`${consentId}-title`}
            className="flex items-center gap-2 font-editorial text-xl font-semibold"
          >
            <BrainCircuit aria-hidden="true" className="size-5 text-cyan-200" />
            Coach Interactivo del Método Fernando Zea
          </h3>
          <p className="text-sm text-slate-300">
            Analiza tu ritmo, tus pausas, tus muletillas, tu mensaje y tu estructura antes de clase.
          </p>
        </div>
        {status && (
          <p className="rounded-full border border-slate-600 px-3 py-1 text-sm text-slate-200">
            {remaining} de {status.monthly_limit} análisis disponibles este mes
          </p>
        )}
      </div>

      {!result && status && remaining > 0 && (
        <div className="space-y-3">
          <label htmlFor={consentId} className="flex items-start gap-3 text-sm text-slate-200">
            <input
              id={consentId}
              type="checkbox"
              checked={consent}
              disabled={phase !== "idle"}
              onChange={(event) => setConsent(event.currentTarget.checked)}
              className="mt-1 size-4 shrink-0 accent-cyan-200"
            />
            <span>
              Autorizo que el audio de esta toma se analice con inteligencia artificial. El audio no
              se guarda: solo el reporte queda en mi cuenta.
            </span>
          </label>
          <Button
            disabled={!consent || phase !== "idle"}
            className="bg-cyan-200 text-slate-950 hover:bg-cyan-100"
            onClick={() => void analyze()}
          >
            <Sparkles aria-hidden="true" />
            {phase === "preparing"
              ? "Preparando el audio…"
              : phase === "analyzing"
                ? "Analizando tu toma…"
                : "Analizar esta toma"}
          </Button>
          {phase === "analyzing" && (
            <p role="status" className="text-sm text-slate-300">
              El análisis tarda hasta un minuto. No cierres esta página.
            </p>
          )}
        </div>
      )}
      {!result && status && remaining === 0 && (
        <p className="text-sm text-amber-200">
          Ya usaste los análisis de este mes. Se renuevan el{" "}
          {new Date(status.resets_at).toLocaleDateString("es-MX", {
            day: "numeric",
            month: "long",
          })}
          .
        </p>
      )}
      {status === undefined && !error && (
        <p role="status" className="text-sm text-slate-300">
          Cargando el Coach…
        </p>
      )}
      {error && (
        <p role="alert" className="text-sm text-amber-200">
          {error}
        </p>
      )}
      {result && <CoachReportView report={result.report} transcript={result.transcript} />}
      {history.length > (result ? 1 : 0) && (
        <details className="rounded-xl border border-slate-700 p-3">
          <summary className="cursor-pointer text-sm font-medium text-cyan-100">
            Análisis anteriores
          </summary>
          <div className="mt-3 space-y-3">
            {history.slice(result ? 1 : 0, 12).map((item) => (
              <details key={item.id} className="rounded-lg bg-slate-900/70 p-3">
                <summary className="cursor-pointer text-sm">
                  {dateLabel(item.completed_at)}
                  {item.lesson ? ` · Clase ${item.lesson}` : ""} · {item.report.wordsPerMinute} ppm
                  · {item.report.fillerTotal} muletillas
                  {item.prompt && <span className="block text-slate-400">{item.prompt}</span>}
                </summary>
                <div className="mt-3">
                  <CoachReportView report={item.report} />
                </div>
              </details>
            ))}
          </div>
        </details>
      )}
    </section>
  );
}

function Score({ value }: { value: number }) {
  return (
    <span aria-label={`${value} de 5`} className="font-mono text-cyan-200">
      {"●".repeat(value)}
      <span className="text-slate-600">{"●".repeat(5 - value)}</span>
    </span>
  );
}

export function CoachReportView({
  report,
  transcript,
}: {
  report: CoachReport;
  transcript?: string;
}) {
  const metrics = [
    {
      icon: Gauge,
      label: "Ritmo",
      value: `${report.wordsPerMinute} palabras/min`,
      detail: `${paceText[report.pace]} · referencia: 110 a 170`,
    },
    {
      icon: MessageSquareQuote,
      label: "Muletillas",
      value: `${report.fillerTotal}`,
      detail:
        report.fillerTotal === 0
          ? "No se detectaron"
          : `${report.fillersPerMinute} por minuto · ${report.fillers
              .slice(0, 4)
              .map(({ word, count }) => `“${word}” ×${count}`)
              .join(", ")}`,
    },
    {
      icon: PauseCircle,
      label: "Pausas",
      value: `${report.pauses}`,
      detail: `${report.longPauses} de más de 2 s · la más larga: ${report.longestPause} s`,
    },
  ];
  const parts = [
    ["Apertura", report.structure.opening],
    ["Desarrollo", report.structure.development],
    ["Cierre", report.structure.closing],
  ] as const;
  return (
    <div className="space-y-4 text-sm">
      <p className="text-slate-300">
        Duración {seconds(report.durationSeconds)} · {report.words} palabras
      </p>
      <dl className="grid gap-3 sm:grid-cols-3">
        {metrics.map(({ icon: Icon, label, value, detail }) => (
          <div
            key={label}
            className="space-y-1 rounded-xl border border-slate-700 bg-slate-950/60 p-4"
          >
            <dt className="flex items-center gap-2 text-slate-300">
              <Icon aria-hidden="true" className="size-4 text-cyan-200" />
              {label}
            </dt>
            <dd className="font-editorial text-3xl font-semibold tabular-nums text-white">
              {value}
            </dd>
            <dd className="text-slate-300">{detail}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1 rounded-xl border border-slate-700 p-3">
        <p className="flex flex-wrap items-center justify-between gap-2 font-medium text-white">
          Mensaje central <Score value={report.centralMessage.clarity} />
        </p>
        <p className="text-cyan-100">“{report.centralMessage.summary}”</p>
        <p className="text-slate-300">{report.centralMessage.comment}</p>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {parts.map(([label, part]) => (
          <div key={label} className="space-y-1 rounded-xl border border-slate-700 p-3">
            <p className="flex items-center justify-between gap-2 font-medium text-white">
              {label} <Score value={part.score} />
            </p>
            <p className="text-slate-300">{part.comment}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-2 rounded-xl border border-emerald-300/30 p-3">
          <p className="font-medium text-emerald-200">Fortalezas</p>
          <ul className="list-disc space-y-1 pl-5 text-slate-200">
            {report.strengths.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div className="space-y-2 rounded-xl border border-amber-300/30 p-3">
          <p className="font-medium text-amber-200">Para tu siguiente toma</p>
          <ul className="list-disc space-y-1 pl-5 text-slate-200">
            {report.improvements.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>
      {transcript && (
        <details className="rounded-xl border border-slate-700 p-3">
          <summary className="cursor-pointer font-medium text-white">
            Ver transcripción (no se guarda)
          </summary>
          <p className="mt-2 whitespace-pre-wrap text-slate-300">{transcript}</p>
        </details>
      )}
      <p className="text-xs text-slate-400">
        El Coach es una herramienta de práctica con inteligencia artificial y puede equivocarse. No
        sustituye la evaluación de tu instructor.
      </p>
    </div>
  );
}
