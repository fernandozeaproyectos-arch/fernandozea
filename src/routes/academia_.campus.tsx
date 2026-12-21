import { ContinuousReader } from "@/components/campus/ContinuousReader";
import { continuousTitle, type ContinuousCourse } from "@/lib/continuous-program";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { getOwnAccount } from "@/lib/account.functions";
import { useEffect, useState } from "react";
import { AccessForm } from "@/components/campus/AccessForm";
import type { SignIn } from "@/components/campus/contracts";
import { CourseReader } from "@/components/campus/CourseReader";
import type { Course } from "@/components/campus/types";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { previewCourseSlugs, type PreviewCourseSlug } from "@/lib/campus-preview-courses";

export const Route = createFileRoute("/academia_/campus")({
  validateSearch: (
    search,
  ): { preview?: boolean; program?: "continuo"; curso?: PreviewCourseSlug } =>
    search.program === "continuo"
      ? { program: "continuo" }
      : search.preview === true
        ? previewCourseSlugs.includes(search.curso as PreviewCourseSlug)
          ? { preview: true, curso: search.curso as PreviewCourseSlug }
          : { preview: true }
        : {},
  head: () => ({
    meta: [
      { title: "Campus | Academia de Oratoria Fernando Zea" },
      {
        name: "description",
        content:
          "Campus privado de oratoria para participantes autorizados de Academia de Oratoria Fernando Zea.",
      },
      { property: "og:title", content: "Campus | Academia de Oratoria Fernando Zea" },
      {
        property: "og:description",
        content: "Acceso privado a las clases de oratoria de Academia de Oratoria Fernando Zea.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: Campus,
});

const signIn: SignIn = async (credentials) => {
  const { error } = await supabase.auth.signInWithPassword(credentials);
  return {
    status: !error
      ? "accepted"
      : !error.status || error.status >= 500 || error.status === 429
        ? "unavailable"
        : "denied",
  };
};

type CampusState =
  | {
      status:
        "loading" | "signed-out" | "session-lost" | "denied" | "unavailable" | "logout-failed";
    }
  | { status: "ready"; course: Course; accountId: string }
  | { status: "continuous"; course: ContinuousCourse; accountId: string };

function Campus() {
  const { preview, program, curso } = Route.useSearch();
  return (
    <CampusMode
      key={program ?? (preview ? `preview-${curso ?? ""}` : "student")}
      preview={preview === true}
      previewCourse={curso}
      continuous={program === "continuo"}
    />
  );
}

function CampusMode({
  preview,
  previewCourse,
  continuous,
}: {
  preview: boolean;
  previewCourse?: PreviewCourseSlug;
  continuous: boolean;
}) {
  const [state, setState] = useState<CampusState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  const [participantName, setParticipantName] = useState("");
  const [studentManual, setStudentManual] = useState(false);
  const readAccount = useServerFn(getOwnAccount);

  function reloadCourse() {
    setState({ status: "loading" });
    setAttempt((current) => current + 1);
  }

  useEffect(() => {
    const controller = new AbortController();
    async function loadCourse() {
      try {
        const { data, error } = await supabase.auth.getSession();
        if (error) throw error;
        if (!data.session) {
          if (!controller.signal.aborted)
            setState({ status: attempt > 0 ? "session-lost" : "signed-out" });
          return;
        }
        const response = await fetch(
          continuous
            ? "/api/campus/course?program=continuo"
            : preview
              ? `/api/campus/course?view=student-preview${previewCourse ? `&curso=${previewCourse}` : ""}`
              : "/api/campus/course",
          {
            cache: "no-store",
            headers: { Authorization: `Bearer ${data.session.access_token}` },
            signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
          },
        );
        if (response.ok) {
          if (continuous) {
            const course: ContinuousCourse = await response.json();
            if (!controller.signal.aborted)
              setState({ status: "continuous", course, accountId: data.session.user.id });
            return;
          }
          const course: Course = await response.json();
          if (controller.signal.aborted) return;
          setParticipantName("");
          setStudentManual(false);
          setState({ status: "ready", course, accountId: data.session.user.id });
          void readAccount()
            .then(({ profile, isAdmin }) => {
              if (!controller.signal.aborted) {
                setStudentManual(isAdmin === false);
                setParticipantName(
                  profile?.preferred_name?.trim() ||
                    profile?.full_name?.trim().split(/\s+/)[0] ||
                    "",
                );
              }
            })
            .catch(() => {
              // A missing profile name does not affect the authorized course.
            });
        } else if (!controller.signal.aborted) {
          setState({
            status:
              response.status === 401
                ? "session-lost"
                : response.status === 403
                  ? "denied"
                  : "unavailable",
          });
        }
      } catch {
        if (!controller.signal.aborted) setState({ status: "unavailable" });
      }
    }
    void loadCourse();
    return () => controller.abort();
  }, [attempt, continuous, preview, previewCourse, readAccount]);

  useEffect(() => {
    function restore(event: PageTransitionEvent) {
      if (event.persisted) reloadCourse();
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  async function logout() {
    setState({ status: "loading" });
    try {
      const { error } = await supabase.auth.signOut({ scope: "local" });
      if (error) throw error;
      const response = await fetch("/api/campus/logout", {
        method: "POST",
        cache: "no-store",
        signal: AbortSignal.timeout(12000),
      });
      setState({ status: response.ok ? "signed-out" : "logout-failed" });
    } catch {
      setState({ status: "logout-failed" });
    }
  }

  if (state.status === "signed-out") {
    return (
      <AccessForm
        signIn={signIn}
        title={continuous ? continuousTitle : undefined}
        onAccepted={reloadCourse}
        footer={
          <>
            <Link
              to="/reset-password"
              search={{ solicitar: true }}
              className="inline-flex items-center underline"
            >
              No recuerdo mi contraseña
            </Link>
            {continuous ? (
              <a href="/academia#entrenamiento-continuo" className="underline">
                Solicitar inscripción al entrenamiento
              </a>
            ) : (
              <Link to="/academia/registro" className="underline">
                Crear cuenta y solicitar acceso
              </Link>
            )}
            <Link to="/academia/admin" className="text-sm underline">
              Administración del campus
            </Link>
          </>
        }
      />
    );
  }

  if (state.status === "continuous")
    return (
      <ContinuousReader
        course={state.course}
        accountId={state.accountId}
        onLogout={() => void logout()}
      />
    );

  if (state.status === "ready") {
    return (
      <CourseReader
        key={state.accountId}
        course={state.course}
        accountId={state.accountId}
        participantName={participantName}
        preview={preview}
        previewCourse={previewCourse}
        studentManual={
          studentManual && !preview && state.course.courseSlug === "certamen-de-belleza"
        }
        onLogout={() => void logout()}
      />
    );
  }

  const messages = {
    loading: "Comprobando tu acceso…",
    "session-lost":
      "No se pudo mantener tu sesión. Vuelve a iniciar sesión; si el problema continúa, consulta a la Academia de Oratoria.",
    denied: continuous
      ? "Tu cuenta aún no tiene una inscripción vigente al Entrenamiento Continuo de Oratoria."
      : preview
        ? "La vista de estudiante para revisión requiere una cuenta con el rol de administrador."
        : "Tu cuenta aún no tiene una inscripción vigente. Si acabas de registrarte, confirma tu correo y espera a que la Academia de Oratoria apruebe tu solicitud.",
    unavailable:
      "No se pudo cargar el curso. El servicio o la configuración del campus no están disponibles en este momento.",
    "logout-failed": "No se pudo cerrar la sesión. Intenta de nuevo.",
  };

  return (
    <main data-academy-mobile className="mx-auto max-w-xl space-y-6 px-6 py-20">
      <h1 className="font-display text-3xl">Campus de oratoria</h1>
      <p role="status">{messages[state.status]}</p>
      <div className="flex flex-wrap gap-3">
        {state.status === "session-lost" && (
          <Button onClick={() => setState({ status: "signed-out" })}>
            Volver a iniciar sesión
          </Button>
        )}
        {state.status === "session-lost" && (
          <Button asChild variant="outline">
            <Link to="/reset-password" search={{ solicitar: true }}>
              No recuerdo mi contraseña
            </Link>
          </Button>
        )}
        {state.status === "unavailable" && <Button onClick={reloadCourse}>Reintentar</Button>}
        {preview && (
          <Button asChild variant="outline">
            <Link to="/academia/admin">Volver al panel administrativo</Link>
          </Button>
        )}
        {state.status === "denied" && !preview && (
          <>
            <Button onClick={reloadCourse}>Revisar mi acceso</Button>
            <Button asChild variant="outline">
              <Link to="/academia/admin">Administración del campus</Link>
            </Button>
          </>
        )}
        {(state.status === "denied" || state.status === "logout-failed") && (
          <Button onClick={() => void logout()}>Cerrar sesión</Button>
        )}
        <Button asChild variant="outline">
          <Link to="/academia">Volver a la Academia de Oratoria</Link>
        </Button>
      </div>
    </main>
  );
}
