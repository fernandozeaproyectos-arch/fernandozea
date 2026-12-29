import { OratoryLabAdmin } from "@/components/campus/OratoryLabAdmin";
import { SimulatorAdmin } from "@/components/campus/SimulatorAdmin";

const RhetoricAdmin = lazy(() => import("@/components/retorica/RhetoricAdmin"));
import {
  deletedSectionIndex,
  sectionTitleIndex,
  sectionTitleMaxLength,
} from "@/lib/campus-admin-contracts";
import { ChevronDown, ChevronUp, GripVertical, Link2 } from "lucide-react";
import {
  ReadingText,
  readingLinkUrl,
  resizeReadingSelection,
} from "@/components/campus/ReadingText";
import {
  participantFields,
  participantProfileUnit,
  previousProfileLabel,
  readParticipantProfile,
  type SavedAnswer,
} from "@/lib/academy-profile";
import fzLogo from "@/assets/fz-logo.png.asset.json";
import { ManualReader } from "@/components/campus/ManualReader";
import { ClassAccess, InstructorStudio } from "@/components/campus/InstructorStudio";
import { StudentRecord } from "@/components/campus/CertificatePanels";
import { createFileRoute, Link } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import type {
  AdminMutation,
  Applicant,
  QuestionEdit,
  ReadingCatalog,
  ResponseType,
} from "@/lib/campus-admin-contracts";

