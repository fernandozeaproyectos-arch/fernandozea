import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AccessForm } from "@/components/campus/AccessForm";
import type { SignIn } from "@/components/campus/contracts";
import { CourseReader } from "@/components/campus/CourseReader";
import type { Course } from "@/components/campus/types";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/academia_/campus")({
  head: () => ({
    meta: [
      { title: "Campus | Academia Fernando Zea" },
      { name: "description", content: "Campus privado de oratoria para participantes autorizados de Academia Fernando Zea." },
      { property: "og:title", content: "Campus | Academia Fernando Zea" },
      { property: "og:description", content: "Acceso privado a las clases de oratoria de Academia Fernando Zea." },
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
  | { status: "loading" | "signed-out" | "session-lost" | "denied" | "unavailable" | "logout-failed" }
  | { status: "ready"; course: Course };

function Campus() {
  const [state, setState] = useState<CampusState>({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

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
          if (!controller.signal.aborted) setState({ status: attempt > 0 ? "session-lost" : "signed-out" });
          return;
        }
        const response = await fetch("/api/campus/course", {
          cache: "no-store",
          headers: { Authorization: `Bearer ${data.session.access_token}` },
          signal: AbortSignal.any([controller.signal, AbortSignal.timeout(12000)]),
        });
        if (response.ok) {
          const course: Course = await response.json();
          if (!controller.signal.aborted) setState({ status: "ready", course });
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
  }, [attempt]);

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
      const response = await fetch("/api/campus/logout", { method: "POST", cache: "no-store", signal: AbortSignal.timeout(12000) });
      setState({ status: response.ok ? "signed-out" : "logout-failed" });
    } catch {
      setState({ status: "logout-failed" });
    }
  }

  if (state.status === "signed-out") {
    return <AccessForm signIn={signIn} onAccepted={reloadCourse} />;
  }

  if (state.status === "ready") {
    return (
      <CourseReader
        course={state.course}
        onLogout={() => void logout()}
        loadManual={async () => {
          const { data, error } = await supabase.auth.getSession();
          if (error || !data.session) throw new Error("session");
          const response = await fetch("/api/campus/manual", {
            cache: "no-store",
            headers: { Authorization: `Bearer ${data.session.access_token}` },
            signal: AbortSignal.timeout(15000),
          });
          if (!response.ok) throw new Error("manual");
          return URL.createObjectURL(await response.blob());
        }}
      />
    );
  }

  const messages = {
    loading: "Comprobando tu acceso…",
    "session-lost": "No se pudo mantener tu sesión. Vuelve a iniciar sesión; si el problema continúa, consulta a la academia.",
    denied:
      "Tu sesión no tiene acceso vigente al curso. Si ya tienes inscripción, consulta a la academia.",
    unavailable: "No se pudo cargar el curso. El servicio o la configuración del campus no están disponibles en este momento.",
    "logout-failed": "No se pudo cerrar la sesión. Intenta de nuevo.",
  };

  return (
    <main className="mx-auto max-w-xl space-y-6 px-6 py-20">
      <h1 className="font-display text-3xl">Campus de oratoria</h1>
      <p role="status">{messages[state.status]}</p>
      <div className="flex flex-wrap gap-3">
        {state.status === "session-lost" && <Button onClick={() => setState({ status: "signed-out" })}>Volver a iniciar sesión</Button>}
        {state.status === "unavailable" && <Button onClick={reloadCourse}>Reintentar</Button>}
        {(state.status === "denied" || state.status === "logout-failed") && (
          <Button onClick={() => void logout()}>Cerrar sesión</Button>
        )}
        <Button asChild variant="outline">
          <Link to="/academia">Volver a la academia</Link>
        </Button>
      </div>
    </main>
  );
}
