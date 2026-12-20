import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Film, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { labRequest, loadLabCatalog } from "@/lib/campus-lab-client";
import { LabAnalysisEditor } from "./LabAnalysisEditor";
import {
  labAction,
  labThumbnailUrl,
  labTypes,
  youtubeId,
  youtubeThumbnail,
  youtubeWatch,
  type LabAction,
  type LabCatalog,
  type LabCategory,
  type LabMetadata,
  type LabReview,
  type LabVideo,
} from "@/lib/campus-lab";
import type { Applicant } from "@/lib/campus-admin-contracts";

const selectClass = "block w-full rounded-md border border-input bg-background p-2 text-sm";
const panel = "space-y-4 rounded-xl border border-border bg-background/55 p-5 sm:p-7";

function Field({ name, label, children }: { name: string; label: string; children: ReactNode }) {
  return (
    <div className="min-w-0 space-y-2">
      <Label htmlFor={name}>{label}</Label>
      {children}
    </div>
  );
}

async function metadata(url: string): Promise<LabMetadata> {
  return labRequest<LabMetadata>("?view=metadata&url=" + encodeURIComponent(url));
}

function asTime(seconds: number | null | undefined) {
  return seconds == null
    ? ""
    : Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
}

function parseTime(value: string) {
  if (!value.trim()) return null;
  const match = /^(\d{1,4}):([0-5]\d)$/.exec(value.trim());
  if (!match) return NaN;
  return Number(match[1]) * 60 + Number(match[2]);
}

const steps = ["Video", "Clasificación", "Contenido complementario"];
const adminTypes = { ...labTypes, bad: "Errores que debemos evitar" };

function Thumbnail({ id, src }: { id: string; src?: string }) {
  const [failed, setFailed] = useState("");
  const image = src || (id && youtubeThumbnail(id));
  return (
    <div className="relative grid aspect-video place-items-center overflow-hidden rounded-md bg-black/35">
      {image && failed !== image ? (
        <img
          src={image}
          onError={() => setFailed(image)}
          loading="lazy"
          referrerPolicy="no-referrer"
          alt=""
          className="absolute size-full object-cover"
        />
      ) : (
        <Film aria-hidden="true" className="size-7 text-muted-foreground" />
      )}
    </div>
  );
}

