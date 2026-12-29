import { continuousCourse } from "../../academy-local/course/continuous";
import { guidedSessions } from "../../academy-local/course/guided-sessions";
import {
  liveAssignment,
  liveCourse,
  parsePreviewCourse,
  previewCourse,
  sharedSpaceUnits,
} from "./campus-preview-courses.server";
import {
  labAction,
  labCatalogSchema,
  youtubeThumbnail,
  labThumbnailUrl,
  youtubeId,
  youtubeWatch,
} from "./campus-lab";
import type { PreviewCourseSlug } from "./campus-preview-courses";
import { practiceAction } from "./campus-practice";
import { handleCoach } from "./coach.server";
import { handleSimulator } from "./simulator.server";
import { draftLabAnalysis, readAnalyses, withAnalyses, writeAnalysis } from "./lab-analysis.server";
import {
  chooseVoice,
  chosenVoice,
  narrate,
  sampleText,
  voiceOption,
  voiceOptions,
  voiceRequestSchema,
} from "./campus-voice.server";
import { handleCertificates } from "./certificates.server";
import { handleFinalExam } from "./final-exam.server";
import { handleRhetoric } from "./rhetoric.server";
import { canReadManual } from "./manual-access";
import { courseSlides } from "../components/campus/course-fields";
import { instructorGuide } from "./instructor-guides.server";
import {
  DEFAULT_COURSE,
  assignmentRequestSchema,
  readCourseAssignments,
  writeCourseAssignment,
} from "./course-assignments.server";
import {
  adminMutationSchema,
  questionEditSchema,
  readingEditSchema,
  hiddenBlockOffset,
  sectionTitleIndex,
  deletedSectionIndex,
  sectionOrderIndex,
  sectionOrderUnit,
  sectionTitleMaxLength,
  type QuestionEdit,
} from "./campus-admin-contracts";
import { z } from "zod";
import {
  AccessDenied,
  loadAuthorizedCourse,
  type ServerDependencies,
} from "../../academy-local/access/access.server";

const configSchema = z.object({
  ACADEMY_SUPABASE_URL: z
    .string()
    .url()
    .refine((value) => {
      const url = URL.parse(value);
      return url?.protocol === "https:" && url.origin === value;
    }),
  ACADEMY_SUPABASE_PUBLIC_KEY: z.string().min(1),
});

const independentSections: Record<string, { id: string; title: string }[]> = {
  "intro-5": [
    { id: "intro-5-filosofia", title: "La filosofía del método" },
    { id: "intro-5-principios", title: "Seis principios de trabajo" },
  ],
  "intro-6": [{ id: "intro-6-contexto", title: "La comunicación cambia con el contexto" }],
};

type ProjectedUnit = z.infer<typeof courseSchema>["units"][number] & {
  sourceUnitId: string;
  blockOffset: number;
  continuationStart?: number;
  answerSource?: { unitId: string; offset: number };
  /** Set on rewritten classes; their reading edits are stored under this key. */
  editUnit?: string;
};

/**
 * Default reading order: a welcome to read first, the participant's starting point to fill in
 * before class 2, and the base tools to consult; annexes by how they are used (daily training,
 * personal banks, preparing a talk, reference). An order saved by an administrator still wins.
 */
const introductionOrder = [
  "intro-1",
  "intro-5",
  "intro-8",
  "intro-5-filosofia",
  "intro-5-principios",
  "intro-2",
  "intro-3",
  "intro-4",
  "intro-7-diagnostico",
  // The graded diagnostic exam closes the starting point.
  "intro-9",
  "intro-6",
  "intro-6-contexto",
  "intro-7",
];
export const annexOrder = [
  "anexo-c",
  "anexo-k",
  "anexo-j",
  "anexo-b",
  "anexo-a",
  "anexo-i",
  "anexo-d",
  "anexo-e",
  "anexo-f",
  "anexo-g",
  "anexo-h",
];

function defaultOrder<T extends { id: string; kind: string }>(units: T[]): T[] {
  const rank = (unit: T, position: number) => {
    const list = unit.kind === "introduction" ? introductionOrder : annexOrder;
    const known = list.indexOf(unit.id);
    const kind = unit.kind === "introduction" ? 0 : unit.kind === "session" ? 1 : 2;
    return [kind, known === -1 ? list.length : known, position] as const;
  };
  return units
    .map((unit, position) => ({ unit, key: rank(unit, position) }))
    .sort((a, b) => a.key[0] - b.key[0] || a.key[1] - b.key[1] || a.key[2] - b.key[2])
    .map(({ unit }) => unit);
}

export function splitIntroductionSections(
  units: z.infer<typeof courseSchema>["units"],
): ProjectedUnit[] {
  return defaultOrder(splitSections(units));
}

function splitSections(units: z.infer<typeof courseSchema>["units"]): ProjectedUnit[] {
  const sections = units.flatMap((unit) => {
    // Rewritten classes keep their reading edits under their own key (see liveCourse).
    const editUnit = (unit as { editUnit?: string }).editUnit;
    const original = { ...unit, sourceUnitId: editUnit ?? unit.id, blockOffset: 0 };
    const sections = independentSections[unit.id];
    if (!sections || unit.kind !== "introduction") return [original];
    const offsets = sections.map(({ title }) =>
      unit.blocks.findIndex((block) => block.kind === "heading" && block.text.trim() === title),
    );
    if (offsets.some((offset, index) => offset <= (offsets[index - 1] ?? 0))) return [original];
    return [
      { ...original, blocks: unit.blocks.slice(0, offsets[0]) },
      ...sections.map((section, index) => ({
        ...original,
        ...section,
        blocks: unit.blocks.slice(offsets[index], offsets[index + 1]),
        blockOffset: offsets[index],
      })),
    ];
  });
  const context = sections.find(({ id }) => id === "intro-6-contexto");
  const continuation = sections.find(({ id }) => id === "intro-7");
  if (
    !context ||
    !continuation ||
    !continuation.blocks[6]?.text.startsWith("Antes de comunicar") ||
    continuation.blocks[7]?.text !== "Mi diagnóstico de comunicación"
  )
    return sections;

  const contextEnd = context.blocks.length;
  const diagnosis = continuation.blocks
    .slice(7, 13)
    .map((block, index) =>
      index === 5
        ? { ...block, text: "Cuando hablo, quiero que los demás me recuerden como…" }
        : block,
    );
  return sections.flatMap<ProjectedUnit>((unit) => {
    if (unit === context)
      return [
        {
          ...unit,
          blocks: [
            ...unit.blocks,
            { kind: "paragraph" as const, text: continuation.title },
            ...continuation.blocks.slice(0, 6),
          ],
          continuationStart: contextEnd,
        },
      ];
    if (unit !== continuation) return [unit];
    return [
      {
        ...unit,
        title: "Antes de comunicar: prepara tu mensaje",
        blocks: unit.blocks.slice(6, 7),
        blockOffset: 6,
        answerSource: { unitId: unit.id, offset: 6 },
      },
      {
        ...unit,
        id: "intro-7-diagnostico",
        title: "Mi diagnóstico de comunicación",
        blocks: diagnosis,
        blockOffset: 7,
        answerSource: { unitId: unit.id, offset: 7 },
      },
    ];
  });
}

