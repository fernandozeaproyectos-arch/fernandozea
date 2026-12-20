import { z } from "zod";

export const labTypes = {
  good: "Buenas prácticas",
  bad: "Malas prácticas",
  mixed: "Análisis mixto",
} as const;

const videoId = /^[A-Za-z0-9_-]{11}$/;

function parseUrl(value: string) {
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function youtubeId(value: string) {
  const url = parseUrl(value.trim());
  if (
    !url ||
    !["https:", "http:"].includes(url.protocol) ||
    url.username ||
    url.password ||
    url.port
  )
    return null;
  let id: string | null = null;
  if (url.hostname === "youtu.be") {
    id = /^\/([^/]+)\/?$/.exec(url.pathname)?.[1] ?? null;
  } else if (["youtube.com", "www.youtube.com", "m.youtube.com"].includes(url.hostname)) {
    id =
      url.pathname === "/watch"
        ? url.searchParams.get("v")
        : (/^\/(?:shorts|embed)\/([^/]+)\/?$/.exec(url.pathname)?.[1] ?? null);
  }
  return id && videoId.test(id) ? id : null;
}

export const youtubeWatch = (id: string) => `https://www.youtube.com/watch?v=${id}`;
export const youtubeThumbnail = (id: string) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;

export function labThumbnailUrl(value: string) {
  const url = parseUrl(value);
  return url?.protocol === "https:" && !url.username && !url.password;
}

export function youtubeEmbed(
  video: Pick<LabVideo, "youtube_id" | "start_seconds" | "end_seconds">,
) {
  const url = new URL(`https://www.youtube-nocookie.com/embed/${video.youtube_id}`);
  if (video.start_seconds !== null) url.searchParams.set("start", String(video.start_seconds));
  if (video.end_seconds !== null) url.searchParams.set("end", String(video.end_seconds));
  return url.href;
}

/** Criteria of the professional analysis; the first ones match the campus practice rubric. */
export const analysisCriteria = [
  "Claridad de idea",
  "Estructura",
  "Apertura y cierre",
  "Evidencia y argumentos",
  "Voz y pausas",
  "Lenguaje corporal y mirada",
  "Conexión con la audiencia",
  "Presencia y autenticidad",
] as const;

const line = (max: number) => z.string().trim().min(1).max(max);
export const labAnalysisSchema = z.object({
  verdict: z.string().trim().max(400),
  summary: z.string().trim().max(1500),
  scores: z
    .array(
      z.object({
        criterion: z.enum(analysisCriteria),
        score: z.number().int().min(1).max(5),
        comment: z.string().trim().max(600),
      }),
    )
    .max(analysisCriteria.length),
  moments: z
    .array(
      z.object({
        seconds: z.number().int().min(0).max(86400),
        kind: z.enum(["fortaleza", "mejora"]),
        note: line(500),
      }),
    )
    .max(10),
  imitate: z.array(line(300)).max(6),
  avoid: z.array(line(300)).max(6),
  exercise: z.string().trim().max(800),
  /** What the analysis is based on: watching the video, its transcript, or the academy's notes only. */
  basis: z.enum(["video", "transcript", "manual"]),
});
export type LabAnalysis = z.infer<typeof labAnalysisSchema>;

export const emptyAnalysis: LabAnalysis = {
  verdict: "",
  summary: "",
  scores: [],
  moments: [],
  imitate: [],
  avoid: [],
  exercise: "",
  basis: "manual",
};

/** A stored analysis, or null when there is none (or it predates this format). */
export function readAnalysis(value: unknown): LabAnalysis | null {
  const parsed = labAnalysisSchema.safeParse(value);
  return parsed.success && parsed.data.verdict ? parsed.data : null;
}

export const asClock = (total: number) => {
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = String(total % 60).padStart(2, "0");
  return hours
    ? `${hours}:${String(minutes).padStart(2, "0")}:${seconds}`
    : `${minutes}:${seconds}`;
};

export type LabCategory = { id: string; name: string; sort_order: number };
export type LabVideo = {
  id: string;
  youtube_id: string;
  title: string;
  thumbnail: string;
  category_ids: string[];
  classification: keyof typeof labTypes;
  description: string;
  observation: string;
  question: string;
  start_seconds: number | null;
  end_seconds: number | null;
  sort_order: number;
  featured: boolean;
  published: boolean;
  /** Present for administrators, and for everyone once it is published. */
  analysis?: unknown;
  analysis_published?: boolean;
};
export type LabActivity = {
  video_id: string;
  viewed_at: string | null;
  favorite: boolean;
  reflection: string;
};
export type LabCatalog = { categories: LabCategory[]; videos: LabVideo[]; activity: LabActivity[] };
export type LabReview = LabActivity & { title: string };
export type LabMetadata = { title: string; thumbnail: string };

const uuid = z.string().uuid();
const id = z.string().regex(videoId);
const order = z.number().int().min(0).max(1000000);
const seconds = z.number().int().min(0).max(86400).nullable();
const thumbnail = z
  .string()
  .max(2048)
  .refine((value) => !value || labThumbnailUrl(value));
const title = z.string().trim().min(1).max(160);
const video = z
  .object({
    id: uuid.optional(),
    youtube_id: id,
    title,
    thumbnail,
    category_ids: z.array(uuid).max(50),
    classification: z.enum(["good", "bad", "mixed"]),
    description: z.string().trim().max(3000),
    observation: z.string().trim().max(3000),
    question: z.string().trim().max(1000),
    start_seconds: seconds,
    end_seconds: seconds,
    sort_order: order,
    featured: z.boolean(),
    published: z.boolean(),
  })
  .refine(
    (item) =>
      (item.end_seconds === null || item.end_seconds > (item.start_seconds ?? 0)) &&
      (!item.published || item.category_ids.length > 0),
  );

export const labCatalogSchema: z.ZodType<LabCatalog> = z.object({
  categories: z.array(z.object({ id: uuid, name: z.string(), sort_order: z.number().int() })),
  videos: z.array(
    z.object({
      id: uuid,
      youtube_id: id,
      title: z.string(),
      thumbnail: z.string(),
      category_ids: z.array(uuid),
      classification: z.enum(["good", "bad", "mixed"]),
      description: z.string(),
      observation: z.string(),
      question: z.string(),
      start_seconds: seconds,
      end_seconds: seconds,
      sort_order: z.number().int(),
      featured: z.boolean(),
      published: z.boolean(),
      // Added by the campus server from the private analyses file, never by the database.
      analysis: z.unknown().optional(),
      analysis_published: z.boolean().optional(),
    }),
  ),
  activity: z.array(
    z.object({
      video_id: uuid,
      viewed_at: z.string().nullable(),
      favorite: z.boolean(),
      reflection: z.string(),
    }),
  ),
});

export const labAction = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("category"),
    id: uuid.optional(),
    name: z.string().trim().min(1).max(100),
    sort_order: order,
  }),
  z.object({ action: z.literal("remove-category"), id: uuid }),
  z.object({ action: z.literal("video"), video }),
  z.object({
    action: z.literal("bulk"),
    videos: z
      .array(z.object({ youtube_id: id, title, thumbnail }))
      .min(1)
      .max(30),
  }),
  z.object({
    action: z.literal("analysis"),
    video_id: uuid,
    analysis: labAnalysisSchema,
    publish: z.boolean(),
  }),
  z.object({
    action: z.literal("analysis-draft"),
    video_id: uuid,
    /** Optional transcript pasted from YouTube; used when the model cannot watch the video. */
    transcript: z.string().trim().max(60000),
    /** What the academy wants the analysis to focus on. */
    notes: z.string().trim().max(2000),
  }),
  z.object({
    action: z.literal("activity"),
    video_id: uuid,
    viewed: z.boolean().optional(),
    favorite: z.boolean().optional(),
    reflection: z.string().trim().max(5000).optional(),
  }),
]);
export type LabAction = z.infer<typeof labAction>;