export const Route = createFileRoute("/academia_/admin")({
  head: () => ({
    meta: [
      { title: "Administración del campus | Academia de Oratoria Fernando Zea" },
      {
        name: "description",
        content:
          "Administración privada del alumnado, clases y materiales de Academia de Oratoria Fernando Zea.",
      },
      {
        property: "og:title",
        content: "Administración del campus | Academia de Oratoria Fernando Zea",
      },
      {
        property: "og:description",
        content: "Panel privado de administración de Academia de Oratoria Fernando Zea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Admin,
});

type QuestionCatalog = {
  source: string;
  units: { id: string; title: string; questions: QuestionEdit[] }[];
  edits: QuestionEdit[];
};

async function adminRequest<T>(
  view: string,
  signal?: AbortSignal,
  mutation?: AdminMutation,
  studentId?: string,
): Promise<T> {
  const { data, error } = await supabase.auth.getSession();
  if (error || !data.session) throw new Error("Inicia sesión con tu cuenta de administrador.");
  const query = new URLSearchParams({ view });
  if (studentId) query.set("student", studentId);
  const response = await fetch(`/api/campus/admin?${query}`, {
    method: mutation ? "POST" : "GET",
    cache: "no-store",
    headers: {
      Authorization: `Bearer ${data.session.access_token}`,
      ...(mutation ? { "Content-Type": "application/json" } : {}),
    },
    body: mutation ? JSON.stringify(mutation) : undefined,
    signal: AbortSignal.any([...(signal ? [signal] : []), AbortSignal.timeout(20000)]),
  });
  if (response.status === 401) throw new Error("Tu sesión caducó. Vuelve a iniciar sesión.");
  if (response.status === 403)
    throw new Error("El acceso a este panel requiere el rol de administrador.");
  if (response.status === 409)
    throw new Error("El manual cambió. Actualiza el panel antes de guardar.");
  if (response.status === 400)
    throw new Error(
      "No se pudo guardar el cambio. Revisa los datos y el estado de la inscripción.",
    );
  if (!response.ok) {
    const details: { error?: string } | null = await response.json().catch(() => null);
    if (details?.error === "campus-program-config") {
      throw new Error(
        "Falta configurar ACADEMY_PROGRAM_ID con el UUID del programa del campus en el servidor. Código ADM-PROGRAMA.",
      );
    }
    if (details?.error === "campus-migrations") {
      throw new Error(
        "Faltan funciones de administración en Supabase. Revisa que se hayan aplicado las migraciones del campus. Código ADM-MIGRACIÓN.",
      );
    }
    if (details?.error === "campus-auth-config") {
      throw new Error(
        "El servidor del campus necesita la URL y la clave pública de Supabase. Código ADM-CONEXIÓN.",
      );
    }
    throw new Error(
      "El servicio de administración no está disponible. Intenta nuevamente. Código ADM-SERVICIO.",
    );
  }
  return response.json() as Promise<T>;
}

function Admin() {
  const [view, setView] = useState<
    "applicants" | "questions" | "reading" | "evaluation" | "simulator" | "lab" | "rhetoric"
  >("applicants");
  return (
    <main data-academy-mobile className="mx-auto max-w-6xl space-y-8 px-5 py-10 sm:px-8">
      <header data-campus-motion data-campus-masthead className="space-y-3">
        <img
          src={fzLogo.url}
          alt="Fernando Zea"
          width={962}
          height={900}
          className="h-16 w-auto object-contain"
        />
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="outline">
            <Link to="/academia/campus" search={{ preview: true }}>
              Ver como estudiante
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link
              to="/academia/guia"
              search={{ curso: "certamen-de-belleza", clase: 0 }}
              target="_blank"
              rel="noopener"
            >
              Guía del instructor
            </Link>
          </Button>
        </div>
        <h1 data-campus-title className="font-display text-3xl sm:text-4xl">
          Administración del campus
        </h1>
      </header>
      <ManualReader kind="instructor" />
      <nav
        aria-label="Administración"
        className="grid grid-cols-2 gap-2 border-b border-border pb-4 sm:flex sm:flex-wrap sm:gap-3 [&>button]:px-2 sm:[&>button]:px-4"
      >
        <Button
          variant={view === "applicants" ? "default" : "outline"}
          aria-pressed={view === "applicants"}
          onClick={() => setView("applicants")}
        >
          Alumnado
        </Button>
        <Button
          variant={view === "questions" ? "default" : "outline"}
          aria-pressed={view === "questions"}
          onClick={() => setView("questions")}
        >
          Preguntas
        </Button>
        <Button
          variant={view === "reading" ? "default" : "outline"}
          aria-pressed={view === "reading"}
          onClick={() => setView("reading")}
        >
          Editar curso
        </Button>
        <Button
          variant={view === "evaluation" ? "default" : "outline"}
          aria-pressed={view === "evaluation"}
          onClick={() => setView("evaluation")}
        >
          Evaluación
        </Button>
        <Button
          variant={view === "simulator" ? "default" : "outline"}
          aria-pressed={view === "simulator"}
          onClick={() => setView("simulator")}
        >
          Simulador
        </Button>
        <Button
          variant={view === "lab" ? "default" : "outline"}
          aria-pressed={view === "lab"}
          onClick={() => setView("lab")}
          className="whitespace-normal"
        >
          Videoteca de Oratoria
        </Button>
        <Button
          variant={view === "rhetoric" ? "default" : "outline"}
          aria-pressed={view === "rhetoric"}
          onClick={() => setView("rhetoric")}
          className="whitespace-normal"
        >
          Laboratorio de Retórica
        </Button>
      </nav>
      {view === "applicants" ? (
        <Applicants />
      ) : view === "questions" ? (
        <Questions />
      ) : view === "reading" ? (
        <ReadingEditor />
      ) : view === "simulator" ? (
        <SimulatorAdmin />
      ) : view === "lab" ? (
        <OratoryLabAdmin />
      ) : view === "rhetoric" ? (
        <Suspense fallback={<p className="text-sm text-muted-foreground">Cargando…</p>}>
          <RhetoricAdmin />
        </Suspense>
      ) : (
        <InstructorStudio />
      )}
    </main>
  );
}

function useAdminData<T>(view: string) {
  const [data, setData] = useState<T>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    void adminRequest<T>(view, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(reason instanceof Error ? reason.message : "Error al cargar.");
      });
    return () => controller.abort();
  }, [view, revision]);

  function refresh() {
    setError("");
    setData(undefined);
    setRevision((current) => current + 1);
  }
  return { data, error, refresh };
}

const statuses: Record<Applicant["status"], string> = {
  pending: "Pendiente",
  active: "Activa",
  expired: "Vencida",
  scheduled: "Programada",
  suspended: "Suspendida",
  revoked: "Revocada",
};

function Applicants() {
  const { data, error, refresh } = useAdminData<Applicant[]>("applicants");
  const [filter, setFilter] = useState("all");
  const [manageAccess, setManageAccess] = useState("");
  const [record, setRecord] = useState("");
  const [reviewStudent, setReviewStudent] = useState("");
  const [pending, setPending] = useState("");
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");

  async function decide(applicant: Applicant, decision: "active" | "suspended" | "revoked") {
    setNotice("");
    setFailure("");
    setPending(applicant.id);
    try {
      await adminRequest("applicants", undefined, {
        action: "access",
        userId: applicant.id,
        decision,
      });
      setNotice(`Inscripción de ${applicant.full_name}: ${statuses[decision].toLowerCase()}.`);
      refresh();
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : "No se pudo guardar.");
    } finally {
      setPending("");
    }
  }

  const rows = data?.filter(({ status }) => filter === "all" || status === filter);
  return (
    <section className="space-y-4" aria-labelledby="applicants-heading">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h2 id="applicants-heading" className="font-display text-2xl">
            Solicitudes e inscripciones
          </h2>
          <p className="text-sm text-muted-foreground">
            Solo se puede aprobar un correo confirmado.
          </p>
        </div>
        <div className="flex items-end gap-3">
          <div className="space-y-2">
            <Label htmlFor="applicant-status">Estado</Label>
            <select
              id="applicant-status"
              value={filter}
              onChange={(event) => setFilter(event.currentTarget.value)}
              className="block rounded-md border border-input bg-background p-2 text-sm"
            >
              <option value="all">Todas</option>
              {Object.entries(statuses).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </div>
          <Button variant="outline" onClick={refresh} disabled={!!pending}>
            Actualizar
          </Button>
        </div>
      </div>
      {notice && <p role="status">{notice}</p>}
      {(error || failure) && <p role="alert">{error || failure}</p>}
      {!data && !error && <p role="status">Cargando solicitudes…</p>}
      {rows?.length === 0 && <p>No hay estudiantes con este estado.</p>}
      {rows?.map((applicant) => (
        <article
          key={applicant.id}
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-4"
        >
          <div className="min-w-0 break-words">
            <h3 className="font-medium">{applicant.full_name}</h3>
            <p className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {applicant.email}
            </p>
            <p className="mt-1 text-sm">
              {statuses[applicant.status]} ·{" "}
              {applicant.confirmed ? "Correo confirmado" : "Correo sin confirmar"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              aria-expanded={reviewStudent === applicant.id}
              onClick={() => setReviewStudent(reviewStudent === applicant.id ? "" : applicant.id)}
            >
              {reviewStudent === applicant.id
                ? "Cerrar ficha y respuestas"
                : "Ver ficha y respuestas"}
            </Button>
            {applicant.status !== "active" && (
              <Button
                disabled={!!pending || !applicant.confirmed}
                onClick={() => void decide(applicant, "active")}
              >
                {applicant.status === "pending" ? "Aprobar" : "Activar acceso"}
              </Button>
            )}
            {applicant.status !== "pending" && (
              <Button
                variant="outline"
                aria-expanded={manageAccess === applicant.id}
                disabled={!!pending}
                onClick={() => setManageAccess(manageAccess === applicant.id ? "" : applicant.id)}
              >
                Curso y clases
              </Button>
            )}
            {applicant.status !== "pending" && (
              <Button
                variant="outline"
                aria-expanded={record === applicant.id}
                disabled={!!pending}
                onClick={() => setRecord(record === applicant.id ? "" : applicant.id)}
              >
                Modalidad y certificado
              </Button>
            )}
            {["active", "scheduled"].includes(applicant.status) && (
              <Button
                variant="outline"
                disabled={!!pending}
                onClick={() => void decide(applicant, "suspended")}
              >
                Suspender
              </Button>
            )}
            {applicant.status !== "revoked" && (
              <Button
                variant="outline"
                disabled={!!pending}
                onClick={() => void decide(applicant, "revoked")}
              >
                {applicant.status === "pending" ? "Rechazar" : "Revocar acceso"}
              </Button>
            )}
          </div>
          {reviewStudent === applicant.id && <ApplicantResponses applicant={applicant} />}
          {manageAccess === applicant.id && applicant.status !== "pending" && (
            <ClassAccess student={applicant.id} />
          )}
          {record === applicant.id && applicant.status !== "pending" && (
            <StudentRecord student={applicant.id} name={applicant.full_name} />
          )}
        </article>
      ))}
    </section>
  );
}

function ApplicantResponses({ applicant }: { applicant: Applicant }) {
  const [rows, setRows] = useState<SavedAnswer[]>();
  const [catalog, setCatalog] = useState<QuestionCatalog>();
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    void adminRequest<SavedAnswer[]>("answers", controller.signal, undefined, applicant.id)
      .then((result) => {
        if (!controller.signal.aborted) setRows(result);
      })
      .catch((reason: unknown) => {
        if (!controller.signal.aborted)
          setError(
            reason instanceof Error ? reason.message : "No se pudieron cargar las respuestas.",
          );
      });
    void adminRequest<QuestionCatalog>("questions", controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setCatalog(result);
      })
      .catch(() => {});
    return () => controller.abort();
  }, [applicant.id, attempt]);

  const stored = Object.fromEntries(
    (rows ?? []).map((row) => [`${row.unit_id}:${row.field_key}`, row.value]),
  );
  const profile = readParticipantProfile(
    stored,
    applicant.full_name === "Participante" ? "" : applicant.full_name,
  );
  const keys = new Map<string, string>();
  if (catalog) {
    for (const question of [...catalog.units.flatMap((unit) => unit.questions), ...catalog.edits]) {
      const prefix =
        question.unit_id === "intro-7-diagnostico" && question.field_key.startsWith("intro-7:")
          ? "intro-7:"
          : `${question.unit_id}:`;
      const field = question.field_key.startsWith(prefix)
        ? question.field_key.slice(prefix.length)
        : question.field_key;
      keys.set(`${prefix}${catalog.source.slice(0, 16)}:${field}`, question.label);
      if (
        catalog.source === "c683b51a4c9fd9657af67757e836b507606817ecafbb27e52008ed081e1774e2" &&
        /^\d+$/.test(field)
      ) {
        keys.set(`${prefix}b${field}`, question.label);
      }
    }
  }
  const written = (rows ?? []).filter((row) => row.unit_id !== participantProfileUnit);
  const sections = [...new Set(written.map((row) => row.unit_id))];

  return (
    <section
      aria-label={`Ficha y respuestas de ${applicant.full_name}`}
      className="w-full space-y-5 border-t border-border pt-5"
    >
      {error && (
        <div className="space-y-2">
          <p role="alert">{error}</p>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setError("");
              setAttempt((current) => current + 1);
            }}
          >
            Reintentar
          </Button>
        </div>
      )}
      {!rows && !error && <p role="status">Cargando ficha y respuestas…</p>}
      {rows && (
        <>
          <p role="status" className="text-sm text-muted-foreground">
            {rows.filter((row) => row.value.trim()).length} respuestas guardadas en la cuenta.
          </p>
          <div className="space-y-3">
            <h4 className="font-semibold">Ficha de participante</h4>
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {participantFields
                .filter(({ key }) => profile[key])
                .map(({ key, label }) => (
                  <div key={key} className="min-w-0 rounded-lg border border-border p-3">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="mt-1 break-words whitespace-pre-wrap">{profile[key]}</dd>
                  </div>
                ))}
            </dl>
          </div>
          <div className="space-y-3">
            <h4 className="font-semibold">Respuestas escritas</h4>
            {written.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay respuestas de actividades sincronizadas con esta cuenta. Si la persona ya
                respondió, debe volver al campus desde la misma pestaña, navegador y dispositivo
                antes de repetir las actividades; allí pueden quedar respuestas pendientes de
                sincronizar.
              </p>
            )}
            {sections.map((id) => (
              <details key={id} className="space-y-3 rounded-lg border border-border p-3">
                <summary className="cursor-pointer text-sm font-medium">
                  {catalog?.units.find((unit) => unit.id === id)?.title ?? id}
                </summary>
                <dl className="space-y-3 text-sm">
                  {written
                    .filter((row) => row.unit_id === id)
                    .map(({ field_key, value }) => (
                      <div key={field_key} className="min-w-0 border-t border-border pt-2">
                        <dt className="text-muted-foreground">
                          {keys.get(`${id}:${field_key}`) ??
                            previousProfileLabel(id, field_key) ??
                            `Respuesta (${field_key})`}
                        </dt>
                        <dd className="mt-1 break-words whitespace-pre-wrap">{value}</dd>
                      </div>
                    ))}
                </dl>
              </details>
            ))}
          </div>
        </>
      )}
    </section>
  );
}

