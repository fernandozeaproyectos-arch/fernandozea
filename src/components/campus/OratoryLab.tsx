import { useEffect, useState } from "react";
import { ArrowLeft, Check, ExternalLink, Film, Heart, Play, Search, Star } from "lucide-react";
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
    <div className="relative aspect-video overflow-hidden bg-[radial-gradient(ellipse_at_30%_20%,#1e293b,#020617)]">
      {!failed && (
        <img
          src={video.thumbnail || youtubeThumbnail(video.youtube_id)}
          alt=""
          className="size-full object-cover transition duration-500 group-hover:scale-[1.04]"
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
        />
      )}
      <span className="absolute inset-0 grid place-items-center bg-gradient-to-t from-slate-950/70 via-transparent to-transparent">
        <Play
          aria-hidden="true"
          className="size-12 rounded-full bg-white/95 p-3 pl-3.5 text-slate-950 shadow-xl transition duration-300 group-hover:scale-110"
        />
      </span>
    </div>
  );
}

const typeTone: Record<string, string> = {
  good: "border-emerald-300/30 bg-emerald-400/10 text-emerald-200",
  bad: "border-rose-300/30 bg-rose-400/10 text-rose-200",
  mixed: "border-amber-300/30 bg-amber-300/10 text-amber-100",
};