function readingBlockLocation(
  unit: Pick<ProjectedUnit, "id" | "sourceUnitId" | "blockOffset" | "continuationStart">,
  index: number,
) {
  if (
    unit.continuationStart !== undefined &&
    index >= unit.continuationStart &&
    index < hiddenBlockOffset
  ) {
    return index === unit.continuationStart
      ? { id: unit.id, index }
      : { id: "intro-7", index: index - unit.continuationStart - 1 };
  }
  return index >= hiddenBlockOffset
    ? { id: unit.id, index }
    : { id: unit.sourceUnitId, index: unit.blockOffset + index };
}

function projectedQuestionEdits(edits: QuestionEdit[]): QuestionEdit[] {
  return edits.map((edit) =>
    edit.unit_id === "intro-7" && /^intro-7:(9|10|11|12)$/.test(edit.field_key)
      ? { ...edit, unit_id: "intro-7-diagnostico" }
      : edit,
  );
}

function orderedUnits<T extends { id: string; kind?: string }>(
  units: T[],
  storedOrder?: string,
): T[] {
  if (!storedOrder) return units;
  let order: unknown;
  try {
    order = JSON.parse(storedOrder);
  } catch {
    return units;
  }
  if (!Array.isArray(order)) return units;
  const ranks = new Map(order.map((id, index) => [id, index]));
  // A saved order created before this split keeps the new sections beside their parent.
  for (const [parent, sections] of Object.entries(independentSections)) {
    const parentRank = ranks.get(parent);
    if (parentRank === undefined) continue;
    sections.forEach(({ id }, index) => {
      if (!ranks.has(id)) ranks.set(id, parentRank + (index + 1) / (sections.length + 1));
    });
  }
  const activityRank = ranks.get("intro-7");
  if (activityRank !== undefined && !ranks.has("intro-7-diagnostico"))
    ranks.set("intro-7-diagnostico", activityRank + 0.5);
  // A saved order that predates sections added later (new pages or annexes) is out of date:
  // mixing it with the new sections would scatter them, so the default order applies.
  if (units.some(({ id }) => !ranks.has(id))) return units;
  // The order is followed inside each part of the index; the parts themselves never split.
  return [...units].sort(
    (a, b) => indexPart(a) - indexPart(b) || ranks.get(a.id)! - ranks.get(b.id)!,
  );
}

/** Annex groups: daily training, personal banks, preparing a talk, reference. */
const annexParts: Record<string, number> = {
  "anexo-c": 0,
  "anexo-k": 0,
  "anexo-j": 0,
  "anexo-b": 0,
  "anexo-a": 0,
  "anexo-i": 0,
  "anexo-d": 1,
  "anexo-e": 1,
  "anexo-f": 1,
  "anexo-g": 2,
  "anexo-h": 3,
};

/** The part of the student index a section belongs to, in reading order. */
function indexPart(unit: { id: string; kind?: string }) {
  if (unit.kind === "session") return 10;
  if (unit.kind === "annex") {
    const part = annexParts[unit.id];
    return part === undefined ? 30 : 20 + part;
  }
  if (["intro-2", "intro-3", "intro-4", "intro-7-diagnostico", "intro-9"].includes(unit.id))
    return 1;
  if (["intro-6", "intro-6-contexto", "intro-7"].includes(unit.id)) return 2;
  return 0;
}

const courseSchema = z.object({
  title: z.string(),
  sourceSha256: z.string(),
  sourcePageCount: z.number(),
  units: z
    .array(
      z.object({
        id: z.string(),
        kind: z.enum(["introduction", "session", "annex"]),
        title: z.string(),
        sourcePages: z.array(z.number()),
        blocks: z.array(
          z.object({
            kind: z.enum(["heading", "paragraph", "prompt"]),
            text: z.string(),
          }),
        ),
        sessionNumber: z.number().optional(),
      }),
    )
    .min(1),
});

const credentialsSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(1024),
});
const tokenSchema = z
  .string()
  .max(3500)
  .regex(/^[\w-]+\.[\w-]+\.[\w-]+$/);
const cookieName = "academy_session";