function VideoEditor({
  video,
  categories,
  videos,
  save,
  busy,
  close,
  serverError,
}: {
  video?: LabVideo;
  categories: LabCategory[];
  videos: LabVideo[];
  save: (action: LabAction, message: string) => Promise<boolean>;
  busy: boolean;
  close: () => void;
  serverError: string;
}) {
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState({
    url: video ? youtubeWatch(video.youtube_id) : "",
    title: video?.title ?? "",
    thumbnail: video?.thumbnail ?? "",
    category_ids: video?.category_ids ?? [],
    classification: video?.classification ?? "mixed",
    description: video?.description ?? "",
    observation: video?.observation ?? "",
    question: video?.question ?? "",
    start: asTime(video?.start_seconds),
    end: asTime(video?.end_seconds),
    order: String(video?.sort_order ?? 0),
    featured: video?.featured ?? false,
  });
  const [info, setInfo] = useState("");
  const [error, setError] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const id = youtubeId(draft.url);
  const [retry, setRetry] = useState(0);
  const editorHeading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!id || (id === video?.youtube_id && !retry && video.title !== "Video de YouTube " + id))
      return;
    let active = true;
    const timer = window.setTimeout(async () => {
      setInfo("Consultando YouTube…");
      try {
        const result = await metadata(youtubeWatch(id));
        if (!active) return;
        setDraft((current) => ({
          ...current,
          title:
            (!current.title || current.title === "Video de YouTube " + id) && result.title
              ? result.title
              : current.title,
          thumbnail: current.thumbnail || result.thumbnail,
        }));
        setInfo(
          result.title ? "Título consultado en YouTube." : "Puedes escribir el título manualmente.",
        );
      } catch (reason) {
        if (active) setInfo(`${(reason as Error).message} Puedes completar los datos manualmente.`);
      }
    }, 350);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [id, retry, video?.youtube_id, video?.title]);

  function update<K extends keyof typeof draft>(key: K, value: (typeof draft)[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    setError("");
  }

  function goTo(next: number) {
    setStep(next);
    requestAnimationFrame(() => editorHeading.current?.focus());
  }

  function validateVideo() {
    if (!id) return "Pega un enlace válido de YouTube, incluidos enlaces cortos o Shorts.";
    if (!draft.title.trim()) return "Escribe el título antes de continuar.";
    if (videos.some((item) => item.youtube_id === id && item.id !== video?.id))
      return "Este video ya está en la biblioteca. Abre su ficha para editarlo.";
    return "";
  }

  function next() {
    const message = step === 0 ? validateVideo() : "";
    setError(message);
    if (!message) goTo(step + 1);
  }

  async function submit(published: boolean) {
    const videoError = validateVideo();
    if (videoError) {
      setError(videoError);
      goTo(0);
      return;
    }
    if (published && !draft.category_ids.length) {
      setError("Selecciona al menos una categoría para publicar el video.");
      goTo(1);
      return;
    }
    const start = parseTime(draft.start);
    const end = parseTime(draft.end);
    const thumbnail = draft.thumbnail.trim();
    const order = Number(draft.order);
    const problem =
      thumbnail && !labThumbnailUrl(thumbnail)
        ? "La miniatura debe tener una URL HTTPS válida."
        : [start, end].some((time) => time !== null && (!Number.isFinite(time) || time > 86400))
          ? "Escribe los tiempos en formato mm:ss, con un máximo de 1440:00."
          : end !== null && end <= (start ?? 0)
            ? "El fin debe ser posterior al inicio."
            : !draft.order.trim() || !Number.isInteger(order) || order < 0 || order > 1000000
              ? "El orden debe ser un entero entre 0 y 1 000 000."
              : "";
    if (problem) {
      setAdvanced(true);
      setError(problem);
      return;
    }
    const payload = labAction.safeParse({
      action: "video",
      video: {
        id: video?.id,
        youtube_id: id,
        title: draft.title,
        thumbnail,
        category_ids: draft.category_ids,
        classification: draft.classification,
        description: draft.description,
        observation: draft.observation,
        question: draft.question,
        start_seconds: start,
        end_seconds: end,
        sort_order: order,
        featured: draft.featured,
        published,
      },
    });
    if (!payload.success) {
      setError("Revisa la longitud de los textos y selecciona hasta 50 categorías.");
      return;
    }
    if (
      video?.published &&
      !published &&
      !window.confirm("¿Retirar este video de la biblioteca del alumnado?")
    )
      return;
    if (await save(payload.data, published ? "Video publicado." : "Borrador guardado.")) close();
  }

  const choice =
    "flex min-h-11 cursor-pointer items-center gap-3 rounded-md border border-border px-3 py-2 text-sm has-[:checked]:border-gold/70 has-[:checked]:bg-gold/10";
  return (
    <section aria-labelledby="lab-video-editor-title" className={panel}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 id="lab-video-editor-title" className="font-display text-2xl">
          {video ? "Editar video" : "Agregar video"}
        </h3>
        <Button variant="ghost" disabled={busy} onClick={close}>
          Volver a la biblioteca
        </Button>
      </div>
      <ol className="grid grid-cols-3 gap-2 border-b border-border pb-4">
        {steps.map((label, index) => (
          <li
            key={label}
            aria-current={index === step ? "step" : undefined}
            className={index === step ? "text-gold" : "text-muted-foreground"}
          >
            <button
              type="button"
              disabled={index >= step || busy}
              onClick={() => {
                setError("");
                goTo(index);
              }}
              className="text-left text-xs sm:text-sm"
            >
              {index + 1}. {label}
            </button>
          </li>
        ))}
      </ol>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (step < 2) next();
        }}
      >
        <fieldset disabled={busy} className="space-y-5">
          <h4 ref={editorHeading} tabIndex={-1} className="font-display text-lg">
            {steps[step]}
          </h4>
          {step === 0 && (
            <div className="grid gap-5 md:grid-cols-2">
              <div className="space-y-4">
                <Field name="lab-admin-url" label="Enlace de YouTube">
                  <Input
                    id="lab-admin-url"
                    type="text"
                    inputMode="url"
                    placeholder="https://www.youtube.com/watch?v=…"
                    value={draft.url}
                    onChange={(event) => {
                      setInfo("");
                      update("url", event.currentTarget.value);
                    }}
                  />
                </Field>
                <Field name="lab-admin-title" label="Título">
                  <Input
                    id="lab-admin-title"
                    maxLength={160}
                    value={draft.title}
                    onChange={(event) => update("title", event.currentTarget.value)}
                  />
                </Field>
                {info && (
                  <p role="status" className="text-sm text-muted-foreground">
                    {info}
                  </p>
                )}
                {id && (
                  <Button variant="ghost" type="button" onClick={() => setRetry(retry + 1)}>
                    Consultar datos de YouTube
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Thumbnail id={id ?? ""} src={draft.thumbnail} />
                {id && (
                  <a
                    href={youtubeWatch(id)}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-gold underline"
                  >
                    Ver en YouTube
                  </a>
                )}
              </div>
            </div>
          )}
          {step === 1 && (
            <>
              <fieldset className="grid gap-2 sm:grid-cols-2">
                <legend className="mb-2 text-sm font-medium">Categorías</legend>
                {categories.map(({ id: value, name }) => (
                  <label className={choice} key={value}>
                    <input
                      className="accent-current"
                      type="checkbox"
                      checked={draft.category_ids.includes(value)}
                      onChange={(event) =>
                        update(
                          "category_ids",
                          event.currentTarget.checked
                            ? [...draft.category_ids, value]
                            : draft.category_ids.filter((item) => item !== value),
                        )
                      }
                    />
                    <span className="break-words">{name}</span>
                  </label>
                ))}
                {!categories.length && (
                  <p className="text-sm text-muted-foreground">
                    Crea una categoría desde la biblioteca antes de publicar.
                  </p>
                )}
              </fieldset>
              <fieldset className="grid gap-2 sm:grid-cols-3">
                <legend className="mb-2 text-sm font-medium">Clasificación</legend>
                {(Object.entries(adminTypes) as [LabVideo["classification"], string][]).map(
                  ([value, label]) => (
                    <label className={choice} key={value}>
                      <input
                        type="radio"
                        name="lab-admin-class"
                        checked={draft.classification === value}
                        onChange={() => update("classification", value)}
                      />
                      {label}
                    </label>
                  ),
                )}
              </fieldset>
            </>
          )}
          {step === 2 && (
            <>
              {(
                [
                  ["description", "Descripción breve", 3000],
                  ["observation", "Qué debe observar cada estudiante", 3000],
                  ["question", "Pregunta de reflexión (opcional)", 1000],
                ] as const
              ).map(([key, label, limit]) => (
                <Field name={`lab-admin-${key}`} label={label} key={key}>
                  <Textarea
                    id={`lab-admin-${key}`}
                    maxLength={limit}
                    value={draft[key]}
                    onChange={(event) => update(key, event.currentTarget.value)}
                  />
                </Field>
              ))}
              <details
                className="rounded-md border border-border px-4 py-3"
                open={advanced}
                onToggle={(event) => setAdvanced(event.currentTarget.open)}
              >
                <summary className="cursor-pointer text-sm font-medium">
                  Configuración avanzada
                </summary>
                <div className="space-y-4 pt-4">
                  <Field name="lab-admin-thumb" label="URL personalizada de miniatura">
                    <Input
                      id="lab-admin-thumb"
                      inputMode="url"
                      maxLength={2048}
                      value={draft.thumbnail}
                      onChange={(event) => update("thumbnail", event.currentTarget.value)}
                    />
                  </Field>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {(
                      [
                        ["start", "Inicio (mm:ss)"],
                        ["end", "Fin (mm:ss)"],
                        ["order", "Orden de aparición"],
                      ] as const
                    ).map(([key, label]) => (
                      <Field key={key} name={`lab-admin-${key}`} label={label}>
                        <Input
                          id={`lab-admin-${key}`}
                          value={draft[key]}
                          inputMode={key === "order" ? "numeric" : "text"}
                          onChange={(event) => update(key, event.currentTarget.value)}
                        />
                      </Field>
                    ))}
                  </div>
                  <label className="flex min-h-11 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={draft.featured}
                      onChange={(event) => update("featured", event.currentTarget.checked)}
                    />{" "}
                    Video destacado
                  </label>
                </div>
              </details>
            </>
          )}
          {(error || serverError) && (
            <p role="alert" className="text-sm text-amber-200">
              {error || serverError}
            </p>
          )}
          <div className="flex flex-wrap gap-2 border-t border-border pt-4">
            {step > 0 && (
              <Button
                type="button"
                variant="ghost"
                onClick={() => {
                  setError("");
                  goTo(step - 1);
                }}
              >
                Atrás
              </Button>
            )}
            {step < 2 ? (
              <Button type="submit">Continuar</Button>
            ) : (
              <>
                <Button type="button" variant="outline" onClick={() => void submit(false)}>
                  Guardar como borrador
                </Button>
                <Button type="button" onClick={() => void submit(true)}>
                  {video?.published ? "Guardar publicado" : "Publicar video"}
                </Button>
              </>
            )}
          </div>
        </fieldset>
      </form>
    </section>
  );
}

