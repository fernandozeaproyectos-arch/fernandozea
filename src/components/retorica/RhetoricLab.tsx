import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { LabContent } from "@/lib/rhetoric";
import { loadLabContent, loadLabState, type LabState } from "@/lib/rhetoric-client";
import { LabProvider, useLab } from "./lab-context";
import { Home, Library } from "./Home";
import { ResourceSheet } from "./ResourceSheet";
import {
  AntesDespues,
  Batalla,
  Combinaciones,
  Detectives,
  Discursos,
  Fabrica,
  Fundamentos,
  Ideas,
  Presion,
  Ruleta,
  Transforma,
} from "./Dynamics";
import { Diagnostico, Evaluaciones, Final, Hoy, Perfil, Progreso, Repertorio } from "./Personal";

function Router() {
  const { view } = useLab();
  switch (view.name) {
    case "home":
      return <Home />;
    case "library":
      return <Library key={view.category ?? "all"} category={view.category} />;
    case "resource":
      return <ResourceSheet key={view.id} id={view.id} initialStage={view.stage} />;
    case "fundamentos":
      return <Fundamentos />;
    case "hoy":
      return <Hoy />;
    case "detectives":
      return <Detectives />;
    case "transforma":
      return <Transforma />;
    case "ideas":
      return <Ideas />;
    case "ruleta":
      return <Ruleta />;
    case "fabrica":
      return <Fabrica />;
    case "batalla":
      return <Batalla />;
    case "presion":
      return <Presion />;
    case "discursos":
      return <Discursos />;
    case "combinaciones":
      return <Combinaciones />;
    case "antes-despues":
      return <AntesDespues />;
    case "repertorio":
      return <Repertorio />;
    case "progreso":
      return <Progreso />;
    case "evaluaciones":
      return <Evaluaciones />;
    case "diagnostico":
      return <Diagnostico />;
    case "final":
      return <Final />;
    case "perfil":
      return <Perfil />;
  }
}

/** The Laboratorio de Retórica e Impacto, shared by every course of the campus. */
export default function RhetoricLab({ preview = false }: { preview?: boolean }) {
  const [data, setData] = useState<{ content: LabContent; state: LabState } | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    Promise.all([loadLabContent(), loadLabState()])
      .then(([content, state]) => active && setData({ content, state }))
      .catch(
        (reason) =>
          active &&
          setError(reason instanceof Error ? reason.message : "No se pudo abrir el laboratorio."),
      );
    return () => {
      active = false;
    };
  }, [attempt]);
  return (
    <div
      id="laboratorio-retorica"
      className="campus-rhetoric scroll-mt-4 bg-slate-950 text-slate-100"
    >
      <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        {preview && (
          <p className="mb-4 rounded-xl border border-sky-300/30 bg-sky-300/10 px-4 py-2 text-sm text-sky-100">
            Vista de estudiante: lo que practiques se guarda en el progreso de tu propia cuenta de
            administrador.
          </p>
        )}
        {data ? (
          <LabProvider content={data.content} initialState={data.state} preview={preview}>
            <Router />
          </LabProvider>
        ) : error ? (
          <div className="space-y-4 rounded-3xl border border-slate-700 bg-slate-900/60 p-6">
            <p className="text-amber-200">{error}</p>
            <Button
              variant="outline"
              className="rounded-full"
              onClick={() => setAttempt((n) => n + 1)}
            >
              Reintentar
            </Button>
          </div>
        ) : (
          <p className="flex items-center gap-2 py-20 text-slate-300" role="status">
            <Loader2 className="size-5 animate-spin" aria-hidden="true" /> Abriendo el Laboratorio
            de Retórica…
          </p>
        )}
      </div>
    </div>
  );
}