function reply(status: number, body: unknown, cookie?: string) {
  const headers = new Headers({
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  if (cookie) headers.set("Set-Cookie", cookie);
  return Response.json(body, { status, headers });
}

function sessionCookie(url: URL, token: string, maxAge: number) {
  return [
    `${cookieName}=${token}`,
    "Path=/api/campus/",
    "HttpOnly",
    "SameSite=Strict",
    `Max-Age=${maxAge}`,
    ...(url.protocol === "https:" ? ["Secure"] : []),
  ].join("; ");
}

export async function handleCampus(request: Request, env: unknown): Promise<Response> {
  const url = new URL(request.url);
  const endpoint = url.pathname;
  const admin = endpoint === "/api/campus/admin";
  const practice = endpoint === "/api/campus/practice";
  const laboratory = endpoint === "/api/campus/lab";
  const coach = endpoint === "/api/campus/coach";
  const certificates = endpoint === "/api/campus/certificate";
  const exam = endpoint === "/api/campus/exam";
  const rhetoric = endpoint === "/api/campus/retorica";
  const simulator = endpoint === "/api/campus/simulador";
  const method = request.method;
  // The administrator assigns each student's course through the course endpoint.
  const courseAssignment =
    endpoint === "/api/campus/course" && url.searchParams.get("view") === "course-assignment";
  const allowed =
    admin ||
    practice ||
    laboratory ||
    coach ||
    certificates ||
    exam ||
    rhetoric ||
    simulator ||
    courseAssignment
      ? ["GET", "POST"]
      : endpoint === "/api/campus/course" || endpoint === "/api/campus/manual"
        ? ["GET"]
        : ["POST"];
  if (!allowed.includes(method)) return reply(405, { error: "method" });
  if (method === "POST" && request.headers.get("origin") !== url.origin) {
    return reply(403, { error: "origin" });
  }
  if (endpoint === "/api/campus/logout") {
    return reply(200, { ok: true }, sessionCookie(url, "", 0));
  }

  const cookie = request.headers
    .get("cookie")
    ?.split(";")
    .map((value) => value.trim())
    .find((value) => value.startsWith(`${cookieName}=`))
    ?.slice(cookieName.length + 1);
  // Browser-managed account sessions work even when preview iframe cookies are blocked.
  const authorization = request.headers.get("authorization");
  const bearer = authorization?.startsWith("Bearer ") ? authorization.slice(7) : undefined;
  const session = tokenSchema.safeParse(bearer ?? cookie);
  if (
    (method === "GET" ||
      admin ||
      practice ||
      laboratory ||
      coach ||
      certificates ||
      exam ||
      rhetoric ||
      simulator ||
      courseAssignment) &&
    !session.success
  )
    return reply(401, { error: "session" });

  const bindings = { ...process.env, ...(env as Record<string, unknown>) };
  const configuredUrl = bindings.SUPABASE_URL ?? bindings.ACADEMY_SUPABASE_URL;
  const config = configSchema.safeParse({
    ACADEMY_SUPABASE_URL:
      typeof configuredUrl === "string" ? configuredUrl.trim().replace(/\/+$/, "") : configuredUrl,
    ACADEMY_SUPABASE_PUBLIC_KEY:
      bindings.SUPABASE_PUBLISHABLE_KEY ??
      bindings.SUPABASE_ANON_KEY ??
      bindings.ACADEMY_SUPABASE_PUBLIC_KEY,
  });
  if (!config.success) return reply(503, { error: "campus-auth-config" });

  const settings = config.data;
  const upstream = (path: string, key: string, init: RequestInit = {}) =>
    fetch(`${settings.ACADEMY_SUPABASE_URL}${path}`, {
      ...init,
      headers: { apikey: key, ...init.headers },
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
    });
  const publicKey = settings.ACADEMY_SUPABASE_PUBLIC_KEY;

  try {
    if (endpoint === "/api/campus/login") {
      if (request.headers.get("content-type")?.split(";")[0] !== "application/json") {
        return reply(415, { error: "content-type" });
      }
      const credentials = credentialsSchema.safeParse(await request.json().catch(() => null));
      if (!credentials.success) return reply(400, { error: "credentials" });
      const response = await upstream("/auth/v1/token?grant_type=password", publicKey, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials.data),
      });
      if ([400, 401, 403].includes(response.status)) return reply(401, { error: "credentials" });
      if (response.status === 429) return reply(429, { error: "rate-limit" });
      if (!response.ok) return reply(503, { error: "unavailable" });
      const result = z
        .object({
          access_token: tokenSchema,
          expires_in: z.number().int().positive(),
        })
        .parse(await response.json());
      return reply(
        200,
        { ok: true },
        sessionCookie(url, result.access_token, Math.min(3600, result.expires_in)),
      );
    }

    if (!session.success) return reply(401, { error: "session" });
    if (endpoint === "/api/campus/course" && url.searchParams.get("program") === "continuo") {
      const program = z.string().trim().uuid().safeParse(bindings.ACADEMY_CONTINUOUS_PROGRAM_ID);
      if (
        !program.success ||
        program.data.toLowerCase() === String(bindings.ACADEMY_PROGRAM_ID).trim().toLowerCase()
      )
        return reply(503, { error: "continuous-program-config" });
      const headers = { Authorization: `Bearer ${session.data}` };
      const identity = await upstream("/auth/v1/user", publicKey, { headers });
      if (!identity.ok) return adminRpcError(identity);
      const user = z.object({ id: z.string().uuid() }).parse(await identity.json());
      const access = await upstream("/rest/v1/rpc/academy_can_access_program", publicKey, {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({ target_program: program.data }),
      });
      if (!access.ok) return adminRpcError(access);
      if ((await access.json()) !== true) return reply(403, { error: "access" });
      const query = new URLSearchParams({
        select: "starts_at,ends_at",
        program_id: `eq.${program.data}`,
        student_id: `eq.${user.id}`,
        status: "eq.active",
        limit: "1",
      });
      const enrolled = await upstream(`/rest/v1/academy_enrollments?${query}`, publicKey, {
        headers,
      });
      if (!enrolled.ok) return adminRpcError(enrolled);
      const [enrollment] = z
        .array(
          z.object({
            starts_at: z.string(),
            ends_at: z.string().nullable(),
          }),
        )
        .parse(await enrolled.json());
      const now = Date.now();
      if (
        !enrollment ||
        Date.parse(enrollment.starts_at) > now ||
        (enrollment.ends_at && Date.parse(enrollment.ends_at) <= now)
      )
        return reply(403, { error: "access" });
      const schedule = bindings.ACADEMY_CONTINUOUS_START_AT;
      const origin =
        schedule === undefined || schedule === "" ? enrollment.starts_at : String(schedule);
      const start = Date.parse(origin);
      if (!Number.isFinite(start) || start < Date.UTC(2000, 0, 1))
        return reply(503, { error: "continuous-calendar-config" });
      return reply(200, {
        ...continuousCourse(program.data, origin, now),
        spaces: sharedSpaceUnits(),
      });
    }
    const program = z.string().trim().uuid().safeParse(bindings.ACADEMY_PROGRAM_ID);
    if (!program.success) return reply(503, { error: "campus-program-config" });
    const programId = program.data;
    const rpc = (name: string, args: Record<string, unknown>, token = session.data) =>
      upstream(`/rest/v1/rpc/${name}`, publicKey, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify(args),
      });

    if (endpoint === "/api/campus/voice") {
      if (request.headers.get("content-type")?.split(";")[0] !== "application/json")
        return reply(415, { error: "content-type" });
      const body = voiceRequestSchema.safeParse(await request.json().catch(() => null));
      if (!body.success) return reply(400, { error: "voice-text" });
      const isAdmin = async () => {
        const permission = await rpc("academy_is_admin", {});
        return permission.ok && (await permission.json()) === true;
      };
      const storage = z
        .string()
        .min(1)
        .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
      const voiceDeps = { upstream, storageKey: storage.success ? storage.data : null, bindings };
      const audioReply = (result: Awaited<ReturnType<typeof narrate>>) =>
        result.ok
          ? new Response(result.audio, {
              status: 200,
              headers: {
                "Content-Type": result.type,
                "Cache-Control": "private, max-age=86400",
                "X-Content-Type-Options": "nosniff",
                "X-Robots-Tag": "noindex, nofollow, noarchive",
                "X-Academy-Voice": result.voice,
              },
            })
          : reply(result.status, { error: result.error });
      if ("text" in body.data) {
        // Narration is for people in the course (or administrators previewing it).
        const access = await rpc("academy_can_access_program", { target_program: programId });
        if (!access.ok) return adminRpcError(access);
        if ((await access.json()) !== true && !(await isAdmin()))
          return reply(403, { error: "access" });
        return audioReply(await narrate(body.data.text, voiceDeps));
      }
      // Trying and choosing voices is for administrators only.
      if (!(await isAdmin())) return reply(403, { error: "access" });
      if ("sample" in body.data)
        return audioReply(await narrate(sampleText, voiceDeps, voiceOption(body.data.sample)));
      if ("select" in body.data) {
        if (!(await chooseVoice(body.data.select, voiceDeps)))
          return reply(503, { error: "voice-storage" });
        return reply(200, { voice: body.data.select });
      }
      const current = await chosenVoice(voiceDeps);
      return reply(200, {
        voice: current.id,
        options: voiceOptions.map(({ id, label, description }) => ({ id, label, description })),
      });
    }
    if (coach) return await handleCoach(request, { rpc, reply, programId, bindings });
    if (simulator)
      return await handleSimulator(request, url, {
        rpc,
        reply,
        programId,
        bindings,
        upstream,
        publicKey,
        sessionToken: session.data,
      });
    if (certificates) return await handleCertificates(request, url, { rpc, reply, programId });
    if (rhetoric) {
      const club = z.string().trim().uuid().safeParse(bindings.ACADEMY_CONTINUOUS_PROGRAM_ID);
      return await handleRhetoric(request, url, {
        rpc,
        reply,
        programId,
        clubProgramId: club.success ? club.data : null,
      });
    }
    if (exam)
      return await handleFinalExam(request, url, {
        rpc,
        reply,
        programId,
        bindings,
        upstream,
        publicKey,
        sessionToken: session.data,
      });

    if (laboratory) {
      const params = { target_program: programId };
      const labStorageKey = () => {
        const key = z
          .string()
          .min(1)
          .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
        return key.success ? key.data : null;
      };
      const view = url.searchParams.get("view");
      const studentPreview = view === "student-preview";
      if (method === "POST") {
        if (studentPreview) return reply(405, { error: "method" });
        const action = labAction.safeParse(await request.json().catch(() => null));
        if (!action.success) return reply(400, { error: "lab-data" });
        if (action.data.action === "analysis") {
          const { video_id, analysis, publish } = action.data;
          if (publish && !analysis.verdict) return reply(400, { error: "lab-analysis-empty" });
          // The admin catalog checks the role and that the video belongs to the Laboratorio.
          const catalog = await rpc("academy_lab_catalog", { ...params, admin_view: true });
          if (!catalog.ok) return labRpcError(catalog);
          const parsed = labCatalogSchema.safeParse(await catalog.json().catch(() => null));
          if (!parsed.success) return reply(502, { error: "lab-catalog-contract" });
          if (!parsed.data.videos.some(({ id }) => id === video_id))
            return reply(404, { error: "lab-video-missing" });
          const key = labStorageKey();
          if (!key) return reply(503, { error: "lab-analysis-storage" });
          try {
            await writeAnalysis(upstream, key, programId, video_id, {
              analysis,
              published: publish,
            });
          } catch {
            return reply(502, { error: "lab-analysis-storage" });
          }
          return reply(200, { ok: true, analysis_published: publish });
        }
        if (action.data.action === "analysis-draft") {
          const draft = action.data;
          // The admin catalog both checks the role and returns the unpublished video to analyse.
          const catalog = await rpc("academy_lab_catalog", { ...params, admin_view: true });
          if (!catalog.ok) return labRpcError(catalog);
          const parsed = labCatalogSchema.safeParse(await catalog.json().catch(() => null));
          if (!parsed.success) return reply(502, { error: "lab-catalog-contract" });
          const video = parsed.data.videos.find(({ id }) => id === draft.video_id);
          if (!video) return reply(404, { error: "lab-video-missing" });
          const result = await draftLabAnalysis(video, draft, bindings);
          return result.ok
            ? reply(200, { analysis: result.analysis })
            : reply(result.status, { error: result.error });
        }
        const result = await rpc("academy_lab_write", { ...params, payload: action.data });
        if (!result.ok) return labRpcError(result);
        const body = await result.json().catch(() => null);
        if (action.data.action === "video" && body?.ok !== true)
          return reply(502, { error: "lab-save-contract" });
        return reply(200, body);
      }
      if (view === "metadata") {
        const id = youtubeId(url.searchParams.get("url") ?? "");
        if (!id) return reply(400, { error: "lab-url" });
        const permission = await rpc("academy_is_admin", {});
        if (!permission.ok) return labRpcError(permission);
        if ((await permission.json()) !== true) return reply(403, { error: "access" });
        const endpoint = new URL("https://www.youtube.com/oembed");
        endpoint.searchParams.set("url", youtubeWatch(id));
        endpoint.searchParams.set("format", "json");
        try {
          const metadata = await fetch(endpoint, {
            signal: AbortSignal.timeout(3500),
            redirect: "error",
          });
          if (metadata.ok) {
            const details = z
              .object({ title: z.string(), thumbnail_url: z.string() })
              .safeParse(await metadata.json());
            if (details.success)
              return reply(200, {
                title: details.data.title.trim().slice(0, 160),
                thumbnail: labThumbnailUrl(details.data.thumbnail_url)
                  ? details.data.thumbnail_url
                  : "",
              });
          }
        } catch {
          // Private, unavailable or restricted videos can be completed manually.
        }
        return reply(200, { title: "", thumbnail: youtubeThumbnail(id) });
      }
      if (view === "students") {
        const result = await rpc("academy_admin_applicants", params);
        return result.ok ? reply(200, await result.json()) : labRpcError(result);
      }
      if (view === "review") {
        const student = z.string().uuid().safeParse(url.searchParams.get("student"));
        if (!student.success) return reply(400, { error: "lab-student" });
        const result = await rpc("academy_admin_lab_review", {
          ...params,
          target_student: student.data,
        });
        return result.ok ? reply(200, await result.json()) : labRpcError(result);
      }
      const result = await rpc("academy_lab_catalog", {
        ...params,
        admin_view: view === "admin" || studentPreview,
      });
      if (!result.ok) return labRpcError(result);
      const catalog = labCatalogSchema.safeParse(await result.json().catch(() => null));
      if (!catalog.success) return reply(502, { error: "lab-catalog-contract" });
      const adminView = view === "admin";
      let stored = {};
      const key = labStorageKey();
      try {
        if (key) stored = await readAnalyses(upstream, key, programId);
      } catch {
        // The library still works without analyses if the file cannot be read.
      }
      const videos = withAnalyses(
        studentPreview
          ? catalog.data.videos.filter((video) => video.published)
          : catalog.data.videos,
        stored,
        adminView,
      );
      return reply(
        200,
        studentPreview ? { ...catalog.data, videos, activity: [] } : { ...catalog.data, videos },
      );
    }

    if (practice) {
      if (method === "GET") {
        if (url.searchParams.get("instructor") === "1") {
          const permission = await rpc("academy_is_admin", {});
          if (!permission.ok) return adminRpcError(permission);
          if ((await permission.json()) !== true) return reply(403, { error: "access" });
        }
        const rawLesson = url.searchParams.get("lesson");
        const lesson = rawLesson === null ? null : Number(rawLesson);
        if (lesson !== null && (!Number.isInteger(lesson) || lesson < 1 || lesson > 12)) {
          return reply(400, { error: "lesson" });
        }
        const result = await rpc("academy_practice_history", {
          target_program: programId,
          target_lesson: lesson,
        });
        return result.ok ? reply(200, await result.json()) : adminRpcError(result);
      }
      const input = practiceAction.safeParse(await request.json().catch(() => null));
      if (!input.success) return reply(400, { error: "input" });
      const payload = input.data;
      const params = { target_program: programId };
      switch (payload.action) {
        case "draw": {
          const result = await rpc("academy_practice_draw", {
            ...params,
            target_lesson: payload.lesson,
            category_choice: payload.category,
            difficulty_choice: payload.difficulty,
          });
          return result.ok ? reply(200, (await result.json())[0] ?? null) : adminRpcError(result);
        }
        case "guided": {
          const activity = guidedSessions([], payload.lesson)?.find(
            ({ id }) => id === payload.activity,
          );
          const take = activity?.recording?.takes[payload.take];
          if (!activity || !take || activity.recording?.referenceTake === payload.take)
            return reply(400, { error: "activity" });
          const identity = await upstream("/auth/v1/user", publicKey, {
            headers: { Authorization: `Bearer ${session.data}` },
          });
          if (!identity.ok) return adminRpcError(identity);
          const student = z.object({ id: z.string().uuid() }).parse(await identity.json()).id;
          const key = z
            .string()
            .min(1)
            .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
          if (!key.success) return reply(503, { error: "campus-guided-delivery" });
          const result = await upstream("/rest/v1/rpc/academy_practice_guided", key.data, {
            method: "POST",
            headers: {
              ...(key.data.startsWith("sb_") ? {} : { Authorization: `Bearer ${key.data}` }),
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              ...params,
              target_user: student,
              target_lesson: payload.lesson,
              activity_key: `${activity.id}:${payload.take}`,
              activity_prompt: `${activity.title} · ${take}`,
            }),
          });
          return result.ok ? reply(200, (await result.json())[0] ?? null) : adminRpcError(result);
        }
        case "assignment": {
          // The class assignment comes from the course on the server, never from the browser.
          const lessons = await rpc("academy_my_lessons", params);
          if (!lessons.ok) return adminRpcError(lessons);
          const unlocked = z.array(z.number().int()).safeParse(await lessons.json());
          if (!unlocked.success || !unlocked.data.includes(payload.lesson))
            return reply(403, { error: "access" });
          const identity = await upstream("/auth/v1/user", publicKey, {
            headers: { Authorization: `Bearer ${session.data}` },
          });
          if (!identity.ok) return adminRpcError(identity);
          const student = z.object({ id: z.string().uuid() }).parse(await identity.json()).id;
          const key = z
            .string()
            .min(1)
            .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
          if (!key.success) return reply(503, { error: "assignment-unavailable" });
          // The prompt is the one of the course the student is enrolled in.
          let enrolledCourse: PreviewCourseSlug | null = null;
          try {
            enrolledCourse =
              (await readCourseAssignments(upstream, key.data, programId))[student]?.course ?? null;
          } catch {
            enrolledCourse = null;
          }
          const assignment = liveAssignment(payload.lesson, enrolledCourse);
          if (!assignment) return reply(400, { error: "assignment" });
          const service = {
            ...(key.data.startsWith("sb_") ? {} : { Authorization: `Bearer ${key.data}` }),
            "Content-Type": "application/json",
          };
          const prompt = `Entrega de la clase ${String(payload.lesson).padStart(2, "0")} · ${assignment.prompt}`;
          const question = await upstream(
            "/rest/v1/academy_practice_questions?on_conflict=prompt&select=id,prompt,category,difficulty",
            key.data,
            {
              method: "POST",
              headers: { ...service, Prefer: "resolution=merge-duplicates,return=representation" },
              body: JSON.stringify({
                lesson: payload.lesson,
                category: "criterio",
                difficulty: 1,
                prompt,
              }),
            },
          );
          if (!question.ok) {
            console.error("campus assignment question", question.status, await question.text());
            return reply(503, { error: "assignment-unavailable" });
          }
          const [row] = z
            .array(z.object({ id: z.number(), category: z.string(), difficulty: z.number() }))
            .parse(await question.json());
          const created = await upstream(
            "/rest/v1/academy_practice_attempts?on_conflict=student_id,question_id",
            key.data,
            {
              method: "POST",
              headers: { ...service, Prefer: "resolution=ignore-duplicates,return=minimal" },
              body: JSON.stringify({
                program_id: programId,
                student_id: student,
                question_id: row.id,
              }),
            },
          );
          if (!created.ok) {
            console.error("campus assignment attempt", created.status, await created.text());
            return reply(503, { error: "assignment-unavailable" });
          }
          const query = new URLSearchParams({
            select: "id,submitted_at",
            program_id: `eq.${programId}`,
            student_id: `eq.${student}`,
            question_id: `eq.${row.id}`,
          });
          const attempt = await upstream(`/rest/v1/academy_practice_attempts?${query}`, key.data, {
            headers: service,
          });
          if (!attempt.ok) return reply(503, { error: "assignment-unavailable" });
          const [found] = z
            .array(z.object({ id: z.string().uuid(), submitted_at: z.string().nullable() }))
            .parse(await attempt.json());
          if (!found) return reply(503, { error: "assignment-unavailable" });
          return reply(200, {
            id: found.id,
            prompt,
            category: row.category,
            difficulty: row.difficulty,
            submitted_at: found.submitted_at,
          });
        }
        case "submit": {
          const result = await rpc("academy_practice_submit", {
            ...params,
            target_attempt: payload.attempt,
            seconds: payload.seconds,
          });
          return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
        }
        case "lessons": {
          const result = await rpc("academy_admin_lessons", {
            ...params,
            target_user: payload.student,
            lessons: payload.lessons ?? null,
          });
          return result.ok ? reply(200, await result.json()) : adminRpcError(result);
        }
        case "grade": {
          const result = await rpc("academy_practice_grade", {
            ...params,
            target_attempt: payload.attempt,
            ratings: payload.scores,
            notes: payload.feedback,
          });
          return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
        }
      }
    }

    const mutation =
      admin && method === "POST"
        ? adminMutationSchema.safeParse(await request.json().catch(() => null))
        : undefined;
    if (mutation && !mutation.success) return reply(400, { error: "input" });

    if (admin && method === "GET" && url.searchParams.get("view") === "answers") {
      const student = z.string().uuid().safeParse(url.searchParams.get("student"));
      if (!student.success) return reply(400, { error: "student" });
      const answers = await rpc("academy_admin_answers", {
        target_program: programId,
        target_user: student.data,
      });
      return answers.ok ? reply(200, await answers.json()) : adminRpcError(answers);
    }

    if (
      admin &&
      method === "GET" &&
      !["questions", "reading"].includes(url.searchParams.get("view") ?? "")
    ) {
      const applicants = await rpc("academy_admin_applicants", { target_program: programId });
      if (!applicants.ok) return adminRpcError(applicants);
      return reply(200, await applicants.json());
    }
    if (mutation?.data?.action === "access") {
      const result = await rpc("academy_admin_set_access", {
        target_program: programId,
        target_user: mutation.data.userId,
        decision: mutation.data.decision,
      });
      return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
    }

    const serviceKey = z
      .string()
      .min(1)
      .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
    if (!serviceKey.success) return reply(503, { error: "unavailable" });

    const readEdits = async (source: string) => {
      const response = await rpc("academy_read_question_edits", {
        target_program: programId,
        target_source: source,
      });
      if (!response.ok) throw new Error("Questions unavailable");
      return z.array(questionEditSchema).parse(await response.json());
    };

    const readReadingEdits = (source: string) => {
      const query = new URLSearchParams({
        select: "unit_id,block_index,body",
        program_id: `eq.${programId}`,
        source_version: `eq.${source}`,
        order: "unit_id,block_index",
      });
      const key = serviceKey.data;
      return upstream(`/rest/v1/academy_reading_edits?${query}`, key, {
        headers: key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` },
      });
    };

    const deps: ServerDependencies = {
      async verifyBearer(bearer) {
        const authorization = { Authorization: `Bearer ${bearer}` };
        const user = await upstream("/auth/v1/user", publicKey, { headers: authorization });
        if (!user.ok) return null;
        return {
          async rpc(name, args) {
            const response = await upstream(`/rest/v1/rpc/${name}`, publicKey, {
              method: "POST",
              headers: { ...authorization, "Content-Type": "application/json" },
              body: JSON.stringify(args ?? {}),
            });
            return response.ok
              ? { data: await response.json(), error: null }
              : { data: null, error: true };
          },
        };
      },
      async readCourse(programId) {
        const key = serviceKey.data;
        const response = await upstream(
          `/storage/v1/object/authenticated/academy-private/${programId}.json`,
          key,
          { headers: key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` } },
        );
        if (!response.ok) throw new Error("Course unavailable");
        return courseSchema.parse(await response.json());
      },
    };

    if (admin) {
      const permission = await rpc("academy_is_admin", {});
      if (!permission.ok) return adminRpcError(permission);
      if ((await permission.json()) !== true) return reply(403, { error: "access" });
      const course = liveCourse(await deps.readCourse(programId));
      const readingResponse = await readReadingEdits(course.sourceSha256);
      const readingView =
        url.searchParams.get("view") === "reading" || mutation?.data?.action === "reading";
      if (!readingResponse.ok) {
        const details = await readingResponse
          .clone()
          .json()
          .catch(() => null);
        if (
          readingView ||
          mutation?.data?.action === "section-order" ||
          !["42P01", "PGRST205"].includes(details?.code)
        )
          return adminRpcError(readingResponse);
      }
      const readingEdits = readingResponse.ok
        ? z.array(readingEditSchema).parse(await readingResponse.json())
        : [];
      const byBlock = new Map(
        readingEdits.map((edit) => [`${edit.unit_id}:${edit.block_index}`, edit.body]),
      );
      const activeUnits = orderedUnits(
        splitIntroductionSections(course.units).filter(
          ({ id }) => !byBlock.has(`${id}:${deletedSectionIndex}`),
        ),
        byBlock.get(`${sectionOrderUnit}:${sectionOrderIndex}`),
      );
      if (mutation?.data?.action === "section-order") {
        const { source, unitIds } = mutation.data;
        if (source !== course.sourceSha256) return reply(409, { error: "course-changed" });
        const visible = activeUnits.filter(({ id }) => !readingView || id !== "anexo-a");
        const ids = new Set(unitIds);
        if (
          ids.size !== unitIds.length ||
          ids.size !== visible.length ||
          visible.some(({ id }) => !ids.has(id))
        )
          return reply(409, { error: "course-changed" });
        // Keep sections excluded by this editor in their existing slots.
        let index = 0;
        const order = activeUnits.map(({ id }) => (ids.has(id) ? unitIds[index++] : id));
        const result = await rpc("academy_admin_write_reading", {
          target_program: programId,
          target_source: source,
          target_unit: sectionOrderUnit,
          target_block: sectionOrderIndex,
          new_body: JSON.stringify(order),
          reset_block: false,
        });
        return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
      }
      if (readingView) {
        const units = activeUnits
          .filter(({ id }) => id !== "anexo-a")
          .map((unit) => ({
            id: unit.id,
            title: unit.title,
            blockOffset: unit.blockOffset,
            sourceUnitId: unit.sourceUnitId,
            continuationStart: unit.continuationStart,
            blocks: [
              { index: sectionTitleIndex, kind: "heading", original: unit.title },
              ...courseSlides(unit).flatMap(({ blocks }) =>
                blocks.map((index) => ({
                  index,
                  kind: unit.blocks[index].kind,
                  original: unit.blocks[index].text,
                })),
              ),
            ],
          }));
        if (mutation?.data?.action === "reading") {
          const { source, edit, reset, hidden } = mutation.data;
          if (source !== course.sourceSha256) return reply(409, { error: "course-changed" });
          const unit = units.find(({ id }) => id === edit.unit_id);
          const deleting = edit.block_index === deletedSectionIndex;
          const sectionTitle = edit.block_index === sectionTitleIndex;
          if (deleting || sectionTitle) {
            if (
              !activeUnits.some(({ id }) => id === edit.unit_id) ||
              hidden !== undefined ||
              (deleting && reset)
            )
              return reply(400, { error: "reading" });
          } else if (!unit?.blocks.some(({ index }) => index === edit.block_index)) {
            return reply(400, { error: "reading" });
          }
          if (
            !reset &&
            edit.block_index === sectionTitleIndex &&
            (edit.body.length > sectionTitleMaxLength || /[\r\n]/.test(edit.body))
          )
            return reply(400, { error: "reading" });

          const location = readingBlockLocation(
            {
              id: edit.unit_id,
              sourceUnitId: unit?.sourceUnitId ?? edit.unit_id,
              blockOffset: unit?.blockOffset ?? 0,
              continuationStart: unit?.continuationStart,
            },
            edit.block_index,
          );
          const result = await rpc("academy_admin_write_reading", {
            target_program: programId,
            target_source: source,
            target_unit: location.id,
            target_block:
              hidden === undefined ? location.index : hiddenBlockOffset + location.index,
            new_body: deleting ? "deleted" : hidden === undefined ? edit.body : "hidden",
            reset_block: hidden === undefined ? reset : !hidden,
          });
          return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
        }

        return reply(200, {
          source: course.sourceSha256,
          units: units.map((unit) => ({
            id: unit.id,
            title: byBlock.get(`${unit.id}:${sectionTitleIndex}`) ?? unit.title,
            blocks: unit.blocks.map((block) => {
              const location = readingBlockLocation(unit, block.index);
              return {
                ...block,
                edited: byBlock.get(`${location.id}:${location.index}`),
                hidden:
                  location.index < hiddenBlockOffset &&
                  byBlock.has(`${location.id}:${hiddenBlockOffset + location.index}`),
              };
            }),
          })),
        });
      }
      const catalog = activeUnits.map((unit) => ({
        id: unit.id,
        title: byBlock.get(`${unit.id}:${sectionTitleIndex}`) ?? unit.title,
        questions: courseSlides(unit).flatMap(({ field }) =>
          field
            ? [
                {
                  unit_id: unit.id,
                  field_key: field.key,
                  label: field.label,
                  response_type: "original",
                  hidden: false,
                },
              ]
            : [],
        ),
      }));
      if (mutation?.data?.action === "question") {
        const { source, question, reset } = mutation.data;
        if (source !== course.sourceSha256) return reply(409, { error: "course-changed" });
        const unit = catalog.find(({ id }) => id === question.unit_id);
        const custom = /^custom:[0-9a-f-]{36}$/i.test(question.field_key);
        if (
          !unit ||
          (!custom && !unit.questions.some(({ field_key }) => field_key === question.field_key))
        ) {
          return reply(400, { error: "question" });
        }
        const result = await rpc("academy_admin_write_question", {
          target_program: programId,
          target_source: source,
          target_unit:
            question.unit_id === "intro-7-diagnostico" && !custom ? "intro-7" : question.unit_id,
          target_key: question.field_key,
          question_label: question.label,
          question_type: question.response_type,
          question_hidden: question.hidden,
          reset_question: reset,
        });
        return result.ok ? reply(200, { ok: true }) : adminRpcError(result);
      }
      return reply(200, {
        source: course.sourceSha256,
        units: catalog,
        edits: projectedQuestionEdits(await readEdits(course.sourceSha256)).filter((edit) =>
          catalog.some(({ id }) => id === edit.unit_id),
        ),
      });
    }

    if (endpoint === "/api/campus/manual") {
      const kind = url.searchParams.get("kind") ?? "instructor";
      if (kind !== "instructor" && kind !== "participant") return reply(400, { error: "manual" });
      const identity = await upstream("/auth/v1/user", publicKey, {
        headers: { Authorization: `Bearer ${session.data}` },
      });
      if (!identity.ok) return reply(401, { error: "session" });
      const user = z.object({ id: z.string().uuid() }).parse(await identity.json());
      const roleResponse = await upstream(
        `/rest/v1/academy_user_roles?user_id=eq.${user.id}&select=role`,
        publicKey,
        {
          headers: { Authorization: `Bearer ${session.data}` },
        },
      );
      if (!roleResponse.ok) return reply(503, { error: "unavailable" });
      const roles = z
        .array(z.object({ role: z.string() }))
        .parse(await roleResponse.json())
        .map((row) => row.role);
      let enrolled = false;
      if (kind === "participant") {
        const access = await rpc("academy_can_access_program", { target_program: programId });
        if (!access.ok) return adminRpcError(access);
        enrolled = (await access.json()) === true;
      }
      if (!canReadManual(kind, user.id, roles, enrolled)) return reply(403, { error: "access" });
      const key = serviceKey.data;
      const privateHeaders: Record<string, string> = key.startsWith("sb_")
        ? {}
        : { Authorization: `Bearer ${key}` };
      const base = `/storage/v1/object/authenticated/academy-private/${programId}-manual-${kind}`;
      const manifestResponse = await upstream(`${base}.json`, key, { headers: privateHeaders });
      if (!manifestResponse.ok) return reply(503, { error: "manual-unavailable" });
      const manifest = z
        .object({
          pages: z
            .array(
              z.object({
                offset: z.number().int().nonnegative(),
                size: z.number().int().positive(),
                width: z.number().int().positive(),
                height: z.number().int().positive(),
              }),
            )
            .min(1),
        })
        .parse(await manifestResponse.json());
      const rawPage = url.searchParams.get("page");
      if (rawPage === null) return reply(200, { pageCount: manifest.pages.length });
      const page = Number(rawPage);
      if (
        !/^\d+$/.test(rawPage) ||
        !Number.isInteger(page) ||
        page < 1 ||
        page > manifest.pages.length
      )
        return reply(400, { error: "page" });
      const entry = manifest.pages[page - 1];
      const image = await upstream(`${base}.tar`, key, {
        headers: {
          ...privateHeaders,
          Range: `bytes=${entry.offset}-${entry.offset + entry.size - 1}`,
        },
      });
      // Fail closed if storage ignores Range; never return the archive or original PDF.
      if (image.status !== 206) return reply(503, { error: "manual-range" });
      const bytes = await image.arrayBuffer();
      if (bytes.byteLength !== entry.size) return reply(503, { error: "manual-page" });
      return new Response(bytes, {
        status: 200,
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
          "Cross-Origin-Resource-Policy": "same-origin",
          "X-Robots-Tag": "noindex, nofollow, noarchive",
        },
      });
    }
    if (url.searchParams.get("view") === "instructor-guide") {
      const permission = await rpc("academy_is_admin", {});
      if (!permission.ok) return adminRpcError(permission);
      if ((await permission.json()) !== true) return reply(403, { error: "access" });
      const slug = parsePreviewCourse(url.searchParams.get("curso"));
      if (!slug) return reply(400, { error: "course" });
      return reply(200, instructorGuide(slug));
    }
    const storageKey = () => {
      const key = z
        .string()
        .min(1)
        .safeParse(bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY);
      return key.success ? key.data : null;
    };
    if (url.searchParams.get("view") === "course-assignment") {
      const permission = await rpc("academy_is_admin", {});
      if (!permission.ok) return adminRpcError(permission);
      if ((await permission.json()) !== true) return reply(403, { error: "access" });
      const key = storageKey();
      if (!key) return reply(503, { error: "course-assignment-storage" });
      if (method === "POST") {
        const body = assignmentRequestSchema.safeParse(await request.json().catch(() => null));
        if (!body.success) return reply(400, { error: "input" });
        try {
          await writeCourseAssignment(
            upstream,
            key,
            programId,
            body.data.student,
            body.data.course,
          );
        } catch {
          return reply(503, { error: "course-assignment-storage" });
        }
        return reply(200, { course: body.data.course });
      }
      const student = z.string().uuid().safeParse(url.searchParams.get("student"));
      try {
        const stored = await readCourseAssignments(upstream, key, programId);
        if (!student.success)
          return reply(
            200,
            Object.fromEntries(Object.entries(stored).map(([id, { course }]) => [id, course])),
          );
        return reply(200, { course: stored[student.data]?.course ?? DEFAULT_COURSE });
      } catch {
        return reply(503, { error: "course-assignment-storage" });
      }
    }
    const studentPreview = url.searchParams.get("view") === "student-preview";
    if (studentPreview) {
      const permission = await rpc("academy_is_admin", {});
      if (!permission.ok) return adminRpcError(permission);
      if ((await permission.json()) !== true) return reply(403, { error: "access" });
    }

    const authorized = studentPreview
      ? await deps.readCourse(programId)
      : await loadAuthorizedCourse(session.data, programId, deps);
    // An enrolled student sees the course assigned to them; without an assignment (or if the
    // assignment cannot be read), the enabled program's course, as before.
    let requestedCourse = studentPreview ? parsePreviewCourse(url.searchParams.get("curso")) : null;
    if (!studentPreview) {
      const key = storageKey();
      if (key) {
        try {
          const identity = await upstream("/auth/v1/user", publicKey, {
            headers: { Authorization: `Bearer ${session.data}` },
          });
          const user = identity.ok
            ? z.object({ id: z.string().uuid() }).safeParse(await identity.json())
            : null;
          if (user?.success) {
            const assigned = (await readCourseAssignments(upstream, key, programId))[user.data.id]
              ?.course;
            if (assigned && assigned !== DEFAULT_COURSE) requestedCourse = assigned;
          }
        } catch {
          requestedCourse = null;
        }
      }
    }
    const { course, replaced } = previewCourse(liveCourse(authorized), requestedCourse);
    const rewritten = course.units.some((unit) => "editUnit" in unit);
    let unlockedLessons = Array.from({ length: 12 }, (_, index) => index + 1);
    let access: { startsAt: string; practiceUntil: string | null; endsAt: string | null } | null =
      null;
    if (!studentPreview) {
      const [grants, dates] = await Promise.all([
        rpc("academy_my_lessons", { target_program: programId }),
        rpc("academy_my_access", { target_program: programId }),
      ]);
      if (!grants.ok) return adminRpcError(grants);
      unlockedLessons = z.array(z.number().int().min(1).max(12)).parse(await grants.json());
      // Before migration 0013 the function does not exist: the campus simply shows no dates.
      const parsed = dates.ok
        ? z
            .object({
              starts_at: z.string(),
              practice_until: z.string().nullable(),
              ends_at: z.string().nullable(),
            })
            .nullable()
            .safeParse(await dates.json().catch(() => null))
        : null;
      if (parsed?.success && parsed.data)
        access = {
          startsAt: parsed.data.starts_at,
          practiceUntil: parsed.data.practice_until,
          endsAt: parsed.data.ends_at,
        };
    }
    const units = splitIntroductionSections(course.units).filter(
      (unit) =>
        unit.kind === "introduction" ||
        (unit.kind === "session" &&
          unit.sessionNumber &&
          unlockedLessons.includes(unit.sessionNumber)) ||
        // Tronco común: los anexos (herramientas de práctica, incluida la ruleta de preguntas del
        // Anexo A, que las muestra de una en una) se abren con el primer pago.
        (unit.kind === "annex" && unlockedLessons.length > 0),
    );
    const unitIds = new Set(units.map((unit) => unit.id));
    const [edits, readingResponse] = await Promise.all([
      readEdits(course.sourceSha256),
      readReadingEdits(course.sourceSha256),
    ]);
    // A staged migration must not interrupt existing readers.
    const readingError = readingResponse.ok
      ? null
      : await readingResponse
          .clone()
          .json()
          .catch(() => null);
    if (!readingResponse.ok && !["42P01", "PGRST205"].includes(readingError?.code))
      return adminRpcError(readingResponse);
    const readingEdits = readingResponse.ok
      ? z.array(readingEditSchema).parse(await readingResponse.json())
      : [];
    const deleted = new Set(
      readingEdits
        .filter(({ block_index }) => block_index === deletedSectionIndex)
        .map(({ unit_id }) => unit_id),
    );
    const byBlock = new Map(
      readingEdits.map((edit) => [`${edit.unit_id}:${edit.block_index}`, edit.body]),
    );
    return reply(200, {
      ...course,
      // The enabled program's course, or the course assigned to the student (or previewed).
      courseSlug: replaced && requestedCourse ? requestedCourse : DEFAULT_COURSE,
      units: orderedUnits(
        units.filter(({ id }) => !deleted.has(id)),
        readingEdits.find(
          ({ unit_id, block_index }) =>
            unit_id === sectionOrderUnit && block_index === sectionOrderIndex,
        )?.body,
      ).map(({ blockOffset, sourceUnitId, continuationStart, editUnit: _editUnit, ...unit }) => {
        const overrides: Record<number, string> = {};
        const hidden: number[] = [];
        for (const index of unit.blocks.keys()) {
          const location = readingBlockLocation(
            { id: unit.id, sourceUnitId, blockOffset, continuationStart },
            index,
          );
          const body = byBlock.get(`${location.id}:${location.index}`);
          if (body !== undefined) overrides[index] = body;
          if (byBlock.has(`${location.id}:${hiddenBlockOffset + location.index}`))
            hidden.push(index);
        }
        return {
          ...unit,
          // The rewritten classes carry their exercises in the reading; guided activities only
          // belong to the earlier version of the enabled program's sessions.
          guidedSlides:
            replaced || rewritten ? undefined : guidedSessions(course.units, unit.sessionNumber),
          title: byBlock.get(`${unit.id}:${sectionTitleIndex}`) ?? unit.title,
          readingEdits: Object.keys(overrides).length ? overrides : undefined,
          hiddenReadingBlocks: hidden.length ? hidden : undefined,
        };
      }),
      unlockedLessons,
      access,
      questionEdits: projectedQuestionEdits(edits).filter(
        (edit) => unitIds.has(edit.unit_id) && !deleted.has(edit.unit_id),
      ),
    });
  } catch (error) {
    if (error instanceof AccessDenied) return reply(403, { error: "access" });
    return reply(503, { error: "unavailable" });
  }
}

