import { GuidedActivity } from "./GuidedActivity";
import type { GuidedReference } from "./types";
import { OratoryLab } from "./OratoryLab";

const RhetoricLab = lazy(() => import("@/components/retorica/RhetoricLab"));
const SimulatorSpace = lazy(() => import("./SimulatorSpace"));
import { previewCourseSlugs } from "@/lib/campus-preview-courses";
import { usePageMotion } from "@/hooks/use-page-motion";
import { ReadingText } from "./ReadingText";
import { ParticipantProfile } from "./ParticipantProfile";
import { readParticipantProfile } from "@/lib/academy-profile";
import { Link, useNavigate } from "@tanstack/react-router";
import { previewCourseOptions, type PreviewCourseSlug } from "@/lib/campus-preview-courses";
import { useAcademyAnswers } from "@/hooks/use-academy-answers";
import { ManualReader } from "./ManualReader";
import { StudentCertificates } from "./CertificatePanels";
import { practiceRequest } from "@/lib/campus-practice-client";
import type { PracticeAttempt } from "@/lib/campus-practice";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { PracticeStudio } from "./PracticeStudio";
import { AnnexWorkspace } from "./AnnexTools";
import { RepertoireSpace, SpacesHub, VoiceStudio } from "./TrainingSpaces";
import {
  repertoireEntries,
  repertoireReady,
  spaceAnnexes,
  voiceReady,
  type RepertoireTab,
  type SpaceId,
  type VoiceTab,
} from "./training-spaces";
import { annexToolKind } from "./annex-tools";
import { narrationSpeeds, SlideBody, slideSegments, useNarrator } from "./SlideBody";
import { lazy, Suspense, useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Sparkles,
  Check,
  CheckCircle2,
  Circle,
  CircleDot,
  PanelLeftClose,
  PanelLeftOpen,
  List,
  LockKeyhole,
  AudioLines,
  Film,
  LayoutGrid,
  X,
  Menu,
  ClipboardList,
  Compass,
  GraduationCap,
  FolderOpen,
  Volume2,
  LoaderCircle,
  Square,
  Flame,
  Trophy,
} from "lucide-react";
import { courseIdentity } from "@/lib/campus-course-identity";
import { INSTRUCTOR } from "@/lib/academy-content";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  courseSlides,
  isSubheading,
  finalComparisonStart,
  startingAssessmentUnit,
  preferredNameField,
  type CourseQuiz,
  type CourseSlide,
} from "./course-fields";
import type { Course, CourseUnit } from "./types";
import { ExamSlide, readExamRecord } from "./ExamSlide";

/** "CLASE 01 · Título" and "ANEXO A · Título" repeat what the eyebrow above the title already says. */
function displayTitle(unit: Course["units"][number]) {
  return unit.title.replace(/^(CLASE\s+\d+|ANEXO\s+[A-Z])\s*·\s*/i, "");
}

function eyebrow(unit: Course["units"][number], group: string) {
  if (unit.sessionNumber) return `Clase ${String(unit.sessionNumber).padStart(2, "0")} de 12`;
  const annex = /^ANEXO\s+([A-Z])/i.exec(unit.title);
  if (unit.kind === "annex") return annex ? `Anexo ${annex[1].toUpperCase()}` : "Anexo";
  return group;
}

/** Each part of the index has its own color and icon so the sections read apart at a glance. */
const sectionStyles: Record<
  string,
  { icon: typeof BookOpen; text: string; border: string; header: string; hex: string }
> = {
  Bienvenida: {
    icon: BookOpen,
    text: "text-sky-300",
    border: "border-sky-400/25",
    header: "bg-sky-400/10",
    hex: "#7dd3fc",
  },
  "Tu punto de partida": {
    icon: ClipboardList,
    text: "text-rose-300",
    border: "border-rose-400/25",
    header: "bg-rose-400/10",
    hex: "#fda4af",
  },
  "Herramientas base": {
    icon: Compass,
    text: "text-violet-300",
    border: "border-violet-400/25",
    header: "bg-violet-400/10",
    hex: "#c4b5fd",
  },
  Clases: {
    icon: GraduationCap,
    text: "text-amber-300",
    border: "border-amber-300/25",
    header: "bg-amber-300/10",
    hex: "#fcd34d",
  },
  Anexos: {
    icon: FolderOpen,
    text: "text-emerald-300",
    border: "border-emerald-400/25",
    header: "bg-emerald-400/10",
    hex: "#6ee7b7",
  },
};

function sectionGroup(unit: Course["units"][number]) {
  if (unit.kind === "session") return "Clases";
  if (unit.kind === "annex") return "Anexos";
  if (["intro-2", "intro-3", "intro-4", "intro-7-diagnostico", "intro-9"].includes(unit.id))
    return "Tu punto de partida";
  if (["intro-6", "intro-6-contexto", "intro-7"].includes(unit.id)) return "Herramientas base";
  return "Bienvenida";
}

/** Annexes are grouped by how they are used; the training log is where practice starts. */
const annexGroups: Record<string, string> = {
  "anexo-c": "Entrena cada día",
  "anexo-b": "Entrena cada día",
  "anexo-a": "Entrena cada día",
  // These open their training space (see spaceAnnexes).
  "anexo-d": "En Mi Repertorio ↗",
  "anexo-e": "En Mi Repertorio ↗",
  "anexo-f": "En Mi Repertorio ↗",
  "anexo-g": "Prepara una presentación",
  "anexo-h": "Consulta",
  "anexo-i": "En el Estudio de Voz ↗",
  "anexo-j": "En el Estudio de Voz ↗",
  "anexo-k": "En el Estudio de Voz ↗",
};

