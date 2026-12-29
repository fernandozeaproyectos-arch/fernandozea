import { ArrowDownRight, ArrowUpRight, Award, Clock3, Minus, Sparkles, Target } from "lucide-react";
import type { Dictamen } from "@/lib/final-exam";

type Theme = "campus" | "admin";

const tone: Record<Theme, Record<string, string>> = {
  campus: {
    card: "rounded-2xl border border-slate-700/70 bg-slate-900/60 p-5",
    muted: "text-slate-400",
    body: "text-slate-200",
    strong: "text-white",
    track: "bg-slate-700",
    eyebrow: "text-sky-200",
  },
  admin: {
    card: "rounded-xl border border-border bg-card p-4",
    muted: "text-muted-foreground",
    body: "text-foreground",
    strong: "text-foreground",
    track: "bg-muted",
    eyebrow: "text-primary",
  },
};

function clock(value: number) {
  const total = Math.round(value);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

function Change({
  before,
  after,
  lowerIsBetter,
  unit,
  theme,
}: {
  before: number;
  after: number;
  lowerIsBetter: boolean;
  unit: string;
  theme: Theme;
}) {
  const better = lowerIsBetter ? after < before : after > before;
  const same = Math.abs(after - before) < 0.05;
  const Icon = same ? Minus : after > before ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs ${same ? tone[theme].muted : better ? "text-emerald-500" : "text-amber-500"}`}
    >
      <Icon aria-hidden="true" className="size-3.5" />
      Clase 1: {before} {unit}
    </span>
  );
}

export function FinalDictamen({
  dictamen,
  theme = "campus",
  approvedAt,
  onSeek,
  draft = false,
}: {
  dictamen: Dictamen;
  theme?: Theme;
  approvedAt?: string | null;
  /** Jumps the instructor's video player to a moment. */
  onSeek?: (seconds: number) => void;
  draft?: boolean;
}) {
  const t = tone[theme];
  const base = dictamen.baseline;
  const hasMetrics = dictamen.words > 0;
  return (
    <article className="space-y-5">
      <header
        className={`${t.card} flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:gap-5 ${theme === "campus" ? "bg-gradient-to-br from-slate-900 to-slate-950" : ""}`}
      >
        <div
          className="grid size-24 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(${dictamen.meetsDiploma ? "#6ee7b7" : "#fcd34d"} ${(dictamen.average / 5) * 360}deg, rgb(100 116 139 / 0.35) 0deg)`,
          }}
          aria-hidden="true"
        >
          <span
            className={`grid size-[5.2rem] place-items-center rounded-full font-editorial text-2xl font-semibold ${theme === "campus" ? "bg-slate-950 text-white" : "bg-card text-foreground"}`}
          >
            {dictamen.average.toFixed(1)}
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className={`text-xs font-semibold uppercase tracking-[0.16em] ${t.eyebrow}`}>
            {draft ? "Borrador del Coach Interactivo" : "Dictamen del examen final"}
          </p>
          <p className={`font-editorial text-2xl font-semibold sm:text-3xl ${t.strong}`}>
            Promedio {dictamen.average.toFixed(1)} de 5
          </p>
          <p className={`text-sm ${t.muted}`}>
            {[dictamen.course, dictamen.durationSeconds ? clock(dictamen.durationSeconds) : ""]
              .filter(Boolean)
              .join(" · ")}
          </p>
          <p
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${dictamen.meetsDiploma ? "bg-emerald-400/15 text-emerald-500" : "bg-amber-400/15 text-amber-500"}`}
          >
            <Award aria-hidden="true" className="size-3.5" />
            {dictamen.meetsDiploma
              ? "Cumple el nivel del diploma (promedio de 3.5 o más, ningún criterio debajo de 3)"
              : "Todavía no alcanza el nivel del diploma (promedio de 3.5, ningún criterio debajo de 3)"}
          </p>
        </div>
      </header>

      <section className={t.card} aria-labelledby="dictamen-rubrica">
        <h4 id="dictamen-rubrica" className={`mb-4 font-semibold ${t.strong}`}>
          Rúbrica
        </h4>
        <ol className="space-y-4">
          {dictamen.criteria.map((item) => (
            <li key={item.criterion} className="space-y-1.5">
              <div className="flex items-center justify-between gap-3">
                <span className={`font-medium ${t.strong}`}>{item.criterion}</span>
                <span className={`text-sm font-semibold ${t.strong}`}>{item.score}/5</span>
              </div>
              <div className={`h-1.5 overflow-hidden rounded-full ${t.track}`} aria-hidden="true">
                <span
                  className={`block h-full rounded-full ${item.score >= 4 ? "bg-emerald-400" : item.score === 3 ? "bg-sky-400" : "bg-amber-400"}`}
                  style={{ width: `${item.score * 20}%` }}
                />
              </div>
              {item.evidence && (
                <p className={`text-sm italic ${t.muted}`}>
                  “{item.evidence.replace(/^"|"$/g, "")}”
                </p>
              )}
              {item.comment && <p className={`text-sm ${t.body}`}>{item.comment}</p>}
            </li>
          ))}
        </ol>
      </section>

      {hasMetrics && (
        <section className="grid gap-3 sm:grid-cols-3" aria-label="Medidas de tu exposición">
          <div className={t.card}>
            <p className={`text-xs uppercase tracking-wider ${t.muted}`}>Ritmo</p>
            <p className={`font-editorial text-3xl font-semibold ${t.strong}`}>
              {dictamen.wordsPerMinute}
            </p>
            <p className={`text-xs ${t.muted}`}>palabras por minuto · {dictamen.pace}</p>
            {base && (
              <Change
                before={base.wordsPerMinute}
                after={dictamen.wordsPerMinute}
                lowerIsBetter={base.wordsPerMinute > 160}
                unit="ppm"
                theme={theme}
              />
            )}
          </div>
          <div className={t.card}>
            <p className={`text-xs uppercase tracking-wider ${t.muted}`}>Muletillas</p>
            <p className={`font-editorial text-3xl font-semibold ${t.strong}`}>
              {dictamen.fillersPerMinute}
            </p>
            <p className={`text-xs ${t.muted}`}>
              por minuto · {dictamen.fillerTotal} en total
              {dictamen.fillers[0] ? ` · la más frecuente: “${dictamen.fillers[0].word}”` : ""}
            </p>
            {base && (
              <Change
                before={base.fillersPerMinute}
                after={dictamen.fillersPerMinute}
                lowerIsBetter
                unit="por min"
                theme={theme}
              />
            )}
          </div>
          <div className={t.card}>
            <p className={`text-xs uppercase tracking-wider ${t.muted}`}>Pausas</p>
            <p className={`font-editorial text-3xl font-semibold ${t.strong}`}>{dictamen.pauses}</p>
            <p className={`text-xs ${t.muted}`}>
              {dictamen.longPauses} largas · la mayor de {dictamen.longestPause} s
            </p>
          </div>
        </section>
      )}

      {dictamen.moments.length > 0 && (
        <section className={t.card} aria-labelledby="dictamen-momentos">
          <h4 id="dictamen-momentos" className={`mb-3 font-semibold ${t.strong}`}>
            Momentos clave
          </h4>
          <ol className="space-y-2">
            {dictamen.moments.map((moment, index) => {
              const [minutes, rest] = moment.time.split(":").map(Number);
              const time = (
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${moment.kind === "acierto" ? "bg-emerald-400/15 text-emerald-500" : "bg-amber-400/15 text-amber-500"}`}
                >
                  <Clock3 aria-hidden="true" className="size-3" />
                  {moment.time}
                </span>
              );
              return (
                <li key={index} className={`flex items-start gap-3 text-sm ${t.body}`}>
                  {onSeek ? (
                    <button
                      type="button"
                      onClick={() => onSeek(minutes * 60 + rest)}
                      aria-label={`Ir al minuto ${moment.time}`}
                    >
                      {time}
                    </button>
                  ) : (
                    time
                  )}
                  <span>
                    <span className="sr-only">
                      {moment.kind === "acierto" ? "Acierto: " : "Para mejorar: "}
                    </span>
                    {moment.note}
                  </span>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {(dictamen.strengths.length > 0 || dictamen.improvements.length > 0) && (
        <section className="grid gap-3 sm:grid-cols-2">
          <div className={t.card}>
            <h4 className={`mb-2 flex items-center gap-2 font-semibold ${t.strong}`}>
              <Sparkles aria-hidden="true" className="size-4 text-emerald-500" /> Fortalezas
            </h4>
            <ul className={`list-disc space-y-1.5 pl-5 text-sm ${t.body}`}>
              {dictamen.strengths.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className={t.card}>
            <h4 className={`mb-2 flex items-center gap-2 font-semibold ${t.strong}`}>
              <Target aria-hidden="true" className="size-4 text-amber-500" /> Tu siguiente nivel
            </h4>
            <ul className={`list-disc space-y-1.5 pl-5 text-sm ${t.body}`}>
              {dictamen.improvements.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {dictamen.centralMessage.summary && (
        <section className={t.card}>
          <h4 className={`mb-1 font-semibold ${t.strong}`}>Tu mensaje central</h4>
          <p className={`text-sm ${t.body}`}>“{dictamen.centralMessage.summary}”</p>
          {dictamen.centralMessage.comment && (
            <p className={`mt-1 text-sm ${t.muted}`}>{dictamen.centralMessage.comment}</p>
          )}
        </section>
      )}

      {dictamen.summary && (
        <section className={t.card}>
          <h4 className={`mb-2 font-semibold ${t.strong}`}>
            {draft ? "Resumen propuesto para la persona" : "Comentario de tu instructor"}
          </h4>
          <div className={`space-y-2 text-sm leading-relaxed ${t.body}`}>
            {dictamen.summary.split(/\n{2,}/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>
        </section>
      )}

      {approvedAt && (
        <p className={`text-xs ${t.muted}`}>
          Preparado con el Coach Interactivo; revisado y aprobado por tu instructor el{" "}
          {new Date(approvedAt).toLocaleDateString("es-MX", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
          .
        </p>
      )}
    </article>
  );
}
