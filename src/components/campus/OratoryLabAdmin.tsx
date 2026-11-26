import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { labRequest } from "@/lib/campus-lab-client";
import {
  labAction,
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
const panel = "space-y-4 rounded-xl border border-border bg-card p-4 sm:p-6";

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

function VideoEditor({
  video,
  categories,
  busy,
  save,
}: {
  video?: LabVideo;
  categories: LabCategory[];
  busy: boolean;
  save: (action: LabAction, message: string) => Promise<boolean>;
}) {
  const [url, setUrl] = useState(video ? youtubeWatch(video.youtube_id) : "");
  const [title, setTitle] = useState(video?.title ?? "");
  const [thumbnail, setThumbnail] = useState(video?.thumbnail ?? "");
  const [loading, setLoading] = useState(false);
  const [info, setInfo] = useState("");
  const lookup = useRef("");
  const enteredUrl = useRef(url);

  async function readMetadata(force = false) {
    const id = youtubeId(url);
    if (!id || loading || (!force && lookup.current === id)) return;
    lookup.current = id;
    setLoading(true);
    setInfo("");
    try {
      const data = await metadata(url);
      if (enteredUrl.current !== url) return;
      if (data.title) setTitle((current) => current || data.title);
      if (data.thumbnail) setThumbnail((current) => current || data.thumbnail);
      setInfo(
        data.title && data.thumbnail
          ? "Datos consultados en YouTube. Puedes editarlos."
          : "Puedes completar el título y la miniatura manualmente.",
      );
    } catch {
      if (enteredUrl.current === url)
        setInfo("No se pudieron consultar los datos. Puedes completarlos manualmente.");
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const text = (name: string) => String(data.get(name) ?? "");
    const action = labAction.safeParse({
      action: "video",
      video: {
        id: video?.id,
        youtube_id: youtubeId(url),
        title,
        thumbnail: thumbnail.trim(),
        category_ids: data.getAll("categories"),
        classification: text("classification"),
        description: text("description"),
        observation: text("observation"),
        question: text("question"),
        start_seconds: parseTime(text("start")),
        end_seconds: parseTime(text("end")),
        sort_order: Number(text("order")),
        featured: data.has("featured"),
        published: text("status") === "published",
      },
    });
    if (!action.success) {
      setInfo(
        "Revisa la URL, el título y los tiempos en formato mm:ss. Para publicar, elige al menos una categoría.",
      );
      return;
    }
    void save(action.data, video ? "Video actualizado." : "Video registrado.").then((saved) => {
      if (!saved || video) return;
      form.reset();
      enteredUrl.current = "";
      lookup.current = "";
      setUrl("");
      setTitle("");
      setThumbnail("");
      setInfo("");
    });
  }

  return (
    <form className={panel} onSubmit={submit}>
      <h3 className="font-display text-xl">{video ? "Editar video" : "Agregar video"}</h3>
      <fieldset className="space-y-4" disabled={busy}>
        <Field name="lab-admin-url" label="URL de YouTube">
          <Input
            id="lab-admin-url"
            type="url"
            required
            value={url}
            onChange={(event) => {
              enteredUrl.current = event.currentTarget.value;
              setUrl(enteredUrl.current);
            }}
            onBlur={() => {
              if (!video || youtubeId(url) !== video.youtube_id) void readMetadata();
            }}
          />
        </Field>
        <Button
          type="button"
          variant="outline"
          disabled={loading || !youtubeId(url)}
          onClick={() => void readMetadata(true)}
        >
          {loading ? "Consultando YouTube…" : "Consultar datos de YouTube"}
        </Button>
        <Field name="lab-admin-title" label="Título">
          <Input
            id="lab-admin-title"
            required
            maxLength={160}
            value={title}
            onChange={(event) => setTitle(event.currentTarget.value)}
          />
        </Field>
        <Field name="lab-admin-thumb" label="URL de miniatura (opcional)">
          <Input
            id="lab-admin-thumb"
            type="url"
            maxLength={2048}
            placeholder="Miniatura de YouTube por defecto"
            value={thumbnail}
            onChange={(event) => setThumbnail(event.currentTarget.value)}
          />
        </Field>
        <fieldset className="grid gap-1 sm:grid-cols-2">
          <legend className="mb-2 text-sm font-medium">Categorías</legend>
          {categories.map(({ id, name }) => (
            <label className="flex min-h-11 items-center gap-2 break-words text-sm" key={id}>
              <input
                type="checkbox"
                name="categories"
                value={id}
                defaultChecked={video?.category_ids.includes(id)}
              />
              {name}
            </label>
          ))}
          {!categories.length && (
            <p className="text-sm text-muted-foreground">Crea una categoría para poder publicar.</p>
          )}
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field name="lab-admin-class" label="Clasificación">
            <select
              id="lab-admin-class"
              name="classification"
              className={selectClass}
              defaultValue={video?.classification ?? "mixed"}
            >
              {Object.entries(labTypes).map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>
          </Field>
          <Field name="lab-admin-status" label="Estado">
            <select
              id="lab-admin-status"
              name="status"
              className={selectClass}
              defaultValue={video?.published ? "published" : "draft"}
            >
              <option value="draft">Borrador</option>
              <option value="published">Publicado</option>
            </select>
          </Field>
        </div>
        {(
          [
            ["description", "Descripción breve", 3000],
            ["observation", "Qué debe observar la alumna", 3000],
            ["question", "Pregunta de reflexión (opcional)", 1000],
          ] as const
        ).map(([name, label, maxLength]) => (
          <Field key={name} name={"lab-admin-" + name} label={label}>
            <Textarea
              id={"lab-admin-" + name}
              name={name}
              maxLength={maxLength}
              defaultValue={video?.[name]}
            />
          </Field>
        ))}
        <div className="grid gap-3 sm:grid-cols-3">
          <Field name="lab-admin-start" label="Inicio (mm:ss)">
            <Input
              id="lab-admin-start"
              name="start"
              placeholder="0:30"
              defaultValue={asTime(video?.start_seconds)}
            />
          </Field>
          <Field name="lab-admin-end" label="Fin (mm:ss)">
            <Input
              id="lab-admin-end"
              name="end"
              placeholder="2:15"
              defaultValue={asTime(video?.end_seconds)}
            />
          </Field>
          <Field name="lab-admin-order" label="Orden de aparición">
            <Input
              id="lab-admin-order"
              name="order"
              type="number"
              min={0}
              max={1000000}
              required
              defaultValue={video?.sort_order ?? 0}
            />
          </Field>
        </div>
        <label className="flex min-h-11 items-center gap-2 text-sm">
          <input type="checkbox" name="featured" defaultChecked={video?.featured} />
          Video destacado
        </label>
        {info && <p role="status">{info}</p>}
        <Button type="submit" disabled={loading}>
          Guardar video
        </Button>
      </fieldset>
    </form>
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
      <Field name="lab-review-student" label="Alumna">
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
          <option value="">Seleccionar alumna</option>
          {students?.map(({ id, full_name, email }) => (
            <option key={id} value={id}>
              {full_name} · {email}
            </option>
          ))}
        </select>
      </Field>
      {!students && !error && <p role="status">Cargando alumnas…</p>}
      {student && !review && !error && <p role="status">Cargando actividad…</p>}
      {error && <p role="alert">{error}</p>}
      {review && (
        <p>
          {review.filter((item) => item.viewed_at).length} videos vistos ·{" "}
          {review.filter((item) => item.reflection).length} reflexiones
        </p>
      )}
      {review?.length === 0 && (
        <p className="text-muted-foreground">Esta alumna aún no registra actividad.</p>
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
  const [editing, setEditing] = useState("");
  const [bulk, setBulk] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    labRequest<LabCatalog>("?view=admin")
      .then((result) => {
        if (active) setCatalog(result);
      })
      .catch((reason: Error) => {
        if (active) setError(reason.message);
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
      await labRequest("", action);
      setNotice(message);
      setRevision((current) => current + 1);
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
      setRevision((current) => current + 1);
    } catch (reason) {
      setError((reason as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const selected = catalog?.videos.find(({ id }) => id === editing);
  return (
    <section aria-labelledby="lab-admin-heading" className="space-y-5">
      <h2 id="lab-admin-heading" className="font-display text-2xl">
        Laboratorio de Oratoria
      </h2>
      {notice && <p role="status">{notice}</p>}
      {error && <p role="alert">{error}</p>}
      {!catalog &&
        (error ? (
          <Button
            onClick={() => {
              setError("");
              setRevision(revision + 1);
            }}
          >
            Reintentar
          </Button>
        ) : (
          <p role="status">Cargando biblioteca…</p>
        ))}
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
                  setError("");
                  setNotice("");
                }}
              >
                {label}
              </Button>
            ))}
          </nav>
          {tab === "videos" && (
            <>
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
              <Field name="lab-admin-video" label="Video de la biblioteca">
                <select
                  className={selectClass}
                  id="lab-admin-video"
                  value={editing}
                  disabled={busy}
                  onChange={(event) => {
                    setEditing(event.currentTarget.value);
                    setError("");
                    setNotice("");
                  }}
                >
                  <option value="">Agregar un video</option>
                  {catalog.videos.map((video) => (
                    <option key={video.id} value={video.id}>
                      {video.published ? "Publicado" : "Borrador"} · {video.title}
                    </option>
                  ))}
                </select>
              </Field>
              <VideoEditor
                key={selected?.id ?? "new"}
                video={selected}
                categories={catalog.categories}
                busy={busy}
                save={save}
              />
            </>
          )}
          {tab === "categories" && (
            <CategoryEditor categories={catalog.categories} busy={busy} save={save} />
          )}
          {tab === "review" && <Review />}
        </>
      )}
    </section>
  );
}
