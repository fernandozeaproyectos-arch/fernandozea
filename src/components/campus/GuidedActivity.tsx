import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useCallback, useEffect, useRef, useState } from "react";
import { BookOpen, Timer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { PracticeStudio } from "./PracticeStudio";
import { clock } from "@/lib/campus-native-recording";
import type { GuidedReference, GuidedSlide } from "./types";

export function PracticeTimer({
  goal,
  preparation = false,
  onReached,
}: {
  goal: [number, number];
  preparation?: boolean;
  onReached?: () => void;
}) {
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const accumulated = useRef(0);
  const started = useRef(0);
  const [min, max] = goal;
  const reached = elapsed >= min;
  useEffect(() => {
    if (!running) return;
    const tick = () => {
      const seconds = Math.floor(
        (accumulated.current + performance.now() - started.current) / 1000,
      );
      setElapsed(preparation ? Math.min(min, seconds) : seconds);
      if (preparation && seconds >= min) {
        setRunning(false);
        onReached?.();
      }
    };
    const interval = window.setInterval(tick, 150);
    return () => window.clearInterval(interval);
  }, [min, onReached, preparation, running]);

  return (
    <section
      aria-label={preparation ? "Tiempo para pensar" : "Cronómetro de respuesta"}
      className="space-y-3 rounded-xl border border-slate-600 bg-slate-950/70 p-4"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-200">
        <Timer aria-hidden="true" className="size-5 text-sky-200" />
        <time
          aria-label="Tiempo transcurrido"
          className="font-mono text-xl tabular-nums text-white"
        >
          {clock(elapsed)}
        </time>
        <span>
          {preparation ? "Tiempo para pensar" : "Meta de respuesta"} ·{" "}
          {min === max ? min : `${min} a ${max}`} s
        </span>
        <span role="status" className="font-medium text-cyan-200">
          {reached && (preparation ? "Puedes empezar a responder" : "Meta alcanzada")}
        </span>
      </div>
      <div className="flex flex-wrap gap-2">
        <Button
          variant="outline"
          disabled={preparation && reached}
          onClick={() => {
            if (running) {
              accumulated.current += performance.now() - started.current;
              setElapsed(Math.floor(accumulated.current / 1000));
            } else started.current = performance.now();
            setRunning(!running);
          }}
        >
          {running ? "Pausar" : elapsed ? "Continuar" : "Iniciar"}
        </Button>
        <Button
          variant="ghost"
          onClick={() => {
            accumulated.current = 0;
            setElapsed(0);
            setRunning(false);
          }}
        >
          Reiniciar
        </Button>
      </div>
    </section>
  );
}

export function GuidedActivity({
  unitId,
  lesson,
  activity,
  answers,
  preview,
  accountId,
  onAnswer,
  onSave,
  onDraftChange,
  onSubmitted,
  localPractice = false,
  openReference,
  availableReferences,
}: {
  unitId: string;
  lesson: number;
  activity: GuidedSlide;
  answers: Record<string, string>;
  preview: boolean;
  accountId: string;
  onAnswer: (key: string, value: string) => void;
  onSave?: () => void;
  onDraftChange: (locked: boolean) => void;
  onSubmitted?: (lesson: number) => void;
  localPractice?: boolean;
  openReference?: (reference: GuidedReference) => void;
  availableReferences: Set<string>;
}) {
  const [revealed, setRevealed] = useState(!activity.preparation);
  const [prepared, setPrepared] = useState(!activity.preparation);
  const [useCamera, setUseCamera] = useState(true);
  const [takePending, setTakePending] = useState(false);
  const reportDraft = useCallback(
    (pending: boolean) => {
      setTakePending(pending);
      onDraftChange(pending);
    },
    [onDraftChange],
  );
  return (
    <>
      <p className="max-w-3xl [overflow-wrap:anywhere] text-slate-200">{activity.text}</p>
      {activity.references && (
        <div className="flex flex-wrap gap-2" aria-label="Material de consulta">
          {activity.references.map((reference) => {
            const inIndex = availableReferences.has(reference.unit);
            const excerpt = activity.referenceExcerpts?.[reference.unit];
            const key = reference.unit + (reference.slide ?? "");
            const buttonClass =
              "h-auto min-h-10 max-w-full justify-start whitespace-normal text-left";
            if (inIndex && openReference)
              return (
                <Button
                  key={key}
                  type="button"
                  variant="outline"
                  className={buttonClass}
                  disabled={takePending}
                  onClick={() => openReference(reference)}
                >
                  <BookOpen aria-hidden="true" />
                  {reference.label}
                </Button>
              );
            return excerpt && (reference.unit !== "anexo-a" || revealed) ? (
              <Dialog key={key}>
                <DialogTrigger asChild>
                  <Button variant="outline" className={buttonClass} disabled={takePending}>
                    <BookOpen aria-hidden="true" />
                    {reference.label}
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-auto motion-reduce:animate-none">
                  <DialogTitle className="pr-5 font-display text-xl">{reference.label}</DialogTitle>
                  <DialogDescription>Consulta para esta actividad</DialogDescription>
                  <p className="whitespace-pre-line text-base leading-relaxed">{excerpt}</p>
                  <DialogClose asChild>
                    <Button className="justify-self-start">Volver a la actividad</Button>
                  </DialogClose>
                </DialogContent>
              </Dialog>
            ) : null;
          })}
        </div>
      )}
      {!revealed && (
        <Button onClick={() => setRevealed(true)}>
          {activity.question ? "Revelar pregunta" : "Preparar mi intervención"}
        </Button>
      )}
      {revealed && activity.question && (
        <blockquote className="whitespace-pre-line border-l-2 border-sky-300 pl-4 font-display text-xl leading-relaxed text-sky-100 sm:text-2xl">
          {activity.question}
        </blockquote>
      )}
      {revealed && activity.preparation && !prepared && (
        <PracticeTimer
          goal={[activity.preparation, activity.preparation]}
          preparation
          onReached={() => setPrepared(true)}
        />
      )}
      {prepared && activity.recording && (
        <div className="flex flex-wrap gap-2" aria-label="Modo de práctica">
          <Button
            variant={useCamera ? "default" : "outline"}
            aria-pressed={useCamera}
            disabled={takePending}
            onClick={() => setUseCamera(true)}
          >
            Grabar y revisar
          </Button>
          <Button
            variant={!useCamera ? "default" : "outline"}
            aria-pressed={!useCamera}
            disabled={takePending}
            onClick={() => setUseCamera(false)}
          >
            Ensayar con cronómetro
          </Button>
        </div>
      )}
      {prepared && activity.recording && useCamera && (
        <PracticeStudio
          lesson={lesson}
          preview={preview}
          guided={activity.recording}
          activity={activity}
          localPractice={localPractice}
          accountId={preview ? undefined : accountId}
          draftScope={preview ? undefined : `${accountId}:${unitId}:${activity.id}`}
          onDraftChange={reportDraft}
          onSubmitted={onSubmitted}
        />
      )}
      {prepared && !useCamera && activity.recording && (
        <PracticeTimer goal={activity.recording.goal} />
      )}
      {prepared && activity.goal && !activity.recording && <PracticeTimer goal={activity.goal} />}
      {activity.fields && (
        <div className="grid gap-4">
          {activity.fields.map((field) => {
            const key = `${unitId}:guided:${activity.id}:${field.id}`;
            const id = `response-${field.id}`;
            const value = answers[key] ?? (field.reuse ? answers[field.reuse] : undefined) ?? "";
            if (field.type === "rating")
              return (
                <fieldset key={field.id} className="space-y-2">
                  <legend className="text-sm font-semibold">{field.label}</legend>
                  <div className="flex flex-wrap gap-2">
                    {["1", "2", "3", "4"].map((option) => (
                      <label key={option} className="cursor-pointer">
                        <input
                          className="peer sr-only"
                          type="radio"
                          name={id}
                          value={option}
                          checked={value === option}
                          onChange={() => onAnswer(key, option)}
                        />
                        <span className="flex size-11 items-center justify-center rounded-md border border-slate-500 peer-checked:bg-sky-300 peer-checked:text-slate-950 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-300">
                          {option}
                        </span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              );
            return (
              <div key={field.id} className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor={id} className="text-sm font-semibold sm:text-base">
                    {field.label}
                  </Label>
                  {onSave && (
                    <Button type="button" className="min-h-11 shrink-0" onClick={onSave}>
                      Guardar
                    </Button>
                  )}
                </div>
                {field.type ? (
                  <Input
                    id={id}
                    type={field.type}
                    value={value}
                    maxLength={4000}
                    className="max-w-xl bg-slate-900"
                    onChange={(event) => onAnswer(key, event.currentTarget.value)}
                  />
                ) : (
                  <Textarea
                    id={id}
                    value={value}
                    rows={2}
                    maxLength={4000}
                    className="bg-slate-900 text-base"
                    onChange={(event) => onAnswer(key, event.currentTarget.value)}
                  />
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
