import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { ArrowLeft, ArrowRight, Check, Maximize2, Minimize2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type { CourseUnit } from "./types";
import { firstName, toItems, toSlides, type SlideItem } from "./worksheet";

type Answers = Record<string, string>;
const PREFERRED = "intro-2:b2"; // "¿Cómo te gusta que te llamen?"

// Loads and saves the signed-in participant's own answers; RLS limits rows to that account.
export function useAnswers(accountId?: string, enabled = true) {
  const [answers, setAnswers] = useState<Answers>({});
  const [profileName, setProfileName] = useState("");
  const [saving, setSaving] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const [userId, setUserId] = useState<string | null>(accountId ?? null);
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    void (async () => {
      const { data } = await supabase.auth.getUser();
      const id = data.user?.id;
      if (!id || !active || (accountId && id !== accountId)) return;
      setUserId(id);
      const [{ data: profile }, { data: rows }] = await Promise.all([
        supabase
          .from("academy_profiles")
          .select("full_name, preferred_name")
          .eq("user_id", id)
          .maybeSingle(),
        supabase.from("academy_answers").select("unit_id, field_key, value").eq("user_id", id),
      ]);
      if (!active) return;
      setProfileName(firstName(profile?.preferred_name || profile?.full_name));
      setAnswers((current) => ({
        ...Object.fromEntries((rows ?? []).map((r) => [`${r.unit_id}:${r.field_key}`, r.value])),
        ...current,
      }));
    })();
    return () => {
      active = false;
    };
  }, [accountId, enabled]);

  const saveAnswer = useCallback(
    (unitId: string, key: string, value: string) => {
      const id = `${unitId}:${key}`;
      setAnswers((current) => ({ ...current, [id]: value }));
      if (!enabled || !userId) return;
      clearTimeout(timers.current[id]);
      setSaving("saving");
      timers.current[id] = setTimeout(async () => {
        const { error } = await supabase.from("academy_answers").upsert({
          user_id: userId,
          unit_id: unitId,
          field_key: key,
          value: value.slice(0, 5000),
          updated_at: new Date().toISOString(),
        });
        setSaving(error ? "error" : "saved");
      }, 700);
    },
    [enabled, userId],
  );

  const name = firstName(answers[PREFERRED]) || profileName;
  return { name, answers, saveAnswer, saving };
}

