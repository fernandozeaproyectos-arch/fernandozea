import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { LabContent, ProfileId, ProgressRow, Resource } from "@/lib/rhetoric";
import {
  loadLabState,
  recordActivity,
  type LabState,
  type RecordInput,
} from "@/lib/rhetoric-client";

export type LabView =
  | { name: "home" }
  | { name: "library"; category?: string }
  | { name: "resource"; id: string; stage?: number }
  | { name: "fundamentos" }
  | { name: "hoy" }
  | { name: "detectives" }
  | { name: "transforma" }
  | { name: "ideas" }
  | { name: "ruleta" }
  | { name: "fabrica" }
  | { name: "batalla" }
  | { name: "presion" }
  | { name: "discursos" }
  | { name: "combinaciones" }
  | { name: "antes-despues" }
  | { name: "repertorio" }
  | { name: "progreso" }
  | { name: "evaluaciones" }
  | { name: "diagnostico" }
  | { name: "final" }
  | { name: "perfil" };

type LabContextValue = {
  content: LabContent;
  state: LabState;
  profile: ProfileId;
  resource: (id: string) => Resource | undefined;
  progress: (id: string) => ProgressRow | undefined;
  go: (view: LabView) => void;
  view: LabView;
  /** Saves an exercise; the state refreshes in the background. Never throws: returns an error text. */
  record: (input: RecordInput) => Promise<string | null>;
  refresh: () => Promise<void>;
  preview: boolean;
};

const LabContext = createContext<LabContextValue | null>(null);

export function useLab() {
  const value = useContext(LabContext);
  if (!value) throw new Error("useLab outside the laboratory");
  return value;
}

export function LabProvider({
  content,
  initialState,
  preview,
  children,
}: {
  content: LabContent;
  initialState: LabState;
  preview: boolean;
  children: ReactNode;
}) {
  const [state, setState] = useState(initialState);
  const [view, setView] = useState<LabView>({ name: "home" });
  const pending = useRef<number | undefined>(undefined);
  const resources = useMemo(() => new Map(content.resources.map((r) => [r.id, r])), [content]);
  const progressById = useMemo(
    () => new Map(state.progress.map((row) => [row.resource_id, row])),
    [state],
  );

  const refresh = useCallback(async () => {
    try {
      setState(await loadLabState());
    } catch {
      // Keep the last state; the next record retries.
    }
  }, []);

  const record = useCallback(
    async (input: RecordInput) => {
      try {
        await recordActivity(input);
        window.clearTimeout(pending.current);
        pending.current = window.setTimeout(() => void refresh(), 400);
        return null;
      } catch (reason) {
        return reason instanceof Error ? reason.message : "No se pudo guardar.";
      }
    },
    [refresh],
  );

  const go = useCallback((next: LabView) => {
    setView(next);
    requestAnimationFrame(() =>
      document
        .getElementById("laboratorio-retorica")
        ?.scrollIntoView({ behavior: "smooth", block: "start" }),
    );
  }, []);

  const value = useMemo<LabContextValue>(
    () => ({
      content,
      state,
      profile: state.profile?.profile ?? "general",
      resource: (id) => resources.get(id),
      progress: (id) => progressById.get(id),
      go,
      view,
      record,
      refresh,
      preview,
    }),
    [content, state, resources, progressById, go, view, record, refresh, preview],
  );
  return <LabContext.Provider value={value}>{children}</LabContext.Provider>;
}
