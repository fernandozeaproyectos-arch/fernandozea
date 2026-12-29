import { PlayCircle } from "lucide-react";
import { asClock, type LabAnalysis } from "@/lib/campus-lab";

const basisNote: Record<LabAnalysis["basis"], string> = {
  video: "Análisis elaborado por la Academia a partir del video.",
  transcript:
    "Análisis elaborado por la Academia a partir de la transcripción: no evalúa el lenguaje corporal.",
  manual: "Análisis elaborado por la Academia.",
};

/** The academy's published professional analysis of a Laboratorio video. */
export function LabAnalysisView({
  analysis,
  onSeek,
}: {
  analysis: LabAnalysis;
  onSeek: (seconds: number) => void;
}) {
  return (
    <section
      aria-labelledby="lab-analysis-title"
      className="space-y-6 rounded-2xl border border-amber-200/20 bg-gradient-to-b from-slate-900 to-slate-950 p-5 sm:p-7"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200">
          Análisis profesional
        </p>
        <h3
          id="lab-analysis-title"
          className="font-editorial text-2xl font-semibold leading-snug text-white sm:text-[1.9rem]"
        >
          {analysis.verdict}
        </h3>
        {analysis.summary && (
          <p className="max-w-[68ch] whitespace-pre-wrap break-words leading-relaxed text-slate-300">
            {analysis.summary}
          </p>
        )}
      </div>

      {analysis.scores.length > 0 && (
        <div className="space-y-3">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Evaluación por criterio
          </h4>
          <ul className="space-y-3">
            {analysis.scores.map(({ criterion, score, comment }) => (
              <li key={criterion} className="space-y-1">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="font-medium">{criterion}</span>
                  <span className="tabular-nums text-slate-400">{score} de 5</span>
                </div>
                <div
                  className="h-2 overflow-hidden rounded-full bg-border"
                  role="img"
                  aria-label={`${criterion}: ${score} de 5`}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-amber-200 to-amber-400"
                    style={{ width: `${score * 20}%` }}
                  />
                </div>
                {comment && <p className="text-sm text-slate-400">{comment}</p>}
              </li>
            ))}
          </ul>
        </div>
      )}

      {analysis.moments.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Momentos clave
          </h4>
          <ol className="space-y-2">
            {analysis.moments.map(({ seconds, kind, note }) => (
              <li key={`${seconds}-${note}`} className="flex gap-3">
                <button
                  type="button"
                  onClick={() => onSeek(seconds)}
                  className="inline-flex min-h-9 shrink-0 items-center gap-1 rounded-full border border-slate-600 bg-slate-900 px-3 text-sm tabular-nums text-slate-100 hover:border-amber-200"
                  aria-label={`Ver desde ${asClock(seconds)}`}
                >
                  <PlayCircle aria-hidden="true" className="size-4" />
                  {asClock(seconds)}
                </button>
                <p className="text-sm">
                  <span
                    className={
                      kind === "fortaleza"
                        ? "font-semibold text-emerald-300"
                        : "font-semibold text-amber-300"
                    }
                  >
                    {kind === "fortaleza" ? "Fortaleza. " : "Para mejorar. "}
                  </span>
                  {note}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      {(analysis.imitate.length > 0 || analysis.avoid.length > 0) && (
        <div className="grid gap-4 sm:grid-cols-2">
          {analysis.imitate.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Lo que puedes imitar
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {analysis.imitate.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
          {analysis.avoid.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
                Lo que conviene evitar
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                {analysis.avoid.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {analysis.exercise && (
        <div className="rounded-lg border border-gold/40 p-4">
          <h4 className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-400">
            Ejercicio para practicar
          </h4>
          <p className="mt-1 whitespace-pre-wrap break-words text-sm">{analysis.exercise}</p>
        </div>
      )}

      <p className="text-xs text-slate-400">{basisNote[analysis.basis]}</p>
    </section>
  );
}
