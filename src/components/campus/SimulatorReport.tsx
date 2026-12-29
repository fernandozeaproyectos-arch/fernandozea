import { MessageSquareQuote, Target, ThumbsUp, TrendingUp } from "lucide-react";
import type { SimulatorReport } from "@/lib/simulator";

/** The report of one conversation, shown the same way to the student and to the administration. */
export function SimulatorReportCard({ report }: { report: SimulatorReport }) {
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-200/90">
            {report.role} · {report.answers} {report.answers === 1 ? "respuesta" : "respuestas"}
          </p>
          <h3 className="font-editorial mt-1 text-2xl text-white">{report.title}</h3>
        </div>
        <p className="text-right">
          <span className="font-editorial text-4xl text-amber-200">
            {report.average.toFixed(1)}
          </span>
          <span className="text-sm text-slate-400"> / 5 promedio</span>
        </p>
      </div>
      <p className="text-[15px] leading-relaxed text-slate-200">{report.summary}</p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {report.criteria.map((item) => (
          <li key={item.name} className="rounded-2xl border border-slate-700 bg-slate-900/60 p-4">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-semibold text-white">{item.name}</p>
              <p className="shrink-0 text-sm font-semibold text-amber-200">{item.score} / 5</p>
            </div>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-800"
              role="img"
              aria-label={`${item.score} de 5`}
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-amber-400 to-amber-200"
                style={{ width: `${(item.score / 5) * 100}%` }}
              />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-slate-300">{item.comment}</p>
          </li>
        ))}
      </ul>
      {report.strong.length > 0 && (
        <section className="rounded-2xl border border-emerald-400/30 bg-emerald-400/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-emerald-200">
            <ThumbsUp aria-hidden="true" className="size-4" /> Frases que funcionaron
          </h4>
          <ul className="mt-2 space-y-1.5">
            {report.strong.map((quote) => (
              <li key={quote} className="text-[15px] italic text-slate-100">
                “{quote}”
              </li>
            ))}
          </ul>
        </section>
      )}
      {report.improve.length > 0 && (
        <section className="rounded-2xl border border-sky-400/30 bg-sky-400/5 p-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-sky-200">
            <TrendingUp aria-hidden="true" className="size-4" /> Cómo decirlo mejor
          </h4>
          <ul className="mt-2 space-y-3">
            {report.improve.map((item) => (
              <li key={item.quote} className="text-[15px]">
                <p className="flex gap-2 text-slate-400">
                  <MessageSquareQuote aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
                  <span className="italic">“{item.quote}”</span>
                </p>
                <p className="mt-1 pl-6 text-slate-100">{item.better}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="flex gap-3 rounded-2xl border border-amber-200/40 bg-amber-300/10 p-4">
        <Target aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber-200" />
        <div>
          <h4 className="text-sm font-semibold uppercase tracking-[0.12em] text-amber-200">
            Tu reto para la próxima práctica
          </h4>
          <p className="mt-1 text-[15px] text-white">{report.nextChallenge}</p>
        </div>
      </section>
      <p className="text-xs leading-relaxed text-slate-500">
        El reporte evalúa el contenido y la estructura de lo que dijiste. No califica tu tono, tu
        voz ni tu lenguaje corporal: eso lo trabajas con tu instructor.
      </p>
    </div>
  );
}