export function Stage({
  unit,
  name,
  answers,
  onAnswer,
  saving,
  isFirst,
  isLast,
  onPrev,
  onNext,
  headingRef,
}: {
  unit: CourseUnit;
  name: string;
  answers: Answers;
  onAnswer: (unitId: string, key: string, value: string) => void;
  saving: "idle" | "saving" | "saved" | "error";
  isFirst: boolean;
  isLast: boolean;
  onPrev: () => void;
  onNext: () => void;
  headingRef: RefObject<HTMLHeadingElement | null>;
}) {
  const slides = toSlides(toItems(unit));
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const slide = slides[index] ?? [];
  const label = unit.sessionNumber
    ? `Clase ${String(unit.sessionNumber).padStart(2, "0")} / 12`
    : unit.kind === "annex"
      ? "Anexo"
      : "Introducción y fichas";

  const back = () => (index > 0 ? setIndex(index - 1) : onPrev());
  const forward = () => (index < slides.length - 1 ? setIndex(index + 1) : onNext());

  useEffect(() => {
    const sync = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  function toggleFull() {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.current?.requestFullscreen?.();
  }

  return (
    <div className="mx-auto max-w-5xl">
      <section
        ref={frame}
        aria-labelledby="course-unit-title"
        className="campus-stage relative flex min-h-[70vh] flex-col overflow-hidden rounded-xl border border-border shadow-gold"
      >
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-primary" aria-hidden="true" />
            {label}
          </span>
          <span className="flex items-center gap-3">
            <span aria-live="polite">
              {saving === "saving" ? (
                "Guardando…"
              ) : saving === "saved" ? (
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3" />
                  Respuestas guardadas
                </span>
              ) : saving === "error" ? (
                "No se pudo guardar"
              ) : (
                ""
              )}
            </span>
            <span>
              {index + 1} / {slides.length}
            </span>
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleFull}
              aria-label={full ? "Salir de pantalla completa" : "Pantalla completa"}
            >
              {full ? <Minimize2 /> : <Maximize2 />}
            </Button>
          </span>
        </div>
        <div
          key={index}
          className="campus-slide flex flex-1 flex-col justify-center px-6 py-10 sm:px-12 lg:px-16 overflow-y-auto"
        >
          {index === 0 && (
            <>
              {name && (
                <p className="mb-3 text-sm text-primary">
                  {unit.kind === "session" ? `${name}, comenzamos` : `Hola, ${name}`}
                </p>
              )}
              <h1
                id="course-unit-title"
                ref={headingRef}
                tabIndex={-1}
                className="mb-8 break-words font-display text-3xl leading-tight outline-none sm:text-5xl"
              >
                {unit.title.replace(/^MÉTODO FERNANDO ZEA$/, "MÉTODO DE FERNANDO ZEA")}
              </h1>
            </>
          )}
          {index > 0 && (
            <h1 id="course-unit-title" ref={headingRef} tabIndex={-1} className="sr-only">
              {unit.title}
            </h1>
          )}
          <div className="space-y-6">
            {slide.map((item, i) => (
              <Item
                key={i}
                item={item}
                value={item.kind === "field" ? (answers[`${unit.id}:${item.key}`] ?? "") : ""}
                onChange={(v) => item.kind === "field" && onAnswer(unit.id, item.key, v)}
              />
            ))}
          </div>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-border px-5 py-4">
          <Button variant="outline" disabled={isFirst && index === 0} onClick={back}>
            <ArrowLeft aria-hidden="true" />
            Anterior
          </Button>
          <div className="hidden gap-1.5 sm:flex" aria-hidden="true">
            {slides.map((_, i) => (
              <span
                key={i}
                className={`h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-primary" : "w-1.5 bg-border"}`}
              />
            ))}
          </div>
          <Button disabled={isLast && index === slides.length - 1} onClick={forward}>
            {index < slides.length - 1 ? "Siguiente" : "Siguiente tema"}
            <ArrowRight aria-hidden="true" />
          </Button>
        </div>
      </section>
      <p className="mt-6 text-xs text-muted-foreground">
        © 2026 Fernando Zea. Material de uso personal de participantes. Tus respuestas solo las ves
        tú.
      </p>
    </div>
  );
}

function Item({
  item,
  value,
  onChange,
}: {
  item: SlideItem;
  value: string;
  onChange: (value: string) => void;
}) {
  if (item.kind === "heading")
    return (
      <h2 className="font-display text-2xl font-semibold text-primary sm:text-3xl">{item.text}</h2>
    );
  if (item.kind !== "field")
    return <p className="break-words text-lg leading-relaxed text-muted-foreground">{item.text}</p>;
  const id = `field-${item.key}`;
  return (
    <div className="space-y-3 rounded-lg border border-border bg-card/60 p-4 sm:p-5">
      {item.label && (
        <label
          htmlFor={item.type === "text" ? id : undefined}
          id={`${id}-label`}
          className="block font-medium text-foreground sm:text-lg"
        >
          {item.label}
        </label>
      )}
      {item.type === "text" && (
        <Textarea
          id={id}
          value={value}
          rows={2}
          onChange={(e) => onChange(e.currentTarget.value)}
          placeholder="Escribe tu respuesta…"
          className="bg-background"
        />
      )}
      {item.type !== "text" && (
        <div role="radiogroup" aria-labelledby={`${id}-label`} className="flex flex-wrap gap-2">
          {(item.type === "scale"
            ? ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"]
            : ["Sí", "No"]
          ).map((option) => (
            <Button
              key={option}
              type="button"
              role="radio"
              aria-checked={value === option}
              variant={value === option ? "default" : "outline"}
              onClick={() => onChange(value === option ? "" : option)}
              className={item.type === "scale" ? "h-11 w-11 p-0" : "min-w-20"}
            >
              {option}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
