import { useMemo, useState } from "react";
import { ArrowRight, Check, ClipboardCheck, RotateCcw, TrendingUp, X } from "lucide-react";
import type { CourseExam, CourseQuiz, ExamKind } from "./course-fields";

/** What an exam stores in the student's answers: the first attempt and the latest one. */
export type ExamResult = {
  score: number;
  total: number;
  /** For the final exam: the score on the diagnostic's questions, to compare with day one. */
  shared?: { score: number; total: number };
  at: string;
};
export type ExamRecord = { first: ExamResult; last: ExamResult };

export function readExamRecord(value: string | undefined): ExamRecord | null {
  if (!value) return null;
  try {
    const data = JSON.parse(value) as ExamRecord;
    return typeof data?.first?.score === "number" && typeof data?.last?.score === "number"
      ? data
      : null;
  } catch {
    return null;
  }
}

const labels: Record<ExamKind, string> = {
  diagnostico: "Evaluación diagnóstica",
  mitad: "Evaluación de mitad de curso",
  final: "Evaluación final",
};

type Item = {
  quiz: CourseQuiz;
  /** Options in the order shown; each keeps its original letter, which is what is scored. */
  options: CourseQuiz["options"];
  shared: boolean;
};

function shuffle<T>(items: T[]): T[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}

const shownLetter = (position: number) => "ABCD"[position] ?? String(position + 1);