function CategoryEditor({
  categories,
  busy,
  save,
}: {
  categories: LabCategory[];
  busy: boolean;
  save: (action: LabAction, message: string) => Promise<boolean>;
}) {
  const [editing, setEditing] = useState("");
  const category = categories.find(({ id }) => id === editing);

  return (
    <div className={panel}>
      <h3 className="font-display text-xl">Categorías</h3>
      <p className="text-sm text-muted-foreground">El orden menor aparece primero.</p>
      <ul className="space-y-2">
        {categories.map((item) => (
          <li
            key={item.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-border p-3"
          >
            <span className="min-w-0 break-words">
              {item.sort_order}. {item.name}
            </span>
            <span className="flex flex-wrap gap-2">
              <Button variant="outline" disabled={busy} onClick={() => setEditing(item.id)}>
                Editar
              </Button>
              <Button
                variant="outline"
                disabled={busy}
                onClick={() => {
                  if (
                    window.confirm(
                      "¿Eliminar esta categoría? Los videos que se queden sin categoría volverán a borrador.",
                    )
                  )
                    void save(
                      { action: "remove-category", id: item.id },
                      "Categoría eliminada.",
                    ).then((saved) => {
                      if (saved) setEditing("");
                    });
                }}
              >
                Eliminar
              </Button>
            </span>
          </li>
        ))}
      </ul>
      <form
        key={category?.id ?? "new"}
        className="space-y-3"
        onSubmit={(event) => {
          event.preventDefault();
          const element = event.currentTarget;
          const form = new FormData(element);
          const name = String(form.get("name") ?? "").trim();
          if (name)
            void save(
              { action: "category", id: category?.id, name, sort_order: Number(form.get("order")) },
              "Categoría guardada.",
            ).then((saved) => {
              if (!saved) return;
              element.reset();
              setEditing("");
            });
        }}
      >
        <Field name="lab-cat-name" label={category ? "Editar categoría" : "Nueva categoría"}>
          <Input
            id="lab-cat-name"
            name="name"
            required
            maxLength={100}
            defaultValue={category?.name}
          />
        </Field>
        <Field name="lab-cat-order" label="Orden">
          <Input
            id="lab-cat-order"
            name="order"
            type="number"
            min={0}
            max={1000000}
            required
            defaultValue={category?.sort_order ?? (categories.at(-1)?.sort_order ?? 0) + 1}
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <Button disabled={busy} type="submit">
            Guardar categoría
          </Button>
          {category && (
            <Button type="button" variant="outline" disabled={busy} onClick={() => setEditing("")}>
              Cancelar
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}

function Review() {
  const [students, setStudents] = useState<Applicant[]>();
  const [student, setStudent] = useState("");
  const [review, setReview] = useState<LabReview[]>();
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    labRequest<Applicant[]>("?view=students")
      .then((result) => {
        if (active) setStudents(result);
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, []);
  useEffect(() => {
    if (!student) return;
    let active = true;
    labRequest<LabReview[]>("?view=review&student=" + encodeURIComponent(student))
      .then((result) => {
        if (active) setReview(result);
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [student]);
  return (
    <div className={panel}>
      <h3 className="font-display text-xl">Avance y reflexiones</h3>
      <Field name="lab-review-student" label="Estudiante">
        <select
          id="lab-review-student"
          className={selectClass}
          value={student}
          onChange={(event) => {
            setReview(undefined);
            setError("");
            setStudent(event.currentTarget.value);
          }}
        >
          <option value="">Seleccionar estudiante</option>
          {students?.map(({ id, full_name, email }) => (
            <option key={id} value={id}>
              {full_name} · {email}
            </option>
          ))}
        </select>
      </Field>
      {!students && !error && <p role="status">Cargando alumnado…</p>}
      {student && !review && !error && <p role="status">Cargando actividad…</p>}
      {error && <p role="alert">{error}</p>}
      {review && (
        <p>
          {review.filter((item) => item.viewed_at).length} videos vistos ·{" "}
          {review.filter((item) => item.reflection).length} reflexiones
        </p>
      )}
      {review?.length === 0 && (
        <p className="text-muted-foreground">Esta persona aún no registra actividad.</p>
      )}
      {review?.map((item) => (
        <div className="space-y-2 rounded-md border border-border p-3" key={item.video_id}>
          <h4 className="break-words font-semibold">{item.title}</h4>
          <p className="text-sm text-muted-foreground">
            {item.viewed_at
              ? "Visto · " + new Date(item.viewed_at).toLocaleDateString("es")
              : "Pendiente"}
            {item.favorite ? " · Favorito" : ""}
          </p>
          {item.reflection && <p className="whitespace-pre-wrap break-words">{item.reflection}</p>}
        </div>
      ))}
    </div>
  );
}

export function OratoryLabAdmin() {
  const [catalog, setCatalog] = useState<LabCatalog>();
  const [tab, setTab] = useState<"videos" | "categories" | "review">("videos");
  const [editing, setEditing] = useState<string | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [typeFilter, setTypeFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [bulk, setBulk] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);
  const [catalogError, setCatalogError] = useState("");

  useEffect(() => {
    let active = true;
    loadLabCatalog("admin")
      .then((result) => {
        if (!active) return;
        setCatalog(result);
        setCatalogError("");
      })
      .catch((reason: Error) => {
        if (active) setCatalogError(reason.message);
      });
    return () => {
      active = false;
    };
  }, [revision]);

  async function save(action: LabAction, message: string) {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await labRequest<{ ok: boolean }>("", action);
      if (result?.ok !== true)
        throw new Error(
          "El servidor no confirmó el guardado. Actualiza la biblioteca antes de volver a guardar.",
        );
      setNotice(message);
      if (action.action === "video") {
        setSearch("");
        setCategoryFilter("");
        setTypeFilter("");
        setStatusFilter("");
        try {
          const updated = await loadLabCatalog("admin");
          const saved = updated.videos.find((video) =>
            action.video.id
              ? video.id === action.video.id
              : video.youtube_id === action.video.youtube_id,
          );
          setCatalog(updated);
          setCatalogError(
            saved
              ? ""
              : "El guardado fue confirmado, pero academy_lab_catalog no devolvió el video. Revisa el programa y la función del catálogo en Lovable Cloud.",
          );
        } catch (reason) {
          setCatalogError(
            "Se guardó el video, pero no se pudo actualizar la biblioteca. " +
              (reason as Error).message,
          );
        }
      } else {
        setRevision((current) => current + 1);
      }
      return true;
    } catch (reason) {
      setError((reason as Error).message);
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function importVideos(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const values = bulk.trim().split(/\s+/);
    const ids = values.map(youtubeId);
    if (!values[0] || values.length > 30 || ids.some((id) => !id)) {
      setError("Introduce entre 1 y 30 enlaces válidos de YouTube, uno por línea.");
      return;
    }
    setBusy(true);
    setError("");
    setNotice("");
    const unique = [...new Set(ids.filter((id): id is string => id !== null))];
    try {
      const videos: (LabMetadata & { youtube_id: string })[] = [];
      for (let index = 0; index < unique.length; index += 6)
        videos.push(
          ...(await Promise.all(
            unique.slice(index, index + 6).map(async (id) => {
              const data = await metadata(youtubeWatch(id)).catch(() => ({
                title: "",
                thumbnail: "",
              }));
              return {
                youtube_id: id,
                title: data.title || "Video de YouTube " + id,
                thumbnail: data.thumbnail || youtubeThumbnail(id),
              };
            }),
          )),
        );
      const { created } = await labRequest<{ created: number }>("", { action: "bulk", videos });
      setNotice(created + " borradores creados. Los videos ya registrados se conservaron.");
      setBulk("");
      setShowImport(false);
      setRevision((current) => current + 1);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  function openEditor(id: string) {
    setError("");
    setNotice("");
    setEditing(id);
  }

  async function changeVisibility(video: LabVideo) {
    if (!video.published && !video.category_ids.length) {
      openEditor(video.id);
      setError("Selecciona al menos una categoría en la ficha del video antes de publicarlo.");
      return;
    }
    const published = !video.published;
    if (
      !window.confirm(
        published
          ? `¿Publicar «${video.title}» en la biblioteca del alumnado?`
          : `¿Retirar «${video.title}»? Pasará a borrador.`,
      )
    )
      return;
    await save(
      { action: "video", video: { ...video, published } },
      published ? "Video publicado." : "Video retirado. Se guardó como borrador.",
    );
  }

  const categoryNames = new Map(catalog?.categories.map(({ id, name }) => [id, name]));
  const normalize = (value: string) =>
    value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
  const query = normalize(search.trim());
  const filtered =
    catalog?.videos.filter(
      (video) =>
        (!query || normalize(video.title).includes(query)) &&
        (!categoryFilter || video.category_ids.includes(categoryFilter)) &&
        (!typeFilter || video.classification === typeFilter) &&
        (!statusFilter || video.published === (statusFilter === "published")),
    ) ?? [];
  const publishedCount = catalog?.videos.filter((video) => video.published).length ?? 0;
  const selected = catalog?.videos.find(({ id }) => id === editing);
  return (
    <section aria-labelledby="lab-admin-heading" className="space-y-5">
      <h2 id="lab-admin-heading" className="font-display text-2xl">
        Laboratorio de Oratoria
      </h2>
      {notice && <p role="status">{notice}</p>}
      {error && editing === null && (
        <p role="alert" className="text-sm text-amber-200">
          {error}
        </p>
      )}
      {catalogError && (
        <div className="space-y-2" role="alert">
          <p className="text-sm text-amber-200">{catalogError}</p>
          <Button
            size="sm"
            variant="outline"
            disabled={busy}
            onClick={() => setRevision((current) => current + 1)}
          >
            Reintentar catálogo
          </Button>
        </div>
      )}
      {!catalog && !catalogError && <p role="status">Cargando biblioteca…</p>}
      {catalog && (
        <>
          <nav aria-label="Administrar laboratorio" className="flex flex-wrap gap-2">
            {(
              [
                ["videos", "Videos"],
                ["categories", "Categorías"],
                ["review", "Avance y reflexiones"],
              ] as const
            ).map(([value, label]) => (
              <Button
                key={value}
                disabled={busy}
                variant={tab === value ? "default" : "outline"}
                aria-pressed={tab === value}
                onClick={() => {
                  setTab(value);
                  setEditing(null);
                  setError("");
                  setNotice("");
                }}
              >
                {label}
              </Button>
            ))}
          </nav>
          {tab === "videos" &&
            (editing !== null ? (
              <>
                <VideoEditor
                  key={editing}
                  video={selected}
                  categories={catalog.categories}
                  videos={catalog.videos}
                  busy={busy}
                  save={save}
                  serverError={error}
                  close={() => {
                    setEditing(null);
                    setError("");
                  }}
                />
                {selected && (
                  <LabAnalysisEditor
                    key={`${selected.id}:${selected.analysis_published ? "p" : "d"}`}
                    video={selected}
                    save={save}
                    busy={busy}
                    serverError={error}
                  />
                )}
              </>
            ) : (
              <div className="space-y-6">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <h3 className="font-display text-2xl">Biblioteca audiovisual</h3>
                    <p className="mt-2 text-sm text-muted-foreground">
                      {publishedCount} publicados · {catalog.videos.length - publishedCount}{" "}
                      borradores · {catalog.categories.length} categorías
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="ghost"
                      disabled={busy}
                      aria-expanded={showImport}
                      onClick={() => setShowImport(!showImport)}
                    >
                      <Upload aria-hidden="true" /> Importar enlaces
                    </Button>
                    <Button disabled={busy} onClick={() => openEditor("")}>
                      <Plus aria-hidden="true" /> Agregar video
                    </Button>
                  </div>
                </div>
                {showImport && (
                  <form onSubmit={importVideos} className={panel}>
                    <Field name="lab-admin-bulk" label="Importar enlaces como borradores">
                      <Textarea
                        id="lab-admin-bulk"
                        placeholder="Un enlace de YouTube por línea"
                        value={bulk}
                        disabled={busy}
                        onChange={(event) => setBulk(event.currentTarget.value)}
                      />
                    </Field>
                    <Button variant="outline" type="submit" disabled={busy || !bulk.trim()}>
                      Crear borradores
                    </Button>
                  </form>
                )}
                {catalog.videos.length > 0 && (
                  <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    <Field name="lab-admin-search" label="Buscar videos">
                      <Input
                        id="lab-admin-search"
                        type="search"
                        placeholder="Título del video"
                        value={search}
                        onChange={(event) => setSearch(event.currentTarget.value)}
                      />
                    </Field>
                    <Field name="lab-admin-category-filter" label="Categoría">
                      <select
                        id="lab-admin-category-filter"
                        className={selectClass}
                        value={categoryFilter}
                        onChange={(event) => setCategoryFilter(event.currentTarget.value)}
                      >
                        <option value="">Todas las categorías</option>
                        {catalog.categories.map(({ id, name }) => (
                          <option key={id} value={id}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field name="lab-admin-class-filter" label="Clasificación">
                      <select
                        id="lab-admin-class-filter"
                        className={selectClass}
                        value={typeFilter}
                        onChange={(event) => setTypeFilter(event.currentTarget.value)}
                      >
                        <option value="">Todas las clasificaciones</option>
                        {Object.entries(adminTypes).map(([key, label]) => (
                          <option key={key} value={key}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field name="lab-admin-status-filter" label="Estado">
                      <select
                        id="lab-admin-status-filter"
                        className={selectClass}
                        value={statusFilter}
                        onChange={(event) => setStatusFilter(event.currentTarget.value)}
                      >
                        <option value="">Todos los estados</option>
                        <option value="published">Publicados</option>
                        <option value="draft">Borradores</option>
                      </select>
                    </Field>
                  </div>
                )}
                {!catalogError && !filtered.length && (
                  <div className="rounded-xl border border-border bg-background/55 p-7 text-center">
                    <Film aria-hidden="true" className="mx-auto mb-3 size-6 text-gold" />
                    <h4 className="font-display text-lg">
                      {catalog.videos.length ? "No hay coincidencias" : "Tu biblioteca está vacía"}
                    </h4>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {catalog.videos.length
                        ? "Prueba con otra búsqueda o cambia los filtros."
                        : "Agrega tu primer video de YouTube para preparar un recurso para tu alumnado."}
                    </p>
                  </div>
                )}
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((video) => (
                    <li
                      className="flex min-w-0 flex-col gap-4 rounded-xl border border-border bg-background/55 p-4"
                      key={video.id}
                    >
                      <Thumbnail id={video.youtube_id} src={video.thumbnail} />
                      <div className="flex-1 space-y-2">
                        <p
                          className={
                            video.published
                              ? "text-xs font-medium text-gold"
                              : "text-xs font-medium text-muted-foreground"
                          }
                        >
                          {video.published ? "Publicado" : "Borrador"}
                          {video.featured && " · Destacado"}
                        </p>
                        <h4 className="break-words font-display text-lg">{video.title}</h4>
                        <p className="text-sm text-muted-foreground">
                          {adminTypes[video.classification]}
                        </p>
                        <p className="break-words text-xs text-muted-foreground">
                          {video.category_ids
                            .map((id) => categoryNames.get(id))
                            .filter(Boolean)
                            .join(" · ") || "Sin categoría"}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy}
                          onClick={() => openEditor(video.id)}
                        >
                          Editar
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          disabled={busy}
                          onClick={() => void changeVisibility(video)}
                        >
                          {video.published ? "Retirar" : "Publicar"}
                        </Button>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          {tab === "categories" && (
            <CategoryEditor categories={catalog.categories} busy={busy} save={save} />
          )}
          {tab === "review" && <Review />}
        </>
      )}
    </section>
  );
}
