import { useEffect, useState } from "react";
import { ArrowLeft, ExternalLink, Film, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { labRequest, loadLabCatalog } from "@/lib/campus-lab-client";
import { LabAnalysisView } from "./LabAnalysisView";
import {
  labTypes,
  readAnalysis,
  youtubeEmbed,
  youtubeThumbnail,
  youtubeWatch,
  type LabActivity,
  type LabCatalog,
  type LabVideo,
} from "@/lib/campus-lab";

function VideoThumbnail({ video }: { video: LabVideo }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="relative aspect-video overflow-hidden bg-secondary">
      {!failed && (
        <img
          src={video.thumbnail || youtubeThumbnail(video.youtube_id)}
          alt=""
          className="size-full object-cover"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
      <span className="absolute inset-0 grid place-items-center bg-black/20">
        <Play aria-hidden="true" className="size-9 rounded-full bg-background/90 p-2 text-gold" />
      </span>
    </div>
  );
}

const normalizeSearch = (value: string) =>
  value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");

export function OratoryLab({
  onPending,
  preview = false,
}: {
  onPending: (pending: boolean) => void;
  preview?: boolean;
}) {
  const [catalog, setCatalog] = useState<LabCatalog>();
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [classification, setClassification] = useState("");
  const [view, setView] = useState<"all" | "favorites" | "history">("all");
  const [selected, setSelected] = useState("");
  const [reflection, setReflection] = useState("");
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [notice, setNotice] = useState("");
  /** A key moment chosen in the analysis: the player restarts there. */
  const [seek, setSeek] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    loadLabCatalog(preview ? "student-preview" : "student")
      .then((data) => {
        if (active) setCatalog(data);
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [preview, revision]);

  const activity = new Map(catalog?.activity.map((row) => [row.video_id, row]));
  const categories = new Map(catalog?.categories.map(({ id, name }) => [id, name]));
  const video = catalog?.videos.find(({ id }) => id === selected);
  const state = activity.get(selected);
  const unsaved = reflection.trim() !== (state?.reflection ?? "");
  useEffect(() => {
    onPending(!!video && (unsaved || busy));
    return () => onPending(false);
  }, [video, unsaved, busy, onPending]);
  const query = normalizeSearch(search.trim());
  const filtered =
    catalog?.videos.filter(
      (item) =>
        (!category || item.category_ids.includes(category)) &&
        (!classification || item.classification === classification) &&
        (!query ||
          normalizeSearch(
            [
              item.title,
              item.description,
              ...item.category_ids.map((id) => categories.get(id)),
            ].join(" "),
          ).includes(query)) &&
        (view === "all" ||
          (view === "favorites"
            ? activity.get(item.id)?.favorite
            : activity.get(item.id)?.viewed_at)),
    ) ?? [];
  if (view === "history")
    filtered.sort((a, b) =>
      (activity.get(b.id)?.viewed_at ?? "").localeCompare(activity.get(a.id)?.viewed_at ?? ""),
    );

  function openVideo(id: string) {
    setSelected(id);
    setSeek(null);
    setReflection(activity.get(id)?.reflection ?? "");
    setFeedback("");
    setNotice("");
  }

  async function update(values: { viewed?: boolean; favorite?: boolean; reflection?: string }) {
    if (busy || !selected) return;
    setBusy(true);
    setFeedback("");
    setNotice("");
    try {
      const result = preview
        ? {
            video_id: selected,
            viewed_at:
              values.viewed === undefined
                ? (state?.viewed_at ?? null)
                : values.viewed
                  ? (state?.viewed_at ?? new Date().toISOString())
                  : null,
            favorite: values.favorite ?? state?.favorite ?? false,
            reflection: values.reflection?.trim() ?? state?.reflection ?? "",
          }
        : await labRequest<LabActivity>("", {
            action: "activity",
            video_id: selected,
            ...values,
          });
      setCatalog(
        (current) =>
          current && {
            ...current,
            activity: [
              ...current.activity.filter(({ video_id }) => video_id !== result.video_id),
              result,
            ],
          },
      );
      if (values.reflection !== undefined) {
        setReflection(result.reflection);
        setNotice(preview ? "Reflexión simulada." : "Reflexión guardada.");
      }
    } catch (reason) {
      setFeedback((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-8" aria-labelledby="lab-title">
      <header data-campus-panel>
        <h1 id="lab-title" className="font-display text-3xl sm:text-4xl">
          Videoteca de Oratoria
        </h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Discursos reales seleccionados por la academia, con su análisis profesional. Aprende a
          comunicar mejor observando, analizando y cuestionando la manera en que otros comunican.
        </p>
      </header>
      {preview && (
        <p className="rounded-md border border-gold/30 px-4 py-3 text-sm text-muted-foreground">
          Vista de estudiante. Los favoritos, videos vistos y reflexiones se simulan hasta que
          salgas de la Videoteca.
        </p>
      )}
      {error && (
        <div className="space-y-2">
          <p role="alert">{error}</p>
          <Button
            variant="outline"
            onClick={() => {
              setError("");
              setRevision(revision + 1);
            }}
          >
            Reintentar
          </Button>
        </div>
      )}
      {!catalog && !error && <p role="status">Cargando biblioteca…</p>}
      {video ? (
        <div className="space-y-5 rounded-xl border border-border bg-card p-4 sm:p-6">
          <Button
            variant="outline"
            disabled={busy}
            onClick={() => {
              if (
                reflection === (state?.reflection ?? "") ||
                window.confirm("¿Volver sin guardar la reflexión?")
              )
                setSelected("");
            }}
          >
            <ArrowLeft aria-hidden="true" /> Volver a la biblioteca
          </Button>
          <div className="space-y-1">
            <h2 className="break-words font-display text-2xl">{video.title}</h2>
            <p className="text-sm text-gold">{labTypes[video.classification]}</p>
            <p className="text-sm text-muted-foreground">
              {video.category_ids
                .map((id) => categories.get(id))
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <iframe
            key={seek ?? "start"}
            id="lab-player"
            className="aspect-video w-full rounded-md bg-background"
            src={
              seek === null
                ? youtubeEmbed(video)
                : youtubeEmbed({ ...video, start_seconds: seek }) + "&autoplay=1"
            }
            title={video.title}
            referrerPolicy="strict-origin-when-cross-origin"
            allow="encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
          <Button asChild variant="outline">
            <a
              href={
                youtubeWatch(video.youtube_id) +
                (video.start_seconds ? "&t=" + video.start_seconds : "")
              }
              target="_blank"
              rel="noopener noreferrer"
            >
              Ver en YouTube <ExternalLink aria-hidden="true" className="size-4" />
            </a>
          </Button>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={busy}
              aria-pressed={!!state?.viewed_at}
              onClick={() => void update({ viewed: !state?.viewed_at })}
            >
              {state?.viewed_at ? "Marcar como pendiente" : "Marcar como visto"}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              aria-pressed={!!state?.favorite}
              onClick={() => void update({ favorite: !state?.favorite })}
            >
              {state?.favorite ? "Quitar de favoritos" : "Guardar en favoritos"}
            </Button>
          </div>
          {video.description && (
            <p className="whitespace-pre-wrap break-words">{video.description}</p>
          )}
          {video.observation && (
            <div>
              <h3 className="font-semibold">Qué observar</h3>
              <p className="mt-1 whitespace-pre-wrap break-words">{video.observation}</p>
            </div>
          )}
          {(() => {
            const analysis = video.analysis_published ? readAnalysis(video.analysis) : null;
            return analysis ? (
              <LabAnalysisView
                analysis={analysis}
                onSeek={(seconds) => {
                  setSeek(seconds);
                  document
                    .getElementById("lab-player")
                    ?.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
              />
            ) : null;
          })()}
          <form
            className="space-y-3 border-t border-border pt-4"
            onSubmit={(event) => {
              event.preventDefault();
              void update({ reflection });
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <Label htmlFor="lab-reflection">Mi reflexión</Label>
              <Button
                type="submit"
                className="min-h-11 shrink-0"
                disabled={busy || reflection.trim() === (state?.reflection ?? "")}
              >
                Guardar
              </Button>
            </div>
            {video.question && (
              <p id="lab-reflection-question" className="whitespace-pre-wrap break-words">
                {video.question}
              </p>
            )}
            <Textarea
              id="lab-reflection"
              aria-describedby={video.question ? "lab-reflection-question" : undefined}
              disabled={busy}
              rows={5}
              maxLength={5000}
              value={reflection}
              onChange={(event) => setReflection(event.currentTarget.value)}
            />
            <p className="text-sm text-muted-foreground">
              {preview
                ? "Esta reflexión solo se guarda en la simulación."
                : "Tu instructor puede consultar lo que guardes."}
            </p>
            {feedback && <p role="alert">{feedback}</p>}
            {notice && <p role="status">{notice}</p>}
          </form>
        </div>
      ) : (
        catalog &&
        (catalog.videos.length === 0 ? (
          <div
            className="space-y-3 rounded-xl border border-border bg-card p-6 sm:p-8"
            role="status"
          >
            <Film aria-hidden="true" className="size-6 text-gold" />
            <h2 className="font-display text-xl">Próximamente en la Videoteca</h2>
            <p className="max-w-xl text-muted-foreground">
              Pronto encontrarás nuevos recursos audiovisuales para observar y analizar cómo
              comunican otras personas.
            </p>
          </div>
        ) : (
          <>
            <nav aria-label="Vistas de la biblioteca" className="flex flex-wrap gap-2">
              {(
                [
                  ["all", "Biblioteca"],
                  ["favorites", "Favoritos"],
                  ["history", "Historial"],
                ] as const
              ).map(([value, label]) => (
                <Button
                  key={value}
                  variant={view === value ? "default" : "outline"}
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                >
                  {label}
                </Button>
              ))}
            </nav>
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="lab-search">Buscar videos</Label>
                <Input
                  type="search"
                  id="lab-search"
                  value={search}
                  onChange={(event) => setSearch(event.currentTarget.value)}
                />
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="lab-category">Categoría</Label>
                <select
                  id="lab-category"
                  className="block w-full rounded-md border border-input bg-background p-2 text-sm"
                  value={category}
                  onChange={(event) => setCategory(event.currentTarget.value)}
                >
                  <option value="">Todas</option>
                  {catalog.categories.map(({ id, name }) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="lab-classification">Tipo de ejemplo</Label>
                <select
                  id="lab-classification"
                  className="block w-full rounded-md border border-input bg-background p-2 text-sm"
                  value={classification}
                  onChange={(event) => setClassification(event.currentTarget.value)}
                >
                  <option value="">Todos</option>
                  {Object.entries(labTypes).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            {!filtered.length && (
              <p className="text-muted-foreground">No hay videos en esta vista.</p>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openVideo(item.id)}
                  className="min-w-0 overflow-hidden rounded-xl border border-border bg-card text-left hover:border-gold/60 focus-visible:outline-2 focus-visible:outline-gold"
                >
                  <VideoThumbnail video={item} />
                  <div className="space-y-2 p-4">
                    <p className="text-xs text-gold">
                      {labTypes[item.classification]}
                      {item.featured ? " · Destacado" : ""}
                    </p>
                    <h2 className="break-words font-display text-lg">{item.title}</h2>
                    <p className="break-words text-xs text-muted-foreground">
                      {item.category_ids
                        .map((id) => categories.get(id))
                        .filter(Boolean)
                        .join(" · ")}
                      {activity.get(item.id)?.viewed_at ? " · Visto" : ""}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </>
        ))
      )}
    </section>
  );
}