export function ExamSlide({
  exam,
  saved,
  diagnostic,
  diagnosticRecord,
  onSave,
}: {
  exam: CourseExam;
  saved: ExamRecord | null;
  /** The diagnostic's questions: the final exam asks them again to measure the change. */
  diagnostic?: CourseQuiz[];
  diagnosticRecord?: ExamRecord | null;
  onSave: (record: ExamRecord) => void;
}) {
  const [attempt, setAttempt] = useState(0);
  const items = useMemo<Item[]>(() => {
    const shared = exam.kind === "final" ? (diagnostic ?? []) : [];
    const all = [
      ...shared.map((quiz) => ({ quiz, shared: true })),
      ...exam.questions.map((quiz) => ({ quiz, shared: false })),
    ];
    return shuffle(all).map((item) => ({ ...item, options: shuffle(item.quiz.options) }));
    // A new attempt reshuffles questions and options.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [exam, diagnostic, attempt]);
  const [stage, setStage] = useState<"intro" | "questions" | "results">(
    saved ? "results" : "intro",
  );
  const [position, setPosition] = useState(0);
  const [choices, setChoices] = useState<string[]>([]);
  const [result, setResult] = useState<ExamResult | null>(saved?.last ?? null);
  const showReview = choices.length === items.length;

  function finish(final: string[]) {
    const score = items.filter((item, index) => final[index] === item.quiz.answer).length;
    const sharedItems = items.filter((item) => item.shared);
    const next: ExamResult = {
      score,
      total: items.length,
      at: new Date().toISOString(),
      ...(sharedItems.length
        ? {
            shared: {
              score: items.filter((item, index) => item.shared && final[index] === item.quiz.answer)
                .length,
              total: sharedItems.length,
            },
          }
        : {}),
    };
    setResult(next);
    onSave({ first: saved?.first ?? next, last: next });
    setStage("results");
  }

  if (stage === "intro")
    return (
      <div className="campus-rise mx-auto max-w-2xl space-y-6 py-2 text-center">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-sky-200 to-sky-400 text-slate-950 shadow-lg shadow-sky-500/20">
          <ClipboardCheck aria-hidden="true" className="size-8" />
        </span>
        <div className="space-y-3">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
            {labels[exam.kind]}
          </p>
          <h3 className="font-editorial text-3xl font-semibold text-white sm:text-4xl">
            {items.length} preguntas
          </h3>
          {exam.intro && (
            <p className="mx-auto max-w-[56ch] text-base leading-relaxed text-slate-300 sm:text-lg">
              {exam.intro.replace(/\*\*/g, "")}
            </p>
          )}
          <p className="text-sm text-slate-400">
            Las respuestas y las explicaciones aparecen al final. Puedes repetirlo cuando quieras.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setStage("questions")}
          className="inline-flex h-12 items-center gap-2 rounded-full bg-gradient-to-r from-sky-200 to-sky-400 px-7 text-base font-semibold text-slate-950 shadow-lg shadow-sky-500/20 transition hover:brightness-110"
        >
          Comenzar <ArrowRight aria-hidden="true" className="size-4" />
        </button>
      </div>
    );

  if (stage === "questions") {
    const item = items[position];
    const choice = choices[position];
    return (
      <fieldset className="space-y-5">
        <legend className="sr-only">{item.quiz.question.replace(/\*\*/g, "")}</legend>
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm font-semibold uppercase tracking-[0.08em] text-sky-300">
            Pregunta {position + 1} de {items.length}
          </p>
          <div
            className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-700 sm:w-40"
            aria-hidden="true"
          >
            <span
              className="block h-full rounded-full bg-gradient-to-r from-sky-200 to-sky-400 transition-[width] duration-300"
              style={{ width: `${((position + 1) / items.length) * 100}%` }}
            />
          </div>
        </div>
        <p
          aria-hidden="true"
          className="font-editorial text-2xl font-semibold leading-snug text-white sm:text-[1.9rem]"
        >
          {item.quiz.question.replace(/\*\*/g, "")}
        </p>
        <div className="grid gap-2 sm:gap-3">
          {item.options.map((option, index) => {
            const chosen = choice === option.letter;
            return (
              <button
                key={option.letter}
                type="button"
                aria-pressed={chosen}
                onClick={() =>
                  setChoices((current) => {
                    const next = [...current];
                    next[position] = option.letter;
                    return next;
                  })
                }
                className={`flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-left text-base text-white transition sm:text-lg ${chosen ? "border-sky-300 bg-sky-300/15" : "border-slate-600 bg-slate-900/70 hover:border-sky-300/70"}`}
              >
                <span
                  className={`mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold ${chosen ? "border-sky-200 bg-sky-300 text-slate-950" : "border-current"}`}
                >
                  {shownLetter(index)}
                </span>
                <span>{option.text.replace(/\*\*/g, "")}</span>
              </button>
            );
          })}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={position === 0}
            onClick={() => setPosition(position - 1)}
            className="text-sm text-slate-300 underline-offset-4 hover:underline disabled:opacity-40"
          >
            Pregunta anterior
          </button>
          <button
            type="button"
            disabled={!choice}
            onClick={() =>
              position + 1 < items.length ? setPosition(position + 1) : finish(choices)
            }
            className="inline-flex h-11 items-center gap-2 rounded-full bg-gradient-to-r from-sky-200 to-sky-400 px-6 font-semibold text-slate-950 transition hover:brightness-110 disabled:opacity-40"
          >
            {position + 1 < items.length ? "Siguiente" : "Ver mi resultado"}
            <ArrowRight aria-hidden="true" className="size-4" />
          </button>
        </div>
      </fieldset>
    );
  }

  const current = result ?? saved?.last;
  if (!current) return null;
  const percent = Math.round((current.score / current.total) * 100);
  const baseline = diagnosticRecord?.first;
  const gain =
    exam.kind === "final" && baseline && current.shared
      ? current.shared.score - baseline.score
      : null;
  return (
    <div className="campus-rise space-y-6">
      <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-sky-200/20 bg-gradient-to-br from-slate-900 to-slate-950 p-5 sm:p-6">
        <div
          className="grid size-24 shrink-0 place-items-center rounded-full"
          style={{
            background: `conic-gradient(#7dd3fc ${percent * 3.6}deg, rgb(51 65 85) 0deg)`,
          }}
          aria-hidden="true"
        >
          <span className="grid size-[5.2rem] place-items-center rounded-full bg-slate-950 font-editorial text-2xl font-semibold text-white">
            {percent}%
          </span>
        </div>
        <div className="min-w-0 flex-1 space-y-1">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-sky-200">
            {labels[exam.kind]}
          </p>
          <p className="font-editorial text-3xl font-semibold text-white">
            {current.score} de {current.total} correctas
          </p>
          <p className="text-sm text-slate-300">
            {exam.kind === "diagnostico"
              ? "Este es tu punto de partida. Al final del curso volverás a estas preguntas y verás cuánto avanzaste."
              : percent >= 80
                ? "Dominas lo esencial. Repasa las explicaciones de las que fallaste."
                : "Repasa las clases de las preguntas que fallaste y vuelve a intentarlo."}
          </p>
        </div>
      </div>
      {gain !== null && baseline && current.shared && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-300/30 bg-emerald-400/[0.07] p-5">
          <TrendingUp aria-hidden="true" className="mt-0.5 size-6 shrink-0 text-emerald-300" />
          <div>
            <p className="font-semibold text-emerald-100">
              {gain > 0
                ? `Tu transformación: en las mismas preguntas del diagnóstico pasaste de ${baseline.score} a ${current.shared.score} de ${current.shared.total} (+${gain}).`
                : `En las preguntas del diagnóstico hoy obtuviste ${current.shared.score} de ${current.shared.total} (al inicio: ${baseline.score}). Repasa sus explicaciones y vuelve a intentarlo.`}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              Es la diferencia entre el primer día del curso y hoy.
            </p>
          </div>
        </div>
      )}
      {showReview && (
        <ol className="space-y-3">
          {items.map((item, index) => {
            const right = choices[index] === item.quiz.answer;
            const correct = item.quiz.options.find(({ letter }) => letter === item.quiz.answer);
            const chosen = item.quiz.options.find(({ letter }) => letter === choices[index]);
            return (
              <li
                key={index}
                className={`rounded-xl border p-4 ${right ? "border-emerald-300/30 bg-emerald-400/[0.05]" : "border-rose-300/30 bg-rose-400/[0.05]"}`}
              >
                <p className="flex items-start gap-2 font-semibold text-white">
                  {right ? (
                    <Check
                      aria-label="Correcta"
                      className="mt-0.5 size-5 shrink-0 text-emerald-300"
                    />
                  ) : (
                    <X aria-label="Incorrecta" className="mt-0.5 size-5 shrink-0 text-rose-300" />
                  )}
                  <span>{item.quiz.question.replace(/\*\*/g, "")}</span>
                </p>
                {!right && chosen && (
                  <p className="mt-2 pl-7 text-sm text-rose-100">
                    Elegiste: {chosen.text.replace(/\*\*/g, "")}
                  </p>
                )}
                <p className="mt-1 pl-7 text-sm text-emerald-100">
                  Respuesta: {correct?.text.replace(/\*\*/g, "")}
                </p>
                {item.quiz.explanation && (
                  <p className="mt-1 pl-7 text-sm text-slate-300">
                    {item.quiz.explanation.replace(/\*\*/g, "")}
                  </p>
                )}
              </li>
            );
          })}
        </ol>
      )}
      <button
        type="button"
        onClick={() => {
          setAttempt((value) => value + 1);
          setChoices([]);
          setPosition(0);
          setStage("questions");
        }}
        className="inline-flex h-11 items-center gap-2 rounded-full border border-slate-600 bg-slate-900 px-5 text-sm font-semibold text-slate-100 transition hover:bg-slate-800"
      >
        <RotateCcw aria-hidden="true" className="size-4" />
        {exam.kind === "diagnostico" ? "Volver a responder" : "Repetir el examen"}
      </button>
      {exam.kind === "diagnostico" && saved && (
        <p className="text-xs text-slate-400">
          Tu primer resultado ({saved.first.score} de {saved.first.total}) queda como tu punto de
          partida.
        </p>
      )}
    </div>
  );
}