const responseLabels: Record<ResponseType, string> = {
  original: "Formato original",
  text: "Texto libre",
  "yes-no": "Sí o no",
  scale: "Escala del 1 al 10",
};

function SectionOrder({
  units,
  source,
  view,
  refresh,
  disabled,
}: {
  units: { id: string; title: string }[];
  source: string;
  view: "questions" | "reading";
  refresh: () => void;
  disabled: boolean;
}) {
  const [draft, setDraft] = useState(units);
  const [dragging, setDragging] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const changed = draft.some(({ id }, index) => id !== units[index]?.id);

  function move(id: string, position: number) {
    const from = draft.findIndex((unit) => unit.id === id);
    if (from < 0 || from === position) return;
    const reordered = [...draft];
    const [unit] = reordered.splice(from, 1);
    reordered.splice(position, 0, unit);
    setDraft(reordered);
  }

  async function save() {
    setBusy(true);
    setError("");
    try {
      await adminRequest(view, undefined, {
        action: "section-order",
        source,
        unitIds: draft.map(({ id }) => id),
      });
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo guardar el orden.");
    } finally {
      setBusy(false);
    }
  }

  if (units.length < 2) return null;
  return (
    <details className="rounded-lg border border-border p-3">
      <summary className="cursor-pointer font-medium">Reordenar secciones</summary>
      <p className="my-3 text-sm text-muted-foreground">
        Arrastra los títulos o usa las flechas. Guarda el orden para aplicarlo al curso. El orden se
        aplica dentro de cada parte del índice (Bienvenida, Tu punto de partida, Herramientas base,
        Clases y cada grupo de anexos): las partes no se mezclan.
      </p>
      <ol className="space-y-2">
        {draft.map((unit, index) => (
          <li
            key={unit.id}
            draggable={!busy && !disabled}
            onDragStart={(event) => {
              event.dataTransfer.effectAllowed = "move";
              event.dataTransfer.setData("text/plain", unit.id);
              setDragging(unit.id);
            }}
            onDragEnd={() => setDragging("")}
            onDragOver={(event) => {
              if (dragging && !busy && !disabled) event.preventDefault();
            }}
            onDrop={(event) => {
              if (!dragging || busy || disabled || dragging === unit.id) return;
              event.preventDefault();
              const bounds = event.currentTarget.getBoundingClientRect();
              const from = draft.findIndex(({ id }) => id === dragging);
              const after = event.clientY > bounds.top + bounds.height / 2;
              move(dragging, index + Number(after) - Number(from < index));
              setDragging("");
            }}
            className={`flex items-center gap-2 rounded-md border border-border px-2 py-1 ${dragging === unit.id ? "opacity-50" : ""}`}
          >
            <GripVertical
              aria-hidden="true"
              className="size-4 shrink-0 cursor-grab text-muted-foreground"
            />
            <span className="min-w-0 flex-1 break-words text-sm">{unit.title}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={busy || disabled || index === 0}
              aria-label={`Subir ${unit.title}`}
              onClick={() => move(unit.id, index - 1)}
            >
              <ChevronUp aria-hidden="true" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              disabled={busy || disabled || index === draft.length - 1}
              aria-label={`Bajar ${unit.title}`}
              onClick={() => move(unit.id, index + 1)}
            >
              <ChevronDown aria-hidden="true" />
            </Button>
          </li>
        ))}
      </ol>
      {error && (
        <p role="alert" className="mt-3">
          {error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <Button disabled={!changed || busy || disabled} onClick={() => void save()}>
          {busy ? "Guardando…" : "Guardar orden"}
        </Button>
        <Button variant="outline" disabled={!changed || busy} onClick={() => setDraft(units)}>
          Descartar cambios
        </Button>
      </div>
    </details>
  );
}

function SectionActions({
  unit,
  source,
  refresh,
  disabled,
  editTitle = false,
}: {
  unit: { id: string; title: string };
  source: string;
  refresh: () => void;
  disabled: boolean;
  editTitle?: boolean;
}) {
  const [title, setTitle] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function change(index: number, body: string) {
    setBusy(true);
    setError("");
    try {
      await adminRequest("reading", undefined, {
        action: "reading",
        source,
        edit: { unit_id: unit.id, block_index: index, body },
        reset: false,
      });
      setTitle(undefined);
      refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "No se pudo actualizar la sección.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">
        {editTitle && (
          <Button
            variant="outline"
            disabled={disabled || busy || title !== undefined}
            onClick={() => setTitle(unit.title)}
          >
            Editar título de sección
          </Button>
        )}
        <Button
          variant="outline"
          disabled={disabled || busy || title !== undefined}
          onClick={() => {
            if (
              window.confirm(
                `¿Seguro que quieres eliminar «${unit.title}»? La sección desaparecerá del campus. La eliminación es definitiva en el panel.`,
              )
            ) {
              void change(deletedSectionIndex, "deleted");
            }
          }}
        >
          Eliminar sección
        </Button>
      </div>
      {title !== undefined && (
        <form
          className="space-y-2"
          onSubmit={(event) => {
            event.preventDefault();
            if (!disabled && !busy && title.trim() && title.trim() !== unit.title)
              void change(sectionTitleIndex, title.trim());
          }}
        >
          <Label htmlFor="section-title">Título de sección</Label>
          <input
            id="section-title"
            autoFocus
            required
            maxLength={sectionTitleMaxLength}
            disabled={disabled || busy}
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
            className="block w-full rounded-md border border-input bg-background p-2"
          />
          <div className="flex flex-wrap gap-2">
            <Button
              type="submit"
              disabled={disabled || busy || !title.trim() || title.trim() === unit.title}
            >
              Guardar título
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => setTitle(undefined)}
            >
              Cancelar
            </Button>
          </div>
        </form>
      )}
      {error && <p role="alert">{error}</p>}
    </div>
  );
}

function Questions() {
  const { data, error, refresh } = useAdminData<QuestionCatalog>("questions");
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<QuestionEdit>();
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [failure, setFailure] = useState("");
  const unit = data?.units.find(({ id }) => id === selected) ?? data?.units[0];
  const edits = data?.edits.filter(({ unit_id }) => unit_id === unit?.id) ?? [];
  const questions = [
    ...(unit?.questions.map(
      (original) => edits.find(({ field_key }) => field_key === original.field_key) ?? original,
    ) ?? []),
    ...edits.filter(({ field_key }) => field_key.startsWith("custom:")),
  ];

  async function save(question: QuestionEdit, reset = false, message = "Pregunta guardada.") {
    if (!data || busy) return;
    setFailure("");
    setNotice("");
    setBusy(true);
    try {
      await adminRequest("questions", undefined, {
        action: "question",
        source: data.source,
        question,
        reset,
      });
      setNotice(message);
      setEditing(undefined);
      refresh();
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (editing) void save(editing);
  }

  return (
    <section className="space-y-4" aria-labelledby="questions-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="questions-heading" className="font-display text-2xl">
          Preguntas del curso
        </h2>
        <Button
          variant="outline"
          disabled={busy}
          onClick={() => {
            setEditing(undefined);
            refresh();
          }}
        >
          Actualizar
        </Button>
      </div>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      {failure && <p role="alert">{failure}</p>}
      {!data && !error && <p role="status">Cargando preguntas…</p>}
      {data && !unit && <p>No hay secciones disponibles.</p>}
      {data && unit && (
        <>
          <div className="flex flex-wrap items-end gap-4">
            <div className="min-w-0 space-y-2">
              <Label htmlFor="question-unit">Sección del curso</Label>
              <select
                id="question-unit"
                value={unit.id}
                disabled={busy}
                onChange={(event) => {
                  setSelected(event.currentTarget.value);
                  setEditing(undefined);
                }}
                className="block max-w-full rounded-md border border-input bg-background p-2"
              >
                {data.units.map(({ id, title }) => (
                  <option key={id} value={id}>
                    {title}
                  </option>
                ))}
              </select>
            </div>
            <Button
              disabled={busy}
              onClick={() => {
                setFailure("");
                setEditing({
                  unit_id: unit.id,
                  field_key: `custom:${crypto.randomUUID()}`,
                  label: "",
                  response_type: "text",
                  hidden: false,
                });
              }}
            >
              Añadir pregunta
            </Button>
          </div>
          <SectionOrder
            units={data.units}
            source={data.source}
            view="questions"
            refresh={refresh}
            disabled={busy || !!editing}
          />
          <SectionActions
            key={unit.id}
            unit={unit}
            source={data.source}
            refresh={refresh}
            disabled={busy || !!editing}
            editTitle
          />
          {editing && (
            <form
              onSubmit={submit}
              className="space-y-4 rounded-xl border border-border bg-card p-4"
            >
              <div className="space-y-2">
                <Label htmlFor="question-label">Pregunta</Label>
                <Textarea
                  id="question-label"
                  maxLength={1000}
                  required
                  autoFocus
                  disabled={busy}
                  value={editing.label}
                  onChange={(event) => setEditing({ ...editing, label: event.currentTarget.value })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="question-type">Tipo de respuesta</Label>
                <select
                  id="question-type"
                  value={editing.response_type}
                  disabled={busy}
                  onChange={(event) =>
                    setEditing({
                      ...editing,
                      response_type: event.currentTarget.value as ResponseType,
                    })
                  }
                  className="block rounded-md border border-input bg-background p-2"
                >
                  {Object.entries(responseLabels)
                    .filter(
                      ([key]) => key !== "original" || !editing.field_key.startsWith("custom:"),
                    )
                    .map(([key, label]) => (
                      <option key={key} value={key}>
                        {label}
                      </option>
                    ))}
                </select>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.hidden}
                  disabled={busy}
                  onChange={(event) =>
                    setEditing({ ...editing, hidden: event.currentTarget.checked })
                  }
                />{" "}
                Ocultar al alumnado
              </label>
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={busy || !editing.label.trim()}>
                  {busy ? "Guardando…" : "Guardar pregunta"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={busy}
                  onClick={() => setEditing(undefined)}
                >
                  Cancelar
                </Button>
                {!editing.field_key.startsWith("custom:") &&
                  edits.some(({ field_key }) => field_key === editing.field_key) && (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={busy}
                      onClick={() => void save(editing, true, "Pregunta original restaurada.")}
                    >
                      Restaurar original
                    </Button>
                  )}
              </div>
            </form>
          )}
          {!questions.length && <p>Esta sección todavía no tiene preguntas.</p>}
          <ul className="space-y-2">
            {questions.map((question) => (
              <li
                key={question.field_key}
                className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-border p-3"
              >
                <div className="min-w-0 break-words">
                  <p>{question.label}</p>
                  <p className="text-sm text-muted-foreground">
                    {question.hidden ? "Oculta" : "Visible"} ·{" "}
                    {responseLabels[question.response_type]}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    disabled={busy}
                    onClick={() => {
                      setFailure("");
                      setEditing({ ...question });
                    }}
                  >
                    Editar
                  </Button>
                  <Button
                    variant="outline"
                    disabled={busy || !!editing}
                    onClick={() => {
                      if (
                        !question.hidden &&
                        !window.confirm(
                          "¿Eliminar esta pregunta de las diapositivas? Podrás restaurarla y las respuestas guardadas se conservarán.",
                        )
                      )
                        return;
                      void save(
                        { ...question, hidden: !question.hidden },
                        false,
                        question.hidden
                          ? "Pregunta restaurada."
                          : "Pregunta eliminada de las diapositivas.",
                      );
                    }}
                  >
                    {question.hidden ? "Restaurar pregunta" : "Eliminar pregunta"}
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function ReadingEditor() {
  const { data, error, refresh } = useAdminData<ReadingCatalog>("reading");
  const textArea = useRef<HTMLTextAreaElement>(null);
  const [selected, setSelected] = useState("");
  const [editing, setEditing] = useState<{ index: number; body: string }>();
  const [busy, setBusy] = useState(false);
  const [failure, setFailure] = useState("");
  const [notice, setNotice] = useState("");
  const unit = data?.units.find(({ id }) => id === selected) ?? data?.units[0];

  function format(marker: "*" | "**") {
    const input = textArea.current;
    if (!editing || !input) return;
    const { selectionStart: start, selectionEnd: end } = input;
    const selectedText = editing.body.slice(start, end);
    if (!selectedText.trim() || /[\n*]/.test(selectedText)) return;
    const body =
      editing.body.slice(0, start) + marker + selectedText + marker + editing.body.slice(end);
    if (body.length > input.maxLength) return;
    setEditing({ ...editing, body });
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + marker.length, end + marker.length);
    });
  }

  function resizeFont(step: 1 | -1) {
    const input = textArea.current;
    if (!editing || !input) return;
    const result = resizeReadingSelection(
      editing.body,
      input.selectionStart,
      input.selectionEnd,
      step,
    );
    if (!result || result.body.length > input.maxLength) return;
    setEditing({ ...editing, body: result.body });
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(result.start, result.end);
    });
  }

  function insertLink() {
    const input = textArea.current;
    if (!editing || !input) return;
    const { selectionStart: start, selectionEnd: end } = input;
    const selected = editing.body.slice(start, end);
    if (/[\[\]\r\n]/.test(selected)) {
      setFailure("Selecciona texto de una sola línea y sin corchetes para insertar un vínculo.");
      return;
    }
    const address = window.prompt("Dirección del vínculo (https:// o http://)");
    if (address === null) return;
    const href = readingLinkUrl(address);
    if (!href) {
      setFailure("Ingresa una dirección válida que comience con https:// o http://.");
      return;
    }
    const encode = (char: string) => "%" + char.charCodeAt(0).toString(16).toUpperCase();
    const url = href.replace(/[()*]/g, encode);
    const label = selected.trim() ? selected : url.replace(/[\[\]]/g, encode);
    const body =
      editing.body.slice(0, start) + "[" + label + "](" + url + ")" + editing.body.slice(end);
    if (body.length > input.maxLength) {
      setFailure("El vínculo supera el límite de texto de la diapositiva.");
      return;
    }
    setFailure("");
    setEditing({ ...editing, body });
    requestAnimationFrame(() => {
      input.focus();
      input.setSelectionRange(start + 1, start + 1 + label.length);
    });
  }

  async function save(reset: boolean) {
    if (!data || !unit || !editing || busy) return;
    const block = unit.blocks.find(({ index }) => index === editing.index);
    if (!block) return;
    setBusy(true);
    setFailure("");
    setNotice("");
    try {
      await adminRequest("reading", undefined, {
        action: "reading",
        source: data.source,
        edit: {
          unit_id: unit.id,
          block_index: block.index,
          body: reset ? (block.edited ?? block.original) : editing.body,
        },
        reset,
      });
      const label = block.index === sectionTitleIndex ? "Título de sección" : "Texto";
      setNotice(reset ? `${label} original restaurado.` : `${label} actualizado en el campus.`);
      setEditing(undefined);
      refresh();
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : "No se pudo guardar.");
    } finally {
      setBusy(false);
    }
  }

  async function setBlockHidden(
    block: NonNullable<typeof unit>["blocks"][number],
    hidden: boolean,
  ) {
    if (!data || !unit || busy || editing) return;
    if (
      hidden &&
      !window.confirm(
        "¿Eliminar este contenido de las diapositivas? Podrás restaurarlo desde este panel.",
      )
    )
      return;
    setBusy(true);
    setFailure("");
    setNotice("");
    try {
      await adminRequest("reading", undefined, {
        action: "reading",
        source: data.source,
        edit: { unit_id: unit.id, block_index: block.index, body: "hidden" },
        reset: false,
        hidden,
      });
      setNotice(hidden ? "Contenido eliminado de las diapositivas." : "Contenido restaurado.");
      refresh();
    } catch (reason) {
      setFailure(reason instanceof Error ? reason.message : "No se pudo actualizar el contenido.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-5" aria-labelledby="reading-heading">
      <h2 id="reading-heading" className="font-display text-2xl">
        Contenido del curso
      </h2>
      <p className="text-sm text-muted-foreground">
        Cambia el título que aparece en la navegación o edita el contenido de las diapositivas. Los
        ejercicios se editan en Preguntas.
      </p>
      {notice && <p role="status">{notice}</p>}
      {failure && !editing && <p role="alert">{failure}</p>}
      {error && (
        <div className="space-y-2">
          <p role="alert">{error}</p>
          <Button variant="outline" onClick={refresh}>
            Reintentar
          </Button>
        </div>
      )}
      {!data && !error && <p role="status">Cargando contenido…</p>}
      {data && !unit && <p>El curso todavía no tiene texto editable.</p>}
      {data && unit && (
        <>
          <div className="space-y-2">
            <Label htmlFor="reading-unit">Sección del curso</Label>
            <select
              id="reading-unit"
              value={unit.id}
              disabled={busy || !!editing}
              onChange={(event) => setSelected(event.currentTarget.value)}
              className="block max-w-full rounded-md border border-input bg-background p-2"
            >
              {data.units.map(({ id, title }) => (
                <option key={id} value={id}>
                  {title}
                </option>
              ))}
            </select>
          </div>
          <SectionOrder
            units={data.units}
            source={data.source}
            view="reading"
            refresh={refresh}
            disabled={busy || !!editing}
          />
          <SectionActions
            key={unit.id}
            unit={unit}
            source={data.source}
            refresh={refresh}
            disabled={busy || !!editing}
          />
          <div className="divide-y divide-border rounded-xl border border-border bg-card px-4 sm:px-6">
            {unit.blocks.map((block) => {
              const current = block.edited ?? block.original;
              const sectionTitle = block.index === sectionTitleIndex;
              const heading = block.kind === "heading";
              return (
                <div key={block.index} className="space-y-3 py-4">
                  {editing?.index === block.index ? (
                    <form
                      className="space-y-3"
                      onSubmit={(event) => {
                        event.preventDefault();
                        void save(false);
                      }}
                    >
                      <Label htmlFor="reading-body">
                        {sectionTitle
                          ? "Título de sección"
                          : heading
                            ? "Título"
                            : "Texto de la diapositiva"}
                      </Label>
                      {sectionTitle ? (
                        <input
                          id="reading-body"
                          className="block w-full rounded-md border border-input bg-background px-3 py-2 text-base"
                          autoFocus
                          maxLength={sectionTitleMaxLength}
                          required
                          disabled={busy}
                          value={editing.body}
                          onChange={(event) =>
                            setEditing({ ...editing, body: event.currentTarget.value })
                          }
                        />
                      ) : (
                        <>
                          <div
                            className="flex flex-wrap gap-2"
                            role="group"
                            aria-label="Formato de texto"
                          >
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => format("**")}
                            >
                              Negrita
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={() => format("*")}
                            >
                              Cursiva
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              aria-label="Aumentar tamaño de fuente"
                              title="Aumentar tamaño de fuente"
                              onClick={() => resizeFont(1)}
                            >
                              <span aria-hidden="true" className="text-base">
                                A
                              </span>
                              <ChevronUp aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              aria-label="Disminuir tamaño de fuente"
                              title="Disminuir tamaño de fuente"
                              onClick={() => resizeFont(-1)}
                            >
                              <span aria-hidden="true" className="text-sm">
                                A
                              </span>
                              <ChevronDown aria-hidden="true" />
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={insertLink}
                            >
                              <Link2 aria-hidden="true" />
                              Vínculo
                            </Button>
                          </div>
                          <p id="reading-format-help" className="text-xs text-muted-foreground">
                            Selecciona texto para aplicarle formato.
                          </p>
                          <Textarea
                            id="reading-body"
                            ref={textArea}
                            aria-describedby="reading-format-help"
                            autoFocus
                            rows={heading ? 2 : 6}
                            maxLength={12000}
                            required
                            disabled={busy}
                            value={editing.body}
                            onChange={(event) =>
                              setEditing({ ...editing, body: event.currentTarget.value })
                            }
                          />
                          <details className="rounded-md border border-border p-3">
                            <summary className="cursor-pointer text-sm">Vista previa</summary>
                            <p
                              className={`mt-3 whitespace-pre-wrap [overflow-wrap:anywhere] ${heading ? "font-display text-3xl font-bold leading-tight tracking-[-0.02em] sm:text-4xl" : "font-sans leading-relaxed sm:text-xl"}`}
                            >
                              <ReadingText text={editing.body} />
                            </p>
                          </details>
                        </>
                      )}
                      {failure && <p role="alert">{failure}</p>}
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="submit"
                          disabled={busy || !editing.body.trim() || editing.body.trim() === current}
                        >
                          {busy ? "Guardando…" : sectionTitle ? "Guardar título" : "Guardar texto"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={busy}
                          onClick={() => {
                            setEditing(undefined);
                            setFailure("");
                          }}
                        >
                          Cancelar
                        </Button>
                        {block.edited !== undefined && (
                          <Button
                            type="button"
                            variant="outline"
                            disabled={busy}
                            onClick={() => void save(true)}
                          >
                            Restaurar original
                          </Button>
                        )}
                      </div>
                    </form>
                  ) : (
                    <div className="flex flex-wrap items-start justify-between gap-3 sm:flex-nowrap">
                      <p
                        className={`min-w-0 whitespace-pre-wrap [overflow-wrap:anywhere] ${heading ? "font-display text-lg" : "text-sm"}`}
                      >
                        {sectionTitle && (
                          <span className="mb-1 block text-xs text-muted-foreground">
                            Título en la navegación
                          </span>
                        )}
                        {block.hidden && (
                          <span className="mb-1 block text-xs text-muted-foreground">
                            Eliminado de las diapositivas
                          </span>
                        )}
                        {sectionTitle || block.edited === undefined ? (
                          current
                        ) : (
                          <ReadingText text={current} />
                        )}
                      </p>
                      <div className="flex shrink-0 flex-wrap gap-2">
                        {block.hidden ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy || !!editing}
                            onClick={() => void setBlockHidden(block, false)}
                          >
                            Restaurar contenido
                          </Button>
                        ) : (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              disabled={busy || !!editing}
                              onClick={() => {
                                setNotice("");
                                setFailure("");
                                setEditing({ index: block.index, body: current });
                              }}
                            >
                              {sectionTitle
                                ? "Editar título de sección"
                                : heading
                                  ? "Editar título"
                                  : "Editar texto"}
                            </Button>
                            {!sectionTitle && (
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={busy || !!editing}
                                onClick={() => void setBlockHidden(block, true)}
                              >
                                {heading ? "Eliminar título" : "Eliminar texto"}
                              </Button>
                            )}
                          </>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </>
      )}
    </section>
  );
}