function TypeBadge({ type }: { type: string }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold uppercase tracking-[0.08em] ${typeTone[type] ?? typeTone.mixed}`}
    >
      {labTypes[type as keyof typeof labTypes] ?? type}
    </span>
  );
}

const field =
  "block h-11 w-full rounded-xl border border-slate-700 bg-slate-950/70 px-3 text-sm text-white focus-visible:border-amber-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200/30";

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
    // From a card far down the list, the video starts at the top of the screen.
    requestAnimationFrame(() =>
      document.getElementById("lab-detail")?.scrollIntoView({ block: "start" }),
    );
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
    <section
      className="mx-auto max-w-6xl space-y-6 px-4 py-8 text-slate-100 sm:px-8"
      aria-labelledby="lab-title"
    >
      <header
        data-campus-panel
        className="campus-rise relative overflow-hidden rounded-3xl border border-slate-700/80 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-950 px-6 py-8 shadow-2xl sm:px-10 sm:py-10"
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_90%_0%,rgb(252_211_77/0.16),transparent_55%)]"
        />
        <p className="relative text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
          Tronco común · Todos los cursos
        </p>
        <h1
          id="lab-title"
          className="relative mt-2 font-editorial text-[2.3rem] font-semibold leading-tight text-white sm:text-5xl"
        >
          Videoteca de Oratoria
        </h1>
        <p className="relative mt-3 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
          Discursos reales seleccionados por la academia, con su análisis profesional. Aprende a
          comunicar mejor observando, analizando y cuestionando la manera en que otros comunican.
        </p>
        {catalog && catalog.videos.length > 0 && (
          <p className="relative mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm text-slate-400">
            <span>
              <strong className="font-semibold text-white">{catalog.videos.length}</strong> videos
            </span>
            <span>
              <strong className="font-semibold text-white">
                {catalog.activity.filter((row) => row.viewed_at).length}
              </strong>{" "}
              vistos
            </span>
            <span>
              <strong className="font-semibold text-white">
                {catalog.activity.filter((row) => row.favorite).length}
              </strong>{" "}
              favoritos
            </span>
          </p>
        )}
      </header>
      {preview && (
        <p className="rounded-xl border border-amber-200/20 bg-amber-200/[0.04] px-4 py-3 text-sm text-slate-300">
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
        <div
          id="lab-detail"
          className="campus-rise scroll-mt-16 space-y-6 rounded-3xl border border-slate-700/80 bg-slate-950 p-4 shadow-2xl sm:p-8"
        >
          <Button
            variant="ghost"
            className="-ml-2 rounded-full text-slate-300 hover:bg-slate-800 hover:text-white"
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
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <TypeBadge type={video.classification} />
              {video.featured && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-200">
                  <Star aria-hidden="true" className="size-3.5 fill-current" /> Destacado
                </span>
              )}
            </div>
            <h2 className="break-words font-editorial text-[1.8rem] font-semibold leading-tight text-white sm:text-[2.3rem]">
              {video.title}
            </h2>
            <p className="text-sm text-slate-400">
              {video.category_ids
                .map((id) => categories.get(id))
                .filter(Boolean)
                .join(" · ")}
            </p>
          </div>
          <iframe
            key={seek ?? "start"}
            id="lab-player"
            className="aspect-video w-full rounded-2xl bg-black shadow-2xl ring-1 ring-white/10"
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
          <div className="flex flex-wrap gap-2 [&>*]:rounded-full [&>*]:border-slate-600 [&>*]:bg-slate-900 [&>*]:text-slate-100 hover:[&>*]:bg-slate-800">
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
            <Button
              variant="outline"
              disabled={busy}
              aria-pressed={!!state?.viewed_at}
              onClick={() => void update({ viewed: !state?.viewed_at })}
            >
              <Check aria-hidden="true" className={state?.viewed_at ? "text-emerald-300" : ""} />
              {state?.viewed_at ? "Visto · marcar pendiente" : "Marcar como visto"}
            </Button>
            <Button
              variant="outline"
              disabled={busy}
              aria-pressed={!!state?.favorite}
              onClick={() => void update({ favorite: !state?.favorite })}
            >
              <Heart
                aria-hidden="true"
                className={state?.favorite ? "fill-rose-400 text-rose-400" : ""}
              />
              {state?.favorite ? "En favoritos" : "Guardar en favoritos"}
            </Button>
          </div>
          {video.description && (
            <p className="max-w-[68ch] whitespace-pre-wrap break-words text-[1.0625rem] leading-[1.75] text-slate-200">
              {video.description}
            </p>
          )}
          {video.observation && (
            <div className="rounded-2xl border-l-2 border-amber-300/80 bg-amber-200/[0.04] px-5 py-4">
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-amber-200">
                Qué observar
              </h3>
              <p className="mt-1.5 whitespace-pre-wrap break-words text-slate-100">
                {video.observation}
              </p>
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
            className="space-y-3 rounded-2xl border border-slate-700/80 bg-slate-900/60 p-5"
            onSubmit={(event) => {
              event.preventDefault();
              void update({ reflection });
            }}
          >
            <div className="flex items-center justify-between gap-3">
              <Label
                htmlFor="lab-reflection"
                className="font-editorial text-xl font-semibold text-white"
              >
                Mi reflexión
              </Label>
              <Button
                type="submit"
                className="min-h-11 shrink-0 rounded-full bg-amber-300 px-5 font-semibold text-slate-950 hover:bg-amber-200"
                disabled={busy || reflection.trim() === (state?.reflection ?? "")}
              >
                Guardar
              </Button>
            </div>
            {video.question && (
              <p
                id="lab-reflection-question"
                className="whitespace-pre-wrap break-words text-slate-200"
              >
                {video.question}
              </p>
            )}
            <Textarea
              id="lab-reflection"
              aria-describedby={video.question ? "lab-reflection-question" : undefined}
              disabled={busy}
              rows={5}
              maxLength={5000}
              className="rounded-xl border-slate-700 bg-slate-950/70 text-base text-white"
              value={reflection}
              onChange={(event) => setReflection(event.currentTarget.value)}
            />
            <p className="text-sm text-slate-400">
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
            className="space-y-3 rounded-3xl border border-slate-700/80 bg-slate-950 p-6 sm:p-8"
            role="status"
          >
            <Film aria-hidden="true" className="size-6 text-gold" />
            <h2 className="font-editorial text-2xl font-semibold">Próximamente en la Videoteca</h2>
            <p className="max-w-xl text-slate-300">
              Pronto encontrarás nuevos recursos audiovisuales para observar y analizar cómo
              comunican otras personas.
            </p>
          </div>
        ) : (
          <>
            <nav
              aria-label="Vistas de la biblioteca"
              className="inline-flex flex-wrap gap-1 rounded-full border border-slate-700 bg-slate-950/80 p-1"
            >
              {(
                [
                  ["all", "Biblioteca"],
                  ["favorites", "Favoritos"],
                  ["history", "Historial"],
                ] as const
              ).map(([value, label]) => (
                <button
                  type="button"
                  key={value}
                  aria-pressed={view === value}
                  onClick={() => setView(value)}
                  className={`h-10 rounded-full px-5 text-sm font-semibold transition ${view === value ? "bg-amber-300 text-slate-950 shadow" : "text-slate-300 hover:text-white"}`}
                >
                  {label}
                </button>
              ))}
            </nav>
            <div className="grid gap-3 rounded-2xl border border-slate-800 bg-slate-950/60 p-4 sm:grid-cols-[1.4fr_1fr_1fr]">
              <div className="space-y-2">
                <Label htmlFor="lab-search" className="text-slate-300">
                  Buscar videos
                </Label>
                <div className="relative">
                  <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500"
                  />
                  <Input
                    type="search"
                    id="lab-search"
                    placeholder="Tema, título o idea"
                    className="h-11 rounded-xl border-slate-700 bg-slate-950/70 pl-9 text-white placeholder:text-slate-500"
                    value={search}
                    onChange={(event) => setSearch(event.currentTarget.value)}
                  />
                </div>
              </div>
              <div className="min-w-0 space-y-2">
                <Label htmlFor="lab-category" className="text-slate-300">
                  Categoría
                </Label>
                <select
                  id="lab-category"
                  className={field}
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
                <Label htmlFor="lab-classification" className="text-slate-300">
                  Tipo de ejemplo
                </Label>
                <select
                  id="lab-classification"
                  className={field}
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
              <p className="rounded-2xl border border-dashed border-slate-700 px-5 py-8 text-center text-slate-400">
                No hay videos en esta vista.
              </p>
            )}
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => openVideo(item.id)}
                  className="group min-w-0 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-left shadow-lg transition duration-300 hover:-translate-y-1 hover:border-amber-200/40 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-amber-200"
                >
                  <VideoThumbnail video={item} />
                  <div className="space-y-2.5 p-5">
                    <div className="flex flex-wrap items-center gap-2">
                      <TypeBadge type={item.classification} />
                      {item.featured && (
                        <Star
                          aria-label="Destacado"
                          className="size-3.5 fill-amber-300 text-amber-300"
                        />
                      )}
                      {activity.get(item.id)?.favorite && (
                        <Heart
                          aria-label="Favorito"
                          className="size-3.5 fill-rose-400 text-rose-400"
                        />
                      )}
                    </div>
                    <h2 className="break-words font-editorial text-xl font-semibold leading-snug text-white">
                      {item.title}
                    </h2>
                    <p className="break-words text-xs text-slate-400">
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