// The campus server supplies course data after checking the current enrollment.
export function CourseReader({
  course,
  onLogout,
  participantName,
  preview = false,
  previewCourse,
  accountId,
  studentManual = false,
}: {
  course: Course;
  participantName?: string;
  accountId: string;
  preview?: boolean;
  previewCourse?: PreviewCourseSlug;
  studentManual?: boolean;
  onLogout?: () => void;
}) {
  const motionRef = usePageMotion<HTMLDivElement>();
  const identity = courseIdentity(course.courseSlug);
  const navigate = useNavigate();
  const structure = useMemo(
    () => ({
      introduction: course.units.filter(({ kind }) => kind === "introduction").length,
      sessions: course.units.filter(({ kind }) => kind === "session").length,
      annexes: course.units.filter(({ kind }) => kind === "annex").length,
    }),
    [course.units],
  );
  const [direction, setDirection] = useState<"forward" | "backward">("forward");
  const [selected, setSelected] = useState(0);
  const storageKey = `campus-respuestas:${accountId}:${course.sourceSha256}`;
  const version = `${course.sourceSha256.slice(0, 16)}:`;
  const [completed, setCompleted] = useState<number[]>([]);
  const requiredLessons = course.units.flatMap(({ sessionNumber }) =>
    sessionNumber ? [sessionNumber] : [],
  );
  const courseComplete =
    course.unlockedLessons?.length === 12 &&
    requiredLessons.length > 0 &&
    requiredLessons.every((lesson) => completed.includes(lesson));
  const slidesByUnit = useMemo(
    () =>
      course.units.map((item) =>
        // An annex written as a tool is one interactive page, not a set of slides.
        annexToolKind(item)
          ? [{ blocks: [] }]
          : courseSlides(item, course.questionEdits, courseComplete || preview),
      ),
    [course.units, course.questionEdits, courseComplete, preview],
  );
  // The final exam asks the diagnostic's questions again, to show the change since day one.
  const diagnosticExam = useMemo(() => {
    for (const [position, item] of course.units.entries()) {
      const found = slidesByUnit[position]?.find((entry) => entry.exam?.kind === "diagnostico");
      if (found?.exam) return { unitId: item.id, exam: found.exam };
    }
    return null;
  }, [course.units, slidesByUnit]);
  const legacyKeys = useMemo(() => {
    const keys = new Map<string, string>();
    course.units.forEach((unit, index) => {
      for (const { field } of slidesByUnit[index]) {
        if (!field) continue;
        const storageUnit =
          unit.answerSource && field.key.startsWith(`${unit.answerSource.unitId}:`)
            ? unit.answerSource.unitId
            : unit.id;
        const key = field.key.startsWith(`${storageUnit}:`)
          ? field.key.slice(storageUnit.length + 1)
          : field.key;
        keys.set(field.key, `${storageUnit}:${version}${key}`);
      }
    });
    return keys;
  }, [course.units, slidesByUnit, version]);
  const {
    answers: savedAnswers,
    saveAnswer,
    saving,
    storageFailed,
    retry,
  } = useAcademyAnswers(accountId, !preview, storageKey, legacyKeys);
  const [drafts, setAnswers] = useState<Record<string, string>>({});
  // The index stays open on wide screens (the student can fold it); on phones it opens as a drawer.
  const [showIndex, setShowIndex] = useState(() => {
    try {
      return localStorage.getItem("campus-indice-oculto") !== "1";
    } catch {
      return true;
    }
  });
  const [mobileIndex, setMobileIndex] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const visitedKey = `campus-visitados:${accountId}:${course.sourceSha256}`;
  // Sections opened in this browser: a light, per-viewer aid to mark progress in the index.
  const [visited, setVisited] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(visitedKey) ?? "[]") as string[]);
    } catch {
      return new Set();
    }
  });
  const currentUnitId = course.units[selected]?.id;
  useEffect(() => {
    if (!currentUnitId) return;
    setVisited((current) => {
      if (current.has(currentUnitId)) return current;
      const next = new Set(current).add(currentUnitId);
      try {
        localStorage.setItem(visitedKey, JSON.stringify([...next]));
      } catch {
        // Progress marks are a convenience; the course works without them.
      }
      return next;
    });
  }, [currentUnitId, visitedKey]);
  function toggleIndex() {
    if (typeof window !== "undefined" && !window.matchMedia("(min-width: 1024px)").matches) {
      setMobileIndex(true);
      return;
    }
    setShowIndex((open) => {
      try {
        localStorage.setItem("campus-indice-oculto", open ? "1" : "0");
      } catch {
        // Without storage the preference lasts for this visit.
      }
      return !open;
    });
  }
  // One training space at a time: the hub, the Videoteca, the laboratory, the voice studio or the
  // repertoire. The course stays mounted underneath so drafts and position survive.
  const [space, setSpace] = useState<SpaceId | "hub" | null>(null);
  const [spaceTab, setSpaceTab] = useState<string>();
  const showLab = space === "videoteca";
  const showRhetoric = space === "retorica";
  const inSpace = space !== null;
  const [labPending, setLabPending] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [savedProfileName, setSavedProfileName] = useState<string>();
  const [practiceInProgress, setPracticeInProgress] = useState(false);
  useEffect(() => {
    if (preview || !course.unlockedLessons?.length) return;
    let active = true;
    void practiceRequest<PracticeAttempt[]>()
      .then((attempts) => {
        if (!active) return;
        const recorded = attempts.filter((item) => item.submitted_at).map((item) => item.lesson);
        setCompleted((current) => [...new Set([...current, ...recorded])]);
      })
      .catch(() => {
        // The class practice loads its own submission status and can be retried independently.
      });
    return () => {
      active = false;
    };
  }, [course.unlockedLessons, preview]);

  function completeLesson(lesson: number) {
    setCompleted((current) => (current.includes(lesson) ? current : [...current, lesson]));
    setFinished(lesson);
  }
  const [slide, setSlide] = useState(0);
  const [references, setReferences] = useState<{ unit: number; slide: number }[]>([]);
  const originalManual =
    course.sourceSha256 === "c683b51a4c9fd9657af67757e836b507606817ecafbb27e52008ed081e1774e2";
  const restored = Object.fromEntries(
    Object.entries(savedAnswers).flatMap(([key, value]) => {
      const boundary = key.indexOf(":");
      const unit = key.slice(0, boundary);
      const field = key.slice(boundary + 1);
      if (field.startsWith(version))
        return [
          [
            field.slice(version.length).startsWith("custom:")
              ? field.slice(version.length)
              : `${unit}:${field.slice(version.length)}`,
            value,
          ],
        ];
      if (originalManual && /^b\d+$/.test(field)) return [[`${unit}:${field.slice(1)}`, value]];
      return [];
    }),
  );
  const answers = { ...restored, ...drafts };
  const profile = readParticipantProfile(savedAnswers);
  const displayName =
    savedProfileName ||
    profile["nombre-preferido"]?.trim() ||
    profile.nombre?.trim() ||
    answers[preferredNameField]?.trim() ||
    participantName;

  function answer(unitId: string, key: string, value: string) {
    if (preview) {
      setAnswers((current) => ({ ...current, [key]: value }));
      return;
    }
    const field = key.startsWith(`${unitId}:`) ? key.slice(unitId.length + 1) : key;
    saveAnswer(unitId, `${version}${field}`, value);
  }

  function openSpace(next: SpaceId | "hub" | null, tab?: string) {
    if (
      labPending &&
      showLab &&
      next !== "videoteca" &&
      !window.confirm("¿Salir de la Videoteca con cambios pendientes?")
    )
      return;
    setSpace(next);
    setSpaceTab(tab);
    setShowIndex(false);
    setShowProfile(false);
    if (next !== null) window.scrollTo({ top: 0, behavior: "smooth" });
  }
  const firstPayment = preview || !!course.unlockedLessons?.length;
  const paymentLock = "Se abre con tu primer pago";
  const practiceEnded =
    !preview &&
    !!course.access?.practiceUntil &&
    new Date(course.access.practiceUntil).getTime() <= Date.now();
  const spaceLocks: Partial<Record<SpaceId, string>> = {
    ...(practiceEnded ? { simulador: "Disponible durante tu periodo de práctica" } : {}),
    ...(firstPayment ? {} : { retorica: paymentLock, simulador: paymentLock }),
    ...(voiceReady(course.units) ? {} : { voz: paymentLock }),
    ...(repertoireReady(course.units) ? {} : { repertorio: paymentLock }),
  };
  const savedResources = repertoireEntries(answers).length;
  const spaceCounts: Partial<Record<SpaceId, string>> = {
    repertorio:
      savedResources === 1 ? "1 recurso guardado" : `${savedResources} recursos guardados`,
  };

  const heading = useRef<HTMLHeadingElement>(null);
  const stageRef = useRef<HTMLElement>(null);
  const assessmentIndex = course.units.findIndex(({ id }) => id === startingAssessmentUnit);
  const comparisonSlide =
    slidesByUnit[assessmentIndex]?.findIndex(
      ({ blocks, field }) =>
        blocks.includes(finalComparisonStart) ||
        field?.key === `${startingAssessmentUnit}:12` ||
        field?.key === `${startingAssessmentUnit}:14`,
    ) ?? -1;
  const realUnit = course.units[selected];
  // Hooks below run on every render; an empty course returns once they are all declared.
  const unit: CourseUnit = realUnit ?? {
    id: "",
    title: "",
    kind: "introduction",
    sourcePages: [],
    blocks: [],
  };
  const groups = course.units.map(sectionGroup);
  const slides = slidesByUnit[selected];
  const guided = unit.guidedSlides ?? [];
  const guidedCount = guided.length;
  const practiceSlide = guidedCount || slides.length;
  const isPractice = !!unit.sessionNumber && slide === practiceSlide;
  const isArchive = guidedCount > 0 && slide > practiceSlide;
  const archiveStart = practiceSlide + 1;
  const activity = guided[slide];
  const slideCount = guidedCount ? guidedCount + 1 : slides.length + (unit.sessionNumber ? 1 : 0);
  const readingPosition = isArchive ? slide - archiveStart : slide;
  const currentSlide = slides[readingPosition] ?? { blocks: [] };
  const visibleBlocks = activity || isPractice ? [] : currentSlide.blocks;
  const activeField = activity || isPractice ? undefined : currentSlide.field;
  const activeQuiz = activity || isPractice ? undefined : currentSlide.quiz;
  const activeExam = activity || isPractice ? undefined : currentSlide.exam;
  const activeRecording = activity || isPractice ? undefined : currentSlide.record;
  const leadText =
    activeField || activeQuiz
      ? (currentSlide.lead ?? []).map((index) => {
          const text = unit.readingEdits?.[index] ?? unit.blocks[index]?.text ?? "";
          return text.replace(/\*\*/g, "");
        })
      : [];
  const annexTool = annexToolKind(realUnit);
  const isCover = unit.id === "intro-1" && !activeField && !activeQuiz && readingPosition === 0;
  const exploredKey = `campus-explorado:${accountId}:${course.sourceSha256}`;
  const [explored, setExplored] = useState<Set<string>>(() => {
    try {
      return new Set(JSON.parse(localStorage.getItem(exploredKey) ?? "[]") as string[]);
    } catch {
      return new Set();
    }
  });
  const slideKey = `${unit.id}:${isArchive ? readingPosition : slide}`;
  const slideCardCount = useMemo(
    () =>
      slideSegments(
        visibleBlocks.map((index) => ({
          index,
          kind:
            unit.blocks[index].kind === "heading" ? ("heading" as const) : ("paragraph" as const),
          text: unit.blocks[index].text,
        })),
      ).reduce(
        (total, segment) => total + (segment.type === "reveal" ? segment.cards.length : 0),
        0,
      ),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [slideKey, visibleBlocks.length],
  );
  const slideExplored = new Set(
    [...explored].flatMap((key) =>
      key.startsWith(`${slideKey}:`) ? [Number(key.slice(slideKey.length + 1))] : [],
    ),
  );
  function exploreCard(card: number) {
    const key = `${slideKey}:${card}`;
    setExplored((current) => {
      if (current.has(key)) return current;
      const next = new Set(current).add(key);
      try {
        localStorage.setItem(exploredKey, JSON.stringify([...next]));
      } catch {
        // Exploration marks are a convenience.
      }
      const seen = [...next].filter((item) => item.startsWith(`${slideKey}:`)).length;
      if (slideCardCount > 1 && seen === slideCardCount)
        setTimeout(
          () =>
            celebrate(
              "Insignia desbloqueada",
              "Exploraste todos los ejemplos de esta diapositiva.",
            ),
          0,
        );
      return next;
    });
  }
  const slideRef = useRef<HTMLDivElement>(null);
  const narrator = useNarrator(slideRef, slideKey);
  const [narrationSeen, setNarrationSeen] = useState(true);
  useEffect(() => {
    try {
      setNarrationSeen(localStorage.getItem("campus-escuchar-visto") === "1");
    } catch {
      // Without storage the hint stays hidden.
    }
  }, []);
  const canNarrate =
    visibleBlocks.length > 0 && !isCover && !activeField && !activeQuiz && !activeExam;
  useEffect(() => {
    // The "new" hint introduces narration once and then gets out of the way.
    if (narrationSeen) return;
    const timer = setTimeout(() => {
      setNarrationSeen(true);
      try {
        localStorage.setItem("campus-escuchar-visto", "1");
      } catch {
        // The hint may show again next visit.
      }
    }, 7000);
    return () => clearTimeout(timer);
  }, [narrationSeen]);
  // A class reads as a few named stages (its section headings) instead of a long slide count.
  const stages = useMemo(() => {
    const steps = guided.length
      ? guided.length + 1
      : slides.length + (realUnit?.sessionNumber ? 1 : 0);
    if (!realUnit?.sessionNumber || guided.length) return [{ label: "", start: 0, end: steps - 1 }];
    let current = "Inicio";
    const labels = slides.map((item) => {
      const heading = item.blocks
        .map((index) => realUnit?.blocks[index])
        .find((block) => block?.kind === "heading");
      if (heading) current = heading.text.replace(/\*\*/g, "").replace(/[:.]$/, "").trim();
      return current;
    });
    labels.push("Entrega");
    return labels.reduce<{ label: string; start: number; end: number }[]>((list, label, index) => {
      const last = list[list.length - 1];
      if (last?.label === label) last.end = index;
      else list.push({ label, start: index, end: index });
      return list;
    }, []);
  }, [realUnit, slides, guided.length]);
  const stagePosition = isArchive ? -1 : slide;
  const currentStage = Math.max(
    0,
    stages.findIndex(({ start, end }) => stagePosition >= start && stagePosition <= end),
  );
  const [finished, setFinished] = useState<number | null>(null);
  const streakKey = `campus-dias:${accountId}`;
  const [streak, setStreak] = useState(0);
  useEffect(() => {
    const day = (date: Date) =>
      `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    try {
      const days = new Set(JSON.parse(localStorage.getItem(streakKey) ?? "[]") as string[]);
      const today = new Date();
      days.add(day(today));
      localStorage.setItem(streakKey, JSON.stringify([...days].sort().slice(-60)));
      let count = 0;
      for (
        const cursor = new Date(today);
        days.has(day(cursor));
        cursor.setDate(cursor.getDate() - 1)
      )
        count++;
      setStreak(count);
    } catch {
      setStreak(1);
    }
  }, [streakKey]);
  const groupUnits = course.units.filter((_, index) => groups[index] === groups[selected]);
  const groupPosition = groupUnits.findIndex(({ id }) => id === unit.id) + 1;
  const activeValue = activeField ? answers[activeField.key]?.trim() : undefined;
  const hasAnswer =
    activeValue && (!activeField?.options || activeField.options.includes(activeValue));
  const questions =
    activity || (guidedCount && !isArchive)
      ? []
      : slides.flatMap(({ field }, position) =>
          field
            ? [{ position: position + (isArchive ? archiveStart : 0), label: field.label }]
            : [],
        );
  const questionCount = questions.length;
  const questionNumber = slides.slice(0, readingPosition + 1).filter((item) => item.field).length;
  const availableReferences = new Set(course.units.map(({ id }) => id));
  const lastUnit = answers["guided-progress:last-unit"];
  const resumeIndex = course.units.findIndex(
    (item) => item.id === lastUnit && item.guidedSlides?.length,
  );

  function remember(index: number, position: number) {
    const target = course.units[index];
    if (!target?.guidedSlides?.length) return;
    const slug =
      target.guidedSlides[position]?.id ??
      (position === target.guidedSlides.length ? "$practice" : undefined);
    if (!slug) return;
    answer(target.id, `${target.id}:guided:position`, slug);
    answer("guided-progress", "guided-progress:last-unit", target.id);
  }

  function restorePosition(index: number) {
    const target = course.units[index];
    if (!target?.guidedSlides?.length) return 0;
    const slug = answers[`${target.id}:guided:position`];
    return slug === "$practice"
      ? target.guidedSlides.length
      : Math.max(
          0,
          target.guidedSlides.findIndex(({ id }) => slug === id),
        );
  }

  function focusStage() {
    requestAnimationFrame(() => {
      heading.current?.focus({ preventScroll: true });
      // The whole stage header (eyebrow, title and stages) comes into view, below any sticky bar.
      const top = stageRef.current?.getBoundingClientRect().top ?? 0;
      if (top < 0 || top > window.innerHeight * 0.4)
        stageRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
    });
  }

  function choose(index: number, nextSlide = restorePosition(index), isReference = false) {
    if (practiceInProgress || index < 0 || index >= course.units.length) return;
    setDirection(
      index < selected || (index === selected && nextSlide < slide) ? "backward" : "forward",
    );
    setSelected(index);
    setSlide(nextSlide);
    if (!isReference && !references.length) remember(index, nextSlide);
    focusStage();
  }

  function openReference(reference: GuidedReference) {
    if (practiceInProgress) return;
    const index = course.units.findIndex(({ id }) => id === reference.unit);
    if (index < 0) return;
    const target = course.units[index];
    const position = reference.slide
      ? Math.max(0, target.guidedSlides?.findIndex(({ id }) => id === reference.slide) ?? 0)
      : 0;
    setReferences((stack) => [...stack, { unit: selected, slide }]);
    choose(index, position, true);
  }

  function returnFromReference() {
    const previous = references.at(-1);
    if (!previous || practiceInProgress) return;
    setReferences((stack) => stack.slice(0, -1));
    choose(previous.unit, previous.slide, true);
  }

  function selectFromIndex(index: number) {
    if (practiceInProgress) return;
    const moved = spaceAnnexes[course.units[index]?.id ?? ""];
    if (moved && annexToolKind(course.units[index])) {
      setMobileIndex(false);
      openSpace(moved.space, moved.tab);
      return;
    }
    setReferences([]);
    setMobileIndex(false);
    choose(index);
    if (references.length) remember(index, restorePosition(index));
  }

  function move(direction: -1 | 1) {
    if (practiceInProgress) return;
    const next = slide + direction;
    if (isArchive) {
      if (direction < 0 || next < archiveStart + slides.length) choose(selected, next);
      return;
    }
    if (next >= 0 && next < slideCount) {
      choose(selected, next);
      return;
    }
    const index = selected + direction;
    const target = course.units[index];
    if (target)
      choose(
        index,
        direction === -1
          ? target.guidedSlides?.length ||
              slidesByUnit[index].length - (target.sessionNumber ? 0 : 1)
          : restorePosition(index),
      );
  }
  const progress = course.units.map((item, index) => {
    const keys = slidesByUnit[index].flatMap(({ field }) => (field ? [field.key] : []));
    const answered = keys.filter((key) => answers[key]?.trim()).length;
    const practice = item.sessionNumber ? completed.includes(item.sessionNumber) : true;
    const seen = visited.has(item.id) || index === selected;
    const done = (keys.length ? answered === keys.length : seen) && practice;
    return {
      status: done ? "done" : seen || answered ? "progress" : "pending",
      answered,
      total: keys.length,
      practice: item.sessionNumber ? practice : null,
    } as const;
  });
  const doneCount = progress.filter(({ status }) => status === "done").length;
  const indexSections = course.units.reduce<{ name: string; indexes: number[] }[]>(
    (sections, _unit, index) => {
      const last = sections[sections.length - 1];
      if (last?.name === groups[index]) last.indexes.push(index);
      else sections.push({ name: groups[index], indexes: [index] });
      return sections;
    },
    [],
  );
  const percent = Math.round((doneCount / Math.max(1, course.units.length)) * 100);
  const [toast, setToast] = useState<{ title: string; body: string } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  function celebrate(title: string, body: string) {
    setToast({ title, body });
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4500);
  }
  const lastDone = useRef<number | null>(null);
  useEffect(() => {
    // Celebrate each quarter of the course, not every page turned.
    const milestone = Math.floor(percent / 25);
    if (lastDone.current !== null && milestone > lastDone.current && milestone > 0)
      celebrate(
        milestone === 4 ? "¡Terminaste el curso!" : `¡${milestone * 25} % del curso!`,
        milestone === 4
          ? "Completaste todas las secciones. Revisa tu diploma en Mi ficha."
          : "Vas muy bien. Sigue con la siguiente sección.",
      );
    lastDone.current = milestone;
  }, [percent]);
  const saveStatus = (
    <p
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs transition-colors ${
        saving === "error"
          ? "bg-amber-400/15 text-amber-200"
          : saving === "saved"
            ? "bg-emerald-400/15 text-emerald-200"
            : "bg-slate-800/80 text-slate-300"
      }`}
      role={saving === "error" ? "alert" : "status"}
    >
      {preview ? (
        "Respuesta de prueba · solo en esta vista"
      ) : saving === "saving" ? (
        <>
          <LoaderCircle aria-hidden="true" className="size-3 animate-spin" /> Guardando…
        </>
      ) : saving === "saved" ? (
        <>
          <Check aria-hidden="true" className="size-3" /> Guardado en tu cuenta
        </>
      ) : saving === "error" ? (
        storageFailed ? (
          "No se pudo guardar la respuesta"
        ) : (
          "Pendiente de guardar en este navegador"
        )
      ) : (
        "Tus respuestas se guardan solas"
      )}
    </p>
  );
  if (!realUnit)
    return (
      <p className="p-6 text-muted-foreground">El curso todavía no tiene secciones disponibles.</p>
    );
  const lastSession = course.units.reduce(
    (last, item, index) => (item.kind === "session" ? index : last),
    -1,
  );
  const lockedLessons = Array.from({ length: 12 }, (_, index) => index + 1).filter(
    (number) => !course.units.some((item) => item.sessionNumber === number),
  );
  function indexLabel(item: Course["units"][number]) {
    if (item.sessionNumber)
      return `${String(item.sessionNumber).padStart(2, "0")} · ${displayTitle(item)}`;
    if (item.kind === "annex") return `${eyebrow(item, "")} · ${displayTitle(item)}`;
    return item.title;
  }

  function courseIndex(headingId: string) {
    return (
      <>
        <div className="space-y-2 px-2 pb-4">
          <p
            id={headingId}
            className="flex items-center gap-2 font-display text-base leading-tight text-foreground"
          >
            <BookOpen aria-hidden="true" className="size-4 shrink-0" />
            {identity.name}
          </p>
          <div className="flex items-baseline justify-between text-xs text-muted-foreground">
            <span>Avance del curso</span>
            <span className="font-semibold tabular-nums text-foreground">{percent} %</span>
          </div>
          <div
            className="h-1.5 overflow-hidden rounded-full bg-border"
            role="progressbar"
            aria-label="Avance del curso"
            aria-valuenow={percent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300 transition-[width]"
              style={{ width: `${percent}%` }}
            />
          </div>
          <p className="text-xs text-muted-foreground">
            {doneCount} de {course.units.length} secciones completas · {completed.length} de 12
            prácticas entregadas
          </p>
        </div>
        <div className="space-y-3">
          {indexSections.map((section) => {
            const style = sectionStyles[section.name] ?? sectionStyles.Clases;
            const done = section.indexes.filter(
              (index) => progress[index].status === "done",
            ).length;
            const SectionIcon = style.icon;
            return (
              <section
                key={section.name}
                aria-label={section.name}
                className={`overflow-hidden rounded-xl border bg-background/40 ${style.border}`}
              >
                <div
                  className={`flex items-center gap-2 border-b px-2.5 py-2 ${style.border} ${style.header}`}
                >
                  <SectionIcon aria-hidden="true" className={`size-3.5 shrink-0 ${style.text}`} />
                  <p
                    className={`min-w-0 flex-1 text-[11px] font-semibold uppercase tracking-[0.08em] ${style.text}`}
                  >
                    {section.name}
                  </p>
                  <span className="shrink-0 text-[11px] tabular-nums text-muted-foreground">
                    {done}/{section.indexes.length}
                  </span>
                </div>
                <ul className="space-y-0.5 p-1">
                  {section.indexes.map((index, position) => {
                    const item = course.units[index];
                    const annexGroup = item.kind === "annex" ? annexGroups[item.id] : undefined;
                    const previous = course.units[section.indexes[position - 1]];
                    const newGroup =
                      !!annexGroup && (!previous || annexGroups[previous.id] !== annexGroup);

                    const state = progress[index];
                    const current = selected === index;
                    const Icon =
                      state.status === "done"
                        ? CheckCircle2
                        : state.status === "progress"
                          ? CircleDot
                          : Circle;
                    return (
                      <li key={item.id}>
                        {newGroup && (
                          <p className="px-2 pb-0.5 pt-2 text-[11px] font-semibold text-emerald-200/80">
                            {annexGroup}
                          </p>
                        )}
                        <button
                          type="button"
                          aria-current={current ? "step" : undefined}
                          disabled={practiceInProgress}
                          onClick={() => selectFromIndex(index)}
                          className={`flex w-full items-start gap-2 rounded-md border-l-2 px-2 py-1.5 text-left text-[13px] font-normal leading-snug transition-colors disabled:opacity-60 ${
                            current
                              ? "border-sky-300 bg-accent text-foreground"
                              : "border-transparent text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                          }`}
                        >
                          <Icon
                            aria-hidden="true"
                            className={`mt-0.5 size-3.5 shrink-0 ${
                              state.status === "done"
                                ? "text-emerald-400"
                                : state.status === "progress"
                                  ? "text-amber-300"
                                  : "text-muted-foreground/60"
                            }`}
                          />
                          <span className="min-w-0 flex-1">
                            {indexLabel(item)}
                            {item.id === "anexo-c" && (
                              <span className="ml-1.5 inline-block rounded-full bg-emerald-400/15 px-1.5 text-[10px] font-semibold uppercase tracking-wide text-emerald-300">
                                Empieza aquí
                              </span>
                            )}
                          </span>
                          {(state.total > 0 || state.practice !== null) && (
                            <span className="shrink-0 pt-px text-[11px] tabular-nums text-muted-foreground">
                              {state.total > 0 && `${state.answered}/${state.total}`}
                              {state.practice && (
                                <span className="sr-only">, práctica entregada</span>
                              )}
                              {state.practice !== null && (
                                <AudioLines
                                  aria-hidden="true"
                                  className={`ml-1 inline size-3 ${state.practice ? "text-emerald-400" : "opacity-40"}`}
                                />
                              )}
                            </span>
                          )}
                          <span className="sr-only">
                            {state.status === "done"
                              ? ", completa"
                              : state.status === "progress"
                                ? ", en curso"
                                : ", pendiente"}
                          </span>
                        </button>
                        {index === lastSession &&
                          lockedLessons.map((number) => (
                            <p
                              key={number}
                              className="flex items-center gap-2 px-2 py-1.5 text-[13px] text-muted-foreground/60"
                            >
                              <LockKeyhole aria-hidden="true" className="size-3.5 shrink-0" />
                              {String(number).padStart(2, "0")} · Se habilita más adelante
                            </p>
                          ))}
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </>
    );
  }

  return (
    <div
      ref={motionRef}
      data-academy-mobile
      data-campus-motion
      className="min-h-dvh bg-background text-foreground print:hidden"
    >
      {preview && (
        <div className="sticky top-0 z-40 border-b border-amber-300/30 bg-slate-950/95 px-3 py-1.5 backdrop-blur sm:px-6">
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2 text-xs sm:text-sm">
              <span className="hidden shrink-0 rounded-full bg-amber-300/15 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-amber-200 sm:inline">
                Vista de estudiante
              </span>
              <label htmlFor="preview-course" className="sr-only">
                Curso que quieres revisar
              </label>
              <select
                id="preview-course"
                value={previewCourse ?? "certamen-de-belleza"}
                onChange={(event) =>
                  void navigate({
                    to: "/academia/campus",
                    search: {
                      preview: true,
                      curso: event.currentTarget.value as PreviewCourseSlug,
                    },
                  })
                }
                className="h-8 min-w-0 max-w-[11rem] rounded-md border border-slate-700 bg-slate-900 px-2 text-xs sm:max-w-none sm:text-sm"
              >
                {previewCourseOptions.map(({ slug, label, ready }) => (
                  <option key={slug} value={slug} disabled={!ready}>
                    {label}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <details className="group relative">
                <summary className="flex h-8 cursor-pointer list-none items-center rounded-md px-2 text-xs text-slate-300 hover:bg-slate-800 [&::-webkit-details-marker]:hidden">
                  ¿Qué veo?
                </summary>
                <p className="absolute right-0 top-full z-50 mt-2 w-[min(22rem,calc(100vw-1.5rem))] rounded-xl border border-slate-700 bg-slate-900 p-3 text-xs leading-relaxed text-slate-300 shadow-2xl">
                  Recorrido del estudiante: {structure.introduction} secciones de introducción
                  (bienvenida, punto de partida y herramientas base) → {structure.sessions} clases
                  (la 1, la 6 y la 12 en vivo en las dos modalidades) → {structure.annexes} anexos ·
                  Además: Videoteca de Oratoria, Estudio de Práctica con Coach Interactivo y Mi
                  ficha con diplomas. Simulación con todas las clases abiertas; puedes grabar tu
                  práctica, pero no se entrega y los cambios son temporales.
                </p>
              </details>
              <Button asChild size="sm" className="h-8 px-2.5 text-xs">
                <Link to="/academia/admin">
                  <ArrowLeft aria-hidden="true" />
                  <span className="hidden sm:inline">Panel administrativo</span>
                  <span className="sm:hidden">Panel</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      )}
      <header
        data-campus-masthead
        className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 border-b border-slate-800 bg-slate-950/60 px-3 py-2 sm:gap-4 sm:px-6 sm:py-4 lg:px-10"
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5 sm:flex-none sm:gap-4">
          <img
            src={fzLogo.url}
            alt="Fernando Zea"
            width={962}
            height={900}
            className="h-8 w-auto shrink-0 object-contain sm:h-14"
          />
          <div className="min-w-0 sm:[overflow-wrap:anywhere]">
            <p className="truncate font-editorial text-base font-semibold sm:whitespace-normal sm:text-2xl">
              {identity.name}
            </p>
            <p className="mt-0.5 truncate text-xs text-muted-foreground sm:mt-1 sm:whitespace-normal sm:text-sm">
              {displayName
                ? `Hola, ${displayName}`
                : "Academia de Oratoria Fernando Zea · Pensar. Cuestionar. Comunicar."}
            </p>
          </div>
        </div>
        <Button
          variant="outline"
          size="icon"
          className="size-10 shrink-0 sm:hidden"
          aria-expanded={mobileMenu}
          aria-controls="campus-menu"
          aria-label={mobileMenu ? "Cerrar menú" : "Abrir menú"}
          onClick={() => setMobileMenu(!mobileMenu)}
        >
          {mobileMenu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </Button>
        <div
          id="campus-menu"
          onClick={(event) => {
            if ((event.target as HTMLElement).closest("button")) setMobileMenu(false);
          }}
          className={`${mobileMenu ? "grid" : "hidden"} w-full grid-cols-3 gap-2 pb-1 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-2 sm:pb-0 [&>button]:rounded-full sm:[&>button]:h-10 sm:[&>button]:px-4`}
        >
          <Button
            variant="outline"
            disabled={practiceInProgress || inSpace}
            aria-expanded={showProfile}
            onClick={() => setShowProfile(!showProfile)}
          >
            {showProfile ? "Cerrar mi ficha" : "Mi ficha"}
          </Button>
          <Button
            variant="outline"
            disabled={practiceInProgress || inSpace}
            aria-controls="course-index"
            onClick={toggleIndex}
          >
            <List aria-hidden="true" />
            <span className="lg:hidden">Índice</span>
            <span className="hidden lg:inline">
              {showIndex ? "Ocultar índice" : "Índice del curso"}
            </span>
          </Button>
          <Button
            variant={inSpace ? "outline" : "default"}
            className="order-first col-span-3 w-full sm:order-none sm:w-auto"
            disabled={practiceInProgress}
            aria-pressed={inSpace}
            onClick={() => (inSpace ? openSpace(null) : openSpace("hub"))}
          >
            {inSpace ? <ArrowLeft aria-hidden="true" /> : <LayoutGrid aria-hidden="true" />}
            {inSpace ? "Volver al curso" : "Espacios de entrenamiento"}
          </Button>
          {space !== null && space !== "hub" && (
            <Button
              variant="outline"
              className="col-span-3 w-full sm:w-auto"
              disabled={practiceInProgress}
              onClick={() => openSpace("hub")}
            >
              <LayoutGrid aria-hidden="true" />
              Todos los espacios
            </Button>
          )}
          {onLogout && (
            <Button
              variant="outline"
              disabled={practiceInProgress || saving === "saving"}
              onClick={() => {
                if (
                  !labPending ||
                  window.confirm("¿Cerrar sesión con cambios pendientes en la Videoteca?")
                )
                  onLogout();
              }}
            >
              Cerrar sesión
            </Button>
          )}
        </div>
      </header>
      {showProfile && (
        <ParticipantProfile
          accountId={accountId}
          preview={preview}
          pageant={course.courseSlug === "certamen-de-belleza"}
          courseName={identity.name}
          onSaved={setSavedProfileName}
          onClose={() => setShowProfile(false)}
        />
      )}
      {showProfile && !preview && <StudentCertificates />}
      {!preview && saving === "error" && (
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-3 px-4 py-3 sm:px-8">
          <p role="alert" className="text-sm text-amber-200">
            {storageFailed
              ? "No se pudo sincronizar. Mantén esta página abierta y vuelve a intentar antes de salir."
              : "No se pudo sincronizar con tu cuenta. Las respuestas pendientes siguen en este navegador."}
          </p>
          <Button variant="outline" size="sm" onClick={retry}>
            Reintentar guardado
          </Button>
        </div>
      )}
      {space === "hub" && (
        <SpacesHub
          onOpen={(next, tab) => openSpace(next, tab)}
          locked={spaceLocks}
          counts={spaceCounts}
          access={preview ? null : course.access}
        />
      )}
      {space === "voz" && (
        <VoiceStudio
          initialTab={spaceTab as VoiceTab | undefined}
          units={course.units}
          answers={answers}
          onAnswer={answer}
          preview={preview}
          accountId={accountId}
          onDraftChange={setPracticeInProgress}
        />
      )}
      {space === "repertorio" && (
        <RepertoireSpace
          initialTab={spaceTab as RepertoireTab | undefined}
          units={course.units}
          answers={answers}
          onAnswer={answer}
          preview={preview}
          accountId={accountId}
          onDraftChange={setPracticeInProgress}
          onOpenLab={() => openSpace("retorica")}
          onOpenUnit={(id) => {
            const target = course.units.findIndex((item) => item.id === id);
            if (target < 0) return;
            openSpace(null);
            choose(target);
          }}
        />
      )}
      {showLab && <OratoryLab onPending={setLabPending} preview={preview} />}
      {showRhetoric && (
        <Suspense
          fallback={
            <p className="px-6 py-16 text-center text-slate-300">
              Abriendo el Laboratorio de Retórica…
            </p>
          }
        >
          <RhetoricLab preview={preview} />
        </Suspense>
      )}
      {space === "simulador" && (
        <Suspense
          fallback={
            <p className="px-6 py-16 text-center text-slate-300">
              Abriendo el Simulador de Conversaciones…
            </p>
          }
        >
          <SimulatorSpace
            course={
              previewCourseSlugs.find((slug) => slug === course.courseSlug) ?? "certamen-de-belleza"
            }
            preview={preview}
            onDraftChange={setPracticeInProgress}
          />
        </Suspense>
      )}
      {studentManual && !inSpace && (
        <div className="mx-auto max-w-6xl px-4 py-5 sm:px-8">
          <ManualReader kind="participant" />
        </div>
      )}
      <div
        hidden={inSpace}
        className={
          inSpace
            ? "hidden"
            : showIndex
              ? "mx-auto grid max-w-[120rem] lg:grid-cols-[17rem_minmax(0,1fr)] 2xl:grid-cols-[19rem_minmax(0,1fr)]"
              : "mx-auto max-w-[100rem]"
        }
      >
        {showIndex && (
          <nav
            id="course-index"
            aria-labelledby="course-index-title"
            className={`course-index-scroll hidden min-w-0 self-start overflow-y-auto overscroll-contain border-r border-border bg-secondary/70 px-3 py-6 lg:sticky lg:block ${preview ? "lg:top-11 lg:max-h-[calc(100dvh-2.75rem)]" : "lg:top-0 lg:max-h-dvh"}`}
          >
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                className="h-8 text-xs text-muted-foreground"
                onClick={toggleIndex}
              >
                <PanelLeftClose aria-hidden="true" /> Ocultar
              </Button>
            </div>
            {courseIndex("course-index-title")}
          </nav>
        )}
        {mobileIndex && (
          <div
            className="fixed inset-0 z-50 flex lg:hidden"
            role="dialog"
            aria-modal="true"
            aria-labelledby="course-index-mobile-title"
          >
            <nav className="h-full w-[86vw] max-w-sm overflow-y-auto overscroll-contain border-r border-border bg-secondary px-3 py-5 shadow-2xl">
              <div className="flex justify-end">
                <Button variant="ghost" size="sm" onClick={() => setMobileIndex(false)}>
                  <X aria-hidden="true" /> Cerrar
                </Button>
              </div>
              {courseIndex("course-index-mobile-title")}
            </nav>
            <button
              type="button"
              aria-label="Cerrar índice"
              className="flex-1 bg-black/60"
              onClick={() => setMobileIndex(false)}
            />
          </div>
        )}
        <main className="min-w-0 px-2.5 py-3 sm:px-6 sm:py-4 lg:px-8 lg:py-5 2xl:px-12">
          <button
            type="button"
            onClick={() => setMobileIndex(true)}
            disabled={practiceInProgress}
            className="mb-3 flex w-full items-center gap-3 rounded-xl border border-border bg-secondary/70 px-3 py-2 text-left lg:hidden"
          >
            <List aria-hidden="true" className="size-4 shrink-0" />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">{indexLabel(unit)}</span>
              <span className="mt-1 block h-1 overflow-hidden rounded-full bg-border">
                <span
                  className="block h-full rounded-full bg-gradient-to-r from-sky-400 to-amber-300"
                  style={{ width: `${percent}%` }}
                />
              </span>
            </span>
            <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{percent} %</span>
          </button>
          {!showIndex && (
            <Button
              variant="outline"
              size="sm"
              className="mb-4 hidden lg:inline-flex"
              onClick={toggleIndex}
            >
              <PanelLeftOpen aria-hidden="true" /> Mostrar índice · {percent} %
            </Button>
          )}
          {resumeIndex >= 0 && !unit.sessionNumber && !references.length && (
            <Button variant="outline" className="mb-4" onClick={() => selectFromIndex(resumeIndex)}>
              Retomar clase {String(course.units[resumeIndex].sessionNumber).padStart(2, "0")}
            </Button>
          )}
          <article
            ref={stageRef}
            data-campus-stage
            data-campus-panel
            style={
              {
                "--seg": (sectionStyles[groups[selected]] ?? sectionStyles.Clases).hex,
              } as CSSProperties
            }
            className={`mx-auto overflow-clip rounded-2xl border border-slate-700/80 bg-slate-950 text-slate-100 shadow-2xl shadow-black/40 ${preview ? "scroll-mt-14" : "scroll-mt-3"}`}
            aria-labelledby="course-unit-title"
            onKeyDown={(event) => {
              if (
                event.target !== heading.current ||
                event.altKey ||
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey
              )
                return;
              if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                event.preventDefault();
                move(event.key === "ArrowLeft" ? -1 : 1);
              }
            }}
          >
            <div
              className={`relative border-b border-slate-800 bg-slate-900 px-4 py-3.5 sm:px-10 sm:py-5 ${narrator.supported && canNarrate ? "sm:pr-52" : ""}`}
            >
              <span
                aria-hidden="true"
                className="absolute inset-x-0 top-0 h-[3px] bg-[linear-gradient(90deg,var(--seg),transparent_85%)]"
              />
              <div className="mb-1 flex items-center justify-between gap-2">
                <p
                  className={`flex min-w-0 items-center gap-2 truncate text-xs font-semibold uppercase tracking-[0.14em] ${(sectionStyles[groups[selected]] ?? sectionStyles.Clases).text}`}
                >
                  {eyebrow(unit, groups[selected])}
                  {streak > 1 && (
                    <span className="hidden items-center gap-1 rounded-full border border-slate-700 px-2 py-0.5 text-[11px] normal-case tracking-normal text-slate-300 sm:inline-flex">
                      <Flame aria-hidden="true" className="size-3 text-amber-300" />
                      {streak} días seguidos
                    </span>
                  )}
                </p>
                {narrator.supported && canNarrate && (
                  <div className="relative flex shrink-0 items-center justify-end gap-1.5 sm:absolute sm:right-10 sm:top-3">
                    <Button
                      variant="outline"
                      size="sm"
                      aria-pressed={narrator.speaking}
                      onClick={() => {
                        narrator.toggle();
                        if (!narrationSeen) {
                          setNarrationSeen(true);
                          try {
                            localStorage.setItem("campus-escuchar-visto", "1");
                          } catch {
                            // The hint may show again next visit.
                          }
                        }
                      }}
                      className={`campus-narrate h-8 rounded-full border-amber-200 bg-amber-300 px-3 font-semibold sm:h-9 sm:px-4 text-slate-950 shadow-lg shadow-amber-500/20 hover:bg-amber-200 hover:text-slate-950 ${narrator.speaking ? "is-speaking" : ""} ${narrationSeen ? "" : "is-new"}`}
                    >
                      {narrator.speaking ? (
                        narrator.loading ? (
                          <LoaderCircle aria-hidden="true" className="size-3.5 animate-spin" />
                        ) : (
                          <Square aria-hidden="true" className="size-3.5" />
                        )
                      ) : (
                        <Volume2 aria-hidden="true" />
                      )}
                      <span className="campus-eq" aria-hidden="true">
                        <i />
                        <i />
                        <i />
                        <i />
                      </span>
                      {narrator.speaking ? "Detener" : "Escuchar"}
                    </Button>
                    <select
                      aria-label="Velocidad de la narración"
                      value={String(narrator.speed)}
                      onChange={(event) => narrator.setSpeed(Number(event.currentTarget.value))}
                      className="h-8 rounded-full border border-amber-200/60 bg-slate-900 px-2 text-sm sm:h-9 font-semibold text-amber-100 tabular-nums focus-visible:outline-2 focus-visible:outline-sky-300"
                    >
                      {narrationSpeeds.map((value) => (
                        <option key={value} value={value}>
                          {value}x
                        </option>
                      ))}
                    </select>
                    {!narrationSeen && (
                      <span className="campus-new-hint pointer-events-none absolute right-0 top-full z-30 mt-2 hidden w-60 sm:block rounded-xl border border-amber-200/70 bg-slate-950 px-3 py-2 text-left text-xs text-slate-100 shadow-xl">
                        <b className="text-amber-200">Nuevo:</b> escucha cada diapositiva con voz
                        natural y elige la velocidad.
                      </span>
                    )}
                  </div>
                )}
              </div>
              <h1
                id="course-unit-title"
                ref={heading}
                tabIndex={-1}
                className={`break-words font-editorial text-[1.4rem] font-semibold leading-tight outline-none sm:text-[1.9rem] ${preview ? "scroll-mt-14" : "scroll-mt-5"}`}
              >
                {displayTitle(unit)}
                {activity && <span className="sr-only">{`. ${activity.title}`}</span>}
              </h1>
              <p className="mt-1.5 text-sm text-slate-300" aria-live="polite">
                {unit.sessionNumber
                  ? ""
                  : `${unit.kind === "annex" ? "Anexo" : "Sección"} ${groupPosition} de ${groupUnits.length} · `}
                {isArchive ? (
                  `Material anterior · ${readingPosition + 1} de ${slides.length}`
                ) : annexTool ? (
                  "Herramienta interactiva de práctica"
                ) : stages.length > 1 ? (
                  <>
                    <span className="font-medium text-white">{stages[currentStage].label}</span>
                    <span className="text-slate-400">
                      {" "}
                      · Etapa {currentStage + 1} de {stages.length}
                    </span>
                  </>
                ) : (
                  `${slide + 1} de ${slideCount}`
                )}
              </p>
              {!annexTool && (
                <div
                  className="mt-2.5 flex max-w-xl gap-1"
                  role="progressbar"
                  aria-label={stages.length > 1 ? "Etapas de la clase" : "Progreso de la sección"}
                  aria-valuemin={1}
                  aria-valuemax={isArchive ? slides.length : slideCount}
                  aria-valuenow={isArchive ? readingPosition + 1 : slide + 1}
                >
                  {(isArchive ? [{ label: "", start: 0, end: slides.length - 1 }] : stages).map(
                    (stage, index) => {
                      const position = isArchive ? readingPosition : slide;
                      const span = stage.end - stage.start + 1;
                      const filled =
                        position > stage.end
                          ? 100
                          : position < stage.start
                            ? 0
                            : ((position - stage.start + 1) / span) * 100;
                      return (
                        <span
                          key={`${stage.label}-${index}`}
                          title={stage.label || undefined}
                          className="campus-stage-seg"
                          style={{ flex: `${Math.max(1, span)} 1 0` }}
                        >
                          <span style={{ width: `${filled}%` }} />
                        </span>
                      );
                    },
                  )}
                </div>
              )}
            </div>
            {!isPractice && (
              <div
                className={`items-center gap-x-3 gap-y-2 border-b border-slate-800 bg-slate-950/80 px-5 py-2 text-xs text-slate-300 sm:px-10 ${slideCardCount > 0 ? "flex" : "hidden"}`}
                aria-live="polite"
              >
                {slideCardCount > 0 && (
                  <span className="rounded-full border border-slate-600 px-2.5 py-1">
                    Exploraste{" "}
                    <b className="text-amber-200">
                      {slideExplored.size} de {slideCardCount}
                    </b>
                  </span>
                )}
              </div>
            )}
            {references.length > 0 && (
              <div className="border-b border-slate-700 px-5 py-3 sm:px-10">
                <Button
                  variant="outline"
                  onClick={returnFromReference}
                  disabled={practiceInProgress}
                >
                  <ArrowLeft aria-hidden="true" /> Volver a la actividad
                </Button>
              </div>
            )}
            {courseComplete &&
              comparisonSlide >= 0 &&
              (isPractice || selected === assessmentIndex) && (
                <div className="border-b border-slate-700 bg-slate-900 px-5 py-3 sm:px-10">
                  <Button
                    variant="outline"
                    disabled={practiceInProgress}
                    onClick={() => choose(assessmentIndex, comparisonSlide)}
                  >
                    Ir a la comparación final
                  </Button>
                </div>
              )}
            {activeRecording && unit.sessionNumber ? (
              <div
                className={`relative isolate overflow-hidden bg-gradient-to-br ${identity.stage} px-4 py-5 sm:px-10 sm:py-8`}
              >
                <div className="relative z-10 mx-auto w-full max-w-[76rem] space-y-4">
                  <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.12em] text-rose-200">
                    <span aria-hidden="true" className="size-2.5 rounded-full bg-rose-400" />
                    {activeRecording.assignment ? "Graba y entrega" : "Graba ahora"}
                  </p>
                  {!activeRecording.assignment && (
                    <div className="rounded-xl border border-slate-600 bg-slate-950/60 p-4 text-slate-100 sm:text-lg">
                      <ReadingText
                        text={(
                          unit.readingEdits?.[activeRecording.step] ??
                          unit.blocks[activeRecording.step].text
                        )
                          .replace(/^\d+\.\s*/, "")
                          .replace(/\s*\*\*Este ejercicio es tu entrega[^*]*\*\*/, "")}
                      />
                    </div>
                  )}
                  {activeRecording.assignment ? (
                    <PracticeStudio
                      key={`entrega-${unit.sessionNumber}`}
                      lesson={unit.sessionNumber}
                      preview={preview}
                      categories={identity.practice.map(({ id }) => id)}
                      assignment={unit.assignment}
                      onDraftChange={setPracticeInProgress}
                      onSubmitted={completeLesson}
                    />
                  ) : (
                    <PracticeStudio
                      key={`${unit.id}:${activeRecording.step}`}
                      lesson={unit.sessionNumber}
                      preview={preview}
                      localPractice
                      guided={{ takes: ["Tu toma de práctica"], goal: activeRecording.goal }}
                      activity={{ id: `ensayo-${activeRecording.step}`, title: "Toma de práctica" }}
                      accountId={preview ? undefined : accountId}
                      draftScope={
                        preview
                          ? undefined
                          : `${accountId}:${unit.id}:ensayo-${activeRecording.step}`
                      }
                      onDraftChange={setPracticeInProgress}
                    />
                  )}
                  {!activeRecording.assignment && (
                    <p className="text-sm text-slate-300">
                      Esta toma es de práctica: revísala, guárdala en este navegador o descárgala.
                      Tu entrega de la clase está en el ejercicio marcado como entrega.
                    </p>
                  )}
                </div>
              </div>
            ) : annexTool ? (
              <div
                className={`relative isolate overflow-hidden bg-gradient-to-br ${identity.stage} px-4 py-5 sm:px-10 sm:py-8`}
              >
                <div className="relative z-10 mx-auto w-full max-w-[76rem]">
                  <AnnexWorkspace
                    key={unit.id}
                    kind={annexTool}
                    unit={unit}
                    units={course.units}
                    answers={answers}
                    onAnswer={(key, value) => answer(unit.id, key, value)}
                    preview={preview}
                    accountId={accountId}
                    onDraftChange={setPracticeInProgress}
                    onOpenUnit={(id) => {
                      const target = course.units.findIndex((item) => item.id === id);
                      if (target >= 0) choose(target);
                    }}
                  />
                </div>
              </div>
            ) : isPractice && unit.sessionNumber ? (
              <PracticeStudio
                key={unit.sessionNumber}
                lesson={unit.sessionNumber}
                preview={preview}
                categories={identity.practice.map(({ id }) => id)}
                assignment={unit.assignment}
                onDraftChange={setPracticeInProgress}
                onSubmitted={completeLesson}
              />
            ) : (
              <div
                data-motion-pointer
                className={`relative isolate flex min-h-[16rem] flex-col justify-start overflow-hidden bg-gradient-to-br ${identity.stage} px-4 py-5 text-base leading-relaxed sm:px-10 sm:py-8 sm:text-lg lg:px-14 2xl:px-20 2xl:py-10`}
              >
                <div data-campus-light aria-hidden="true" />
                <div
                  ref={slideRef}
                  key={`${unit.id}:${slide}`}
                  data-campus-slide={direction}
                  data-campus-reading
                  className="relative z-10 mx-auto w-full max-w-[76rem] space-y-5 2xl:space-y-6"
                >
                  {activity && unit.sessionNumber ? (
                    <>
                      <h2 className="font-display text-3xl leading-tight text-sky-200 sm:text-4xl">
                        {activity.title}
                      </h2>
                      <GuidedActivity
                        unitId={unit.id}
                        lesson={unit.sessionNumber}
                        activity={activity}
                        answers={answers}
                        accountId={accountId}
                        preview={preview}
                        onAnswer={(key, value) => answer(unit.id, key, value)}
                        onSave={preview ? undefined : retry}
                        onDraftChange={setPracticeInProgress}
                        onSubmitted={completeLesson}
                        openReference={openReference}
                        availableReferences={availableReferences}
                      />
                      {!!activity.fields?.length && saveStatus}
                    </>
                  ) : activeExam ? (
                    <ExamSlide
                      key={`${unit.id}:exam:${activeExam.kind}`}
                      exam={activeExam}
                      saved={readExamRecord(answers[`${unit.id}:exam:${activeExam.kind}`])}
                      diagnostic={diagnosticExam?.exam.questions}
                      diagnosticRecord={
                        diagnosticExam
                          ? readExamRecord(answers[`${diagnosticExam.unitId}:exam:diagnostico`])
                          : null
                      }
                      onSave={(record) =>
                        answer(
                          unit.id,
                          `${unit.id}:exam:${activeExam.kind}`,
                          JSON.stringify(record),
                        )
                      }
                    />
                  ) : activeQuiz ? (
                    <QuizSlide key={`${unit.id}:${slide}`} quiz={activeQuiz} lead={leadText} />
                  ) : activeField ? (
                    <>
                      {leadText.length > 0 && (
                        <p
                          className={`text-sm font-semibold uppercase tracking-[0.08em] ${identity.accent}`}
                        >
                          {leadText.join(" · ")}
                        </p>
                      )}
                      <p className="text-sm font-medium text-sky-300">
                        Actividad {questionNumber} de {questionCount}
                        {hasAnswer && " · Respondida"}
                      </p>
                      <SlideResponse
                        key={activeField.key}
                        field={activeField}
                        answers={answers}
                        onSave={preview ? undefined : retry}
                        onAnswer={(key, value) =>
                          answer(
                            unit.answerSource && key.startsWith(`${unit.answerSource.unitId}:`)
                              ? unit.answerSource.unitId
                              : unit.id,
                            key,
                            value,
                          )
                        }
                      />
                      {saveStatus}
                    </>
                  ) : isCover ? (
                    <div className="space-y-6">
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-200">
                        Academia de Oratoria Fernando Zea
                      </p>
                      <h2 className="text-balance font-editorial text-[2.6rem] font-semibold leading-[1.02] text-white sm:text-[4.4rem]">
                        {identity.name}
                      </h2>
                      <p className="max-w-2xl text-lg leading-relaxed text-slate-200 sm:text-2xl">
                        {identity.tagline}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2 text-sm text-slate-200">
                        {[
                          "12 clases",
                          "Mentoría en vivo o autodidacta",
                          "Coach Interactivo",
                          "Diploma con folio verificable",
                        ].map((item) => (
                          <span
                            key={item}
                            className="rounded-full border border-amber-200/25 bg-amber-200/[0.06] px-3.5 py-1.5 text-amber-50"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                      <p className="pt-4 font-editorial text-xl italic text-amber-200 sm:text-2xl">
                        Pensar. Cuestionar. Comunicar.
                      </p>
                      <section
                        aria-label="Quién te entrena"
                        className="flex flex-col gap-4 rounded-2xl border border-slate-700/80 bg-slate-900/60 p-4 sm:flex-row sm:items-center sm:p-5"
                      >
                        <img
                          src="/academia-instructor-campus.webp"
                          alt={`${INSTRUCTOR.name}, instructor del curso`}
                          width={640}
                          height={800}
                          loading="lazy"
                          className="h-40 w-32 shrink-0 rounded-xl object-cover object-top shadow-lg shadow-black/40 ring-1 ring-amber-200/40 sm:h-44 sm:w-[8.8rem]"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200">
                            Quién te entrena
                          </p>
                          <p className="font-editorial text-2xl font-semibold text-white">
                            {INSTRUCTOR.name}
                          </p>
                          <p className="text-sm text-slate-300">{INSTRUCTOR.role}</p>
                          <p className="text-sm leading-relaxed text-slate-300">
                            {INSTRUCTOR.summary}
                          </p>
                          <p className="text-xs text-slate-400">
                            {INSTRUCTOR.highlights.map(({ title }) => title).join(" · ")}
                          </p>
                        </div>
                      </section>
                      <div className="space-y-1 border-t border-slate-700/80 pt-4 text-sm text-slate-400">
                        {visibleBlocks.map((index) => (
                          <p key={index}>
                            <ReadingText
                              text={unit.readingEdits?.[index] ?? unit.blocks[index].text}
                            />
                          </p>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <SlideBody
                      blocks={visibleBlocks.map((index) => ({
                        index,
                        kind: unit.blocks[index].kind === "heading" ? "heading" : "paragraph",
                        text: unit.readingEdits?.[index] ?? unit.blocks[index].text,
                      }))}
                      accent={identity.accent}
                      explored={slideExplored}
                      onExplore={exploreCard}
                    />
                  )}
                </div>
              </div>
            )}
            <nav
              aria-label="Navegación de diapositivas"
              className={`z-20 grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-t border-slate-800 bg-slate-950/90 px-3 py-2.5 backdrop-blur-md sm:gap-4 sm:px-10 sm:py-3 ${isPractice || activeRecording || annexTool ? "" : "sticky bottom-0"}`}
            >
              <Button
                variant="outline"
                className="h-11 justify-self-start rounded-full border-slate-600 bg-transparent px-4 text-slate-100 hover:bg-slate-800 hover:text-white"
                disabled={practiceInProgress || (selected === 0 && slide === 0)}
                onClick={() => move(-1)}
              >
                <ArrowLeft aria-hidden="true" />
                <span className="hidden sm:inline">Anterior</span>
              </Button>
              <p
                aria-hidden="true"
                className="truncate text-center text-xs tabular-nums text-slate-400"
              >
                {annexTool
                  ? ""
                  : `${isArchive ? readingPosition + 1 : slide + 1} / ${isArchive ? slides.length : slideCount}`}
              </p>
              <Button
                className="h-11 justify-self-end rounded-full bg-gradient-to-r from-sky-300 to-sky-200 px-6 font-semibold text-slate-950 shadow-lg shadow-sky-500/20 hover:from-sky-200 hover:to-white"
                disabled={
                  practiceInProgress ||
                  (isArchive
                    ? readingPosition === slides.length - 1
                    : selected === course.units.length - 1 && slide === slideCount - 1)
                }
                onClick={() => move(1)}
              >
                Siguiente
                <ArrowRight aria-hidden="true" />
              </Button>
            </nav>
            <footer className="space-y-3 border-t border-slate-800 bg-slate-900/80 px-5 py-4 sm:px-10">
              {(questionCount > 0 ||
                (unit.sessionNumber && !isPractice && !isArchive) ||
                (guidedCount > 0 && slides.length > 0)) && (
                <div className="flex flex-wrap items-center gap-2">
                  {questionCount > 0 && (
                    <select
                      aria-label="Ir a una pregunta"
                      className="h-9 w-full min-w-0 rounded-md border border-slate-700 bg-slate-950 px-3 text-sm text-slate-300 focus-visible:outline-2 focus-visible:outline-sky-300 sm:w-auto sm:max-w-sm"
                      value={activeField ? String(slide) : ""}
                      disabled={practiceInProgress}
                      onChange={(event) => {
                        if (!event.currentTarget.value) return;
                        const position = Number(event.currentTarget.value);
                        if (questions.some((question) => question.position === position))
                          choose(selected, position);
                      }}
                    >
                      <option value="" disabled>
                        Ir a una pregunta de esta sección
                      </option>
                      {questions.map(({ position, label }, number) => (
                        <option key={position} value={position}>
                          {/^\d+\.\s/.test(label) ? label : `${number + 1}. ${label}`}
                        </option>
                      ))}
                    </select>
                  )}
                  {unit.sessionNumber && !isPractice && !isArchive && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-cyan-200 hover:bg-slate-800 hover:text-white"
                      disabled={practiceInProgress}
                      onClick={() => choose(selected, practiceSlide)}
                    >
                      <AudioLines /> Ir a la entrega de la clase
                    </Button>
                  )}
                  {guidedCount > 0 && slides.length > 0 && (
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={practiceInProgress}
                      onClick={() =>
                        choose(selected, isArchive ? restorePosition(selected) : archiveStart)
                      }
                    >
                      {isArchive
                        ? "Volver al recorrido guiado"
                        : "Consultar material y respuestas anteriores"}
                    </Button>
                  )}
                </div>
              )}
              <p className="text-xs text-slate-500">
                © 2026 Academia de Oratoria Fernando Zea · Material de uso personal.
              </p>
            </footer>
            {finished !== null &&
              (() => {
                const nextIndex = course.units.findIndex(
                  (item) => item.sessionNumber === finished + 1,
                );
                return (
                  <div
                    className="campus-finish fixed inset-0 z-[80] grid place-items-center bg-slate-950/80 p-4 backdrop-blur-sm"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="campus-finish-title"
                  >
                    <div className="campus-finish-card relative w-full max-w-md overflow-hidden rounded-3xl border border-amber-200/40 bg-gradient-to-b from-slate-900 to-slate-950 p-7 text-center shadow-2xl sm:p-9">
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(ellipse_at_center,rgb(252_211_77/0.28),transparent_70%)]"
                      />
                      <span className="relative mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-500 text-amber-950 shadow-lg shadow-amber-500/30">
                        <Trophy aria-hidden="true" className="size-7" />
                      </span>
                      <p className="relative mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
                        Práctica entregada
                      </p>
                      <h2
                        id="campus-finish-title"
                        className="relative mt-2 font-editorial text-3xl font-semibold text-white"
                      >
                        Clase {String(finished).padStart(2, "0")} completada
                      </h2>
                      <p className="relative mt-3 text-sm leading-relaxed text-slate-300">
                        Tu instructor revisará tu grabación con la rúbrica del curso. Cada entrega
                        te acerca a tu diploma.
                      </p>
                      <div className="relative mt-6 flex justify-center gap-1" aria-hidden="true">
                        {Array.from({ length: 12 }, (_, index) => (
                          <span
                            key={index}
                            className={`h-1.5 w-5 rounded-full ${completed.includes(index + 1) ? "bg-amber-300" : "bg-slate-700"}`}
                          />
                        ))}
                      </div>
                      <p className="relative mt-2 text-xs text-slate-400">
                        {completed.length} de 12 prácticas entregadas
                      </p>
                      <div className="relative mt-7 flex flex-col gap-2 sm:flex-row sm:justify-center">
                        {nextIndex >= 0 && (
                          <Button
                            className="h-11 rounded-full bg-amber-300 px-6 font-semibold text-slate-950 hover:bg-amber-200"
                            onClick={() => {
                              setFinished(null);
                              choose(nextIndex, 0);
                            }}
                          >
                            Ir a la clase {String(finished + 1).padStart(2, "0")}
                            <ArrowRight aria-hidden="true" />
                          </Button>
                        )}
                        <Button
                          variant="outline"
                          className="h-11 rounded-full border-slate-600 bg-transparent text-slate-100 hover:bg-slate-800 hover:text-white"
                          onClick={() => setFinished(null)}
                        >
                          Seguir en esta clase
                        </Button>
                      </div>
                    </div>
                  </div>
                );
              })()}
            <div
              role="status"
              aria-live="polite"
              className={`campus-toast fixed bottom-6 left-1/2 z-[70] flex w-[min(28rem,calc(100%-2rem))] items-center gap-3 rounded-2xl border border-amber-300/70 bg-slate-900 px-4 py-3 text-slate-100 shadow-2xl ${toast ? "is-visible" : ""}`}
            >
              {toast && (
                <>
                  <span className="grid size-11 shrink-0 place-items-center rounded-full bg-gradient-to-br from-amber-200 to-amber-600 text-amber-950">
                    <Trophy aria-hidden="true" className="size-5" />
                  </span>
                  <span className="min-w-0">
                    <b className="block text-amber-200">{toast.title}</b>
                    <span className="text-sm text-slate-300">{toast.body}</span>
                  </span>
                </>
              )}
            </div>
          </article>
        </main>
      </div>
    </div>
  );
}

function SlideResponse({
  field,
  answers,
  onAnswer,
  onSave,
}: {
  field: NonNullable<CourseSlide["field"]>;
  answers: Record<string, string>;
  onAnswer: (key: string, value: string) => void;
  onSave?: () => void;
}) {
  const id = `answer-${field.key}`;
  const value = answers[field.key] ?? "";
  const disabled = !!field.disabledWhen && answers[field.disabledWhen] !== "Sí";
  if (field.options) {
    return (
      <fieldset>
        <legend className="mb-5 font-display text-2xl font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-4xl">
          {field.label}
        </legend>
        {field.context && <p className="mb-4 text-sm text-slate-300">{field.context}</p>}
        <div className="flex flex-wrap gap-2 sm:gap-3">
          {field.options.map((option) => (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name={id}
                value={option}
                checked={value === option}
                onChange={() => onAnswer(field.key, option)}
                className="peer sr-only"
              />
              <span className="flex min-h-12 min-w-12 items-center justify-center rounded-lg border border-slate-500 bg-slate-900 px-3 font-semibold text-white peer-checked:border-sky-300 peer-checked:bg-sky-300 peer-checked:text-slate-950 peer-focus-visible:ring-2 peer-focus-visible:ring-sky-300">
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <div className="space-y-2">
      <Label
        htmlFor={id}
        className="block font-display text-2xl font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-4xl"
      >
        {field.label}
      </Label>
      {field.context && <p className="text-sm text-slate-300">{field.context}</p>}
      {onSave && (
        <div className="flex justify-end">
          <Button type="button" className="min-h-11" disabled={disabled} onClick={onSave}>
            Guardar
          </Button>
        </div>
      )}
      {field.type === "textarea" ? (
        <Textarea
          id={id}
          rows={4}
          className="bg-slate-900 text-base text-white"
          placeholder={disabled ? "Disponible si respondiste «Sí»" : "Escribe tu respuesta"}
          maxLength={4000}
          disabled={disabled}
          value={value}
          onChange={(event) => onAnswer(field.key, event.currentTarget.value)}
        />
      ) : (
        <Input
          id={id}
          type={field.type}
          className="max-w-lg bg-slate-900 text-base text-white"
          maxLength={150}
          min={field.type === "number" ? 0 : undefined}
          value={value}
          onChange={(event) => onAnswer(field.key, event.currentTarget.value)}
        />
      )}
    </div>
  );
}

function QuizSlide({ quiz, lead }: { quiz: CourseQuiz; lead: string[] }) {
  const [choice, setChoice] = useState<string>();
  const correct = choice === quiz.answer;
  const answer = quiz.options.find(({ letter }) => letter === quiz.answer);
  return (
    <fieldset className="space-y-5">
      <legend className="sr-only">{quiz.question.replace(/\*\*/g, "")}</legend>
      <p className="text-sm font-semibold uppercase tracking-[0.08em] text-sky-300">
        {lead.length ? lead.join(" · ") : "Comprueba lo aprendido"}
      </p>
      <p
        aria-hidden="true"
        className="font-display text-2xl font-bold leading-tight tracking-[-0.02em] [overflow-wrap:anywhere] sm:text-3xl"
      >
        <ReadingText text={quiz.question} />
      </p>
      <div className="grid gap-2 sm:gap-3">
        {quiz.options.map(({ letter, text }) => {
          const chosen = choice === letter;
          const isAnswer = letter === quiz.answer;
          const state = !choice
            ? "border-slate-500 bg-slate-900/70 hover:border-sky-300"
            : isAnswer
              ? "border-emerald-300 bg-emerald-300/15"
              : chosen
                ? "border-rose-300 bg-rose-300/10"
                : "border-slate-700 bg-slate-900/40 opacity-70";
          return (
            <button
              key={letter}
              type="button"
              disabled={!!choice}
              aria-pressed={chosen}
              onClick={() => setChoice(letter)}
              className={`flex min-h-12 items-start gap-3 rounded-xl border px-4 py-3 text-left text-base text-white transition-colors sm:text-lg ${state}`}
            >
              <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full border border-current text-sm font-semibold">
                {choice && isAnswer ? (
                  <Check size={16} aria-hidden="true" />
                ) : chosen ? (
                  <X size={16} aria-hidden="true" />
                ) : (
                  letter
                )}
              </span>
              <span>
                <ReadingText text={text} />
              </span>
            </button>
          );
        })}
      </div>
      {choice && (
        <div
          role="status"
          className={`rounded-xl border px-4 py-4 text-base sm:text-lg ${correct ? "border-emerald-300/60 bg-emerald-300/10" : "border-amber-300/60 bg-amber-300/10"}`}
        >
          <p className="font-semibold">
            {correct ? "¡Correcto!" : `La respuesta es la ${quiz.answer}) ${answer?.text ?? ""}`}
          </p>
          {quiz.explanation && (
            <p className="mt-1 text-slate-200">
              <ReadingText text={quiz.explanation} />
            </p>
          )}
          <button
            type="button"
            onClick={() => setChoice(undefined)}
            className="mt-3 text-sm text-sky-200 underline underline-offset-4"
          >
            Intentar de nuevo
          </button>
        </div>
      )}
    </fieldset>
  );
}