async function labRpcError(response: Response) {
  const detail: { code?: string; message?: string } | null = await response
    .clone()
    .json()
    .catch(() => null);
  if (detail?.code === "23505") {
    if (detail.message?.includes("academy_lab_category_name"))
      return reply(409, { error: "lab-duplicate-category" });
    if (detail.message?.includes("academy_lab_videos_program_id_youtube_id_key"))
      return reply(409, { error: "lab-duplicate-video" });
  }
  if (detail?.code === "22023") {
    const reasons = {
      "Unknown category": "lab-category-missing",
      "Unknown video": "lab-video-missing",
      "Unavailable video": "lab-video-unavailable",
      "Invalid program": "lab-program",
    };
    const error = reasons[detail.message as keyof typeof reasons];
    if (typeof error === "string") return reply(400, { error });
  }
  if (detail?.code === "42501") return reply(403, { error: "access" });
  if (response.status === 400 || response.status === 409) {
    const fallback = await adminRpcError(response);
    return fallback.status === 400 || response.status === 409
      ? reply(502, { error: "lab-upstream" })
      : fallback;
  }
  return adminRpcError(response);
}

async function adminRpcError(response: Response) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (
    details?.code === "PGRST205" ||
    details?.code === "PGRST202" ||
    details?.code === "42P01" ||
    details?.code === "42883"
  ) {
    return reply(503, { error: "campus-migrations" });
  }
  if (response.status === 401) return reply(401, { error: "session" });
  if (response.status === 403) return reply(403, { error: "access" });
  if (response.status === 400) return reply(400, { error: "decision" });
  return reply(503, { error: "unavailable" });
}
