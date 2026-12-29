// /api/campus/retorica: the Laboratorio de Retórica e Impacto. The base content ships with the site and is
// loaded only when the laboratory is opened; the administrator's items come from the database. Progress and
// activity go through the checked database functions of migration 0011 with the student's own session.
import { z } from "zod";
import {
  contentKinds,
  contentSchemas,
  mergeContent,
  profileIds,
  type ContentKind,
  type ContentOverride,
  type LabContent,
  type ProfileId,
} from "./rhetoric";

type Rpc = (name: string, args: Record<string, unknown>) => Promise<Response>;
type Reply = (status: number, body: unknown) => Response;

const resourceId = z.string().regex(/^[a-z0-9-]{2,60}$/);
const activityKinds = [
  "conoce",
  "identifica",
  "transforma",
  "construye",
  "improvisa",
  "domina",
  "fundamentos",
  "detectives",
  "ruleta",
  "fabrica",
  "batalla",
  "presion",
  "discurso",
  "combinacion",
  "ideas",
  "antes-despues",
  "reto",
  "diagnostico",
  "final",
] as const;
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const object = z
  .record(z.unknown())
  .refine((value) => JSON.stringify(value).length <= 16000, "too large");

export const rhetoricAction = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("record"),
    kind: z.enum(activityKinds),
    resources: z.array(resourceId).max(8),
    payload: object.default({}),
    seconds: z.number().int().min(0).max(7200),
    correct: z.number().int().min(0).max(100).nullable().default(null),
    total: z.number().int().min(1).max(100).nullable().default(null),
    scores: z.array(z.number().int().min(1).max(4)).length(4).nullable().default(null),
    assignment: z.string().uuid().nullable().default(null),
  }),
  z.object({
    action: z.literal("profile"),
    profile: z
      .enum(profileIds as [ProfileId, ...ProfileId[]])
      .nullable()
      .default(null),
    goal: z.string().trim().max(300).nullable().default(null),
    diagnostic: object.nullable().default(null),
    final: object.nullable().default(null),
  }),
  z.object({
    action: z.literal("repertoire-save"),
    resource: resourceId.nullable().default(null),
    text: z.string().trim().min(3).max(600),
    note: z.string().trim().max(300).default(""),
  }),
  z.object({ action: z.literal("repertoire-delete"), id: z.string().uuid() }),
  z.object({
    action: z.literal("review"),
    activity: z.string().uuid(),
    scores: z.array(z.number().int().min(0).max(4)).length(12),
    feedback: z.string().trim().max(3000).default(""),
  }),
  z.object({
    action: z.literal("assign"),
    id: z.string().uuid().nullable().default(null),
    student: z.string().uuid().nullable().default(null),
    kind: z.enum(["ejercicio", "reto-diario", "reto-semanal"]),
    title: z.string().trim().min(3).max(160),
    instructions: z.string().trim().max(2000).default(""),
    resources: z.array(resourceId).max(8).default([]),
    startsOn: day.nullable().default(null),
    dueOn: day.nullable().default(null),
    active: z.boolean().default(true),
  }),
  z.object({
    action: z.literal("content-save"),
    items: z
      .array(
        z.object({
          id: resourceId,
          kind: z.enum(Object.keys(contentKinds) as [ContentKind, ...ContentKind[]]),
          active: z.boolean(),
          data: z.record(z.unknown()),
        }),
      )
      .min(1)
      .max(300),
  }),
]);
export type RhetoricAction = z.input<typeof rhetoricAction>;

let baseContent: Promise<LabContent> | undefined;
/** Loaded on first use so the rest of the campus does not pay for the laboratory's content. */
export function loadBaseContent(): Promise<LabContent> {
  baseContent ??= import("../../academy-local/retorica/laboratorio.json").then(
    (module) => (module.default ?? module) as unknown as LabContent,
  );
  return baseContent;
}

/** Checks each panel item against its schema; a hidden base item needs no data. */
export function checkContentItems(
  items: { id: string; kind: ContentKind; active: boolean; data: Record<string, unknown> }[],
  base: LabContent,
): { ok: true; items: ContentOverride[] } | { ok: false; error: string } {
  const out: ContentOverride[] = [];
  for (const item of items) {
    const key = contentKinds[item.kind];
    const existing = (base[key] as { id: string }[]).find((entry) => entry.id === item.id);
    if (!item.active && existing && !Object.keys(item.data).length) {
      out.push({ ...item, data: {} });
      continue;
    }
    const parsed = contentSchemas[item.kind].safeParse({ ...existing, ...item.data, id: item.id });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      return {
        ok: false,
        error: `${item.kind} ${item.id}: ${issue.path.join(".") || "datos"} — ${issue.message}`,
      };
    }
    out.push({
      id: item.id,
      kind: item.kind,
      active: item.active,
      data: parsed.data as Record<string, unknown>,
    });
  }
  return { ok: true, items: out };
}

async function rpcError(response: Response, reply: Reply) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (details?.code === "42501" || response.status === 403) return reply(403, { error: "access" });
  if (details?.code === "54000") return reply(429, { error: "limit" });
  if (["22023", "23514", "22P02", "23502"].includes(details?.code ?? ""))
    return reply(400, { error: "input" });
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details?.code ?? ""))
    return reply(503, { error: "campus-migrations" });
  if (response.status === 401) return reply(401, { error: "session" });
  return reply(503, { error: "unavailable" });
}

async function overrides(rpc: Rpc, programId: string) {
  const response = await rpc("academy_rhetoric_content_list", { target_program: programId });
  if (!response.ok) return { ok: false as const, response };
  const rows = (await response.json().catch(() => [])) as ContentOverride[];
  return { ok: true as const, rows: Array.isArray(rows) ? rows : [] };
}

/**
 * Who may train in the laboratory: like the annexes, it opens with the first payment. A student needs at
 * least one enabled class (class 1 is enabled when the first payment is registered), or an active
 * enrollment in the Club de Oratoria. The administrator always enters, and instructors may load the
 * content for the panel (`staff`). Returns null when allowed, or the refusal to send.
 */
export async function trainingAccess(
  rpc: Rpc,
  reply: Reply,
  programId: string,
  clubProgramId: string | null,
  { staff = false }: { staff?: boolean } = {},
): Promise<Response | null> {
  const lessons = await rpc("academy_my_lessons", { target_program: programId });
  if (lessons.ok) {
    const granted = (await lessons.json().catch(() => [])) as unknown;
    if (Array.isArray(granted) && granted.length > 0) return null;
  } else if (lessons.status === 401) return reply(401, { error: "session" });
  if (clubProgramId) {
    const club = await rpc("academy_can_access_program", { target_program: clubProgramId });
    if (club.ok && (await club.json().catch(() => false)) === true) return null;
  }
  const admin = await rpc("academy_is_admin", {});
  if (admin.ok && (await admin.json().catch(() => false)) === true) return null;
  if (staff) {
    // The instructor-only list doubles as the instructor check, with the same rules as the panel.
    const instructor = await rpc("academy_admin_rhetoric_assignments", {
      target_program: programId,
    });
    if (instructor.ok) return null;
  }
  return reply(403, { error: "locked" });
}

const trainingActions = new Set(["record", "profile", "repertoire-save", "repertoire-delete"]);

export async function handleRhetoric(
  request: Request,
  url: URL,
  {
    rpc,
    reply,
    programId,
    clubProgramId = null,
  }: { rpc: Rpc; reply: Reply; programId: string; clubProgramId?: string | null },
): Promise<Response> {
  const target_program = programId;
  if (request.method === "GET") {
    const part = url.searchParams.get("part") ?? "state";
    if (part === "content" || (part === "state" && !url.searchParams.get("view"))) {
      const refused = await trainingAccess(rpc, reply, programId, clubProgramId, {
        staff: part === "content",
      });
      if (refused) return refused;
    }
    if (part === "content") {
      const own = await overrides(rpc, programId);
      if (!own.ok) return rpcError(own.response, reply);
      const base = await loadBaseContent();
      const stamp = own.rows.reduce(
        (latest, row) => (row.updated_at && row.updated_at > latest ? row.updated_at : latest),
        "",
      );
      const tag = `"${base.version}-${own.rows.length}-${stamp.replace(/\D/g, "")}"`;
      const headers = {
        ETag: tag,
        "Cache-Control": "private, no-cache",
        "X-Content-Type-Options": "nosniff",
      };
      if (request.headers.get("If-None-Match") === tag)
        return new Response(null, { status: 304, headers });
      return Response.json(mergeContent(base, own.rows), { headers });
    }
    if (part === "state") {
      const state = await rpc("academy_rhetoric_state", { target_program });
      return state.ok ? reply(200, await state.json()) : rpcError(state, reply);
    }
    const view = url.searchParams.get("view");
    if (view === "overview") {
      const result = await rpc("academy_admin_rhetoric_overview", { target_program });
      return result.ok ? reply(200, await result.json()) : rpcError(result, reply);
    }
    if (view === "student") {
      const student = z.string().uuid().safeParse(url.searchParams.get("id"));
      if (!student.success) return reply(400, { error: "student" });
      const result = await rpc("academy_admin_rhetoric_student", {
        target_program,
        target_user: student.data,
      });
      return result.ok ? reply(200, await result.json()) : rpcError(result, reply);
    }
    if (view === "assignments") {
      const result = await rpc("academy_admin_rhetoric_assignments", { target_program });
      return result.ok ? reply(200, await result.json()) : rpcError(result, reply);
    }
    if (view === "stats") {
      const result = await rpc("academy_admin_rhetoric_stats", { target_program });
      return result.ok ? reply(200, await result.json()) : rpcError(result, reply);
    }
    if (view === "content") {
      const own = await overrides(rpc, programId);
      return own.ok ? reply(200, own.rows) : rpcError(own.response, reply);
    }
    return reply(400, { error: "view" });
  }

  const action = rhetoricAction.safeParse(await request.json().catch(() => null));
  if (!action.success) return reply(400, { error: "input" });
  const payload = action.data;
  if (trainingActions.has(payload.action)) {
    const refused = await trainingAccess(rpc, reply, programId, clubProgramId);
    if (refused) return refused;
  }
  if (
    payload.action === "record" &&
    ((payload.correct === null) !== (payload.total === null) ||
      (payload.total !== null && (payload.correct ?? 0) > payload.total))
  )
    return reply(400, { error: "input" });
  let result: Response | undefined;
  switch (payload.action) {
    case "record":
      result = await rpc("academy_rhetoric_record", {
        target_program,
        activity_kind: payload.kind,
        resources: payload.resources,
        data: payload.payload,
        spent: payload.seconds,
        right_answers: payload.correct,
        answered: payload.total,
        scores: payload.scores,
        assignment: payload.assignment,
      });
      return result.ok ? reply(200, { id: await result.json() }) : rpcError(result, reply);
    case "profile":
      result = await rpc("academy_rhetoric_set_profile", {
        target_program,
        chosen: payload.profile,
        goal_text: payload.goal,
        diagnostic_data: payload.diagnostic,
        final_data: payload.final,
      });
      break;
    case "repertoire-save":
      result = await rpc("academy_rhetoric_repertoire_save", {
        target_program,
        chosen_resource: payload.resource,
        phrase: payload.text,
        remark: payload.note,
      });
      return result.ok ? reply(200, { id: await result.json() }) : rpcError(result, reply);
    case "repertoire-delete":
      result = await rpc("academy_rhetoric_repertoire_delete", {
        target_program,
        target_id: payload.id,
      });
      break;
    case "review":
      result = await rpc("academy_admin_rhetoric_review", {
        target_program,
        target_activity: payload.activity,
        ratings: payload.scores,
        notes: payload.feedback,
      });
      break;
    case "assign":
      result = await rpc("academy_admin_rhetoric_assign", {
        target_program,
        target_id: payload.id,
        target_user: payload.student,
        assignment_kind: payload.kind,
        heading: payload.title,
        body: payload.instructions,
        resources: payload.resources,
        starts: payload.startsOn,
        due: payload.dueOn,
        enabled: payload.active,
      });
      return result.ok ? reply(200, { id: await result.json() }) : rpcError(result, reply);
    case "content-save": {
      const checked = checkContentItems(payload.items, await loadBaseContent());
      if (!checked.ok) return reply(400, { error: "content", detail: checked.error });
      result = await rpc("academy_admin_rhetoric_content_save", {
        target_program,
        items: checked.items.map(({ id, kind, data, active }) => ({ id, kind, data, active })),
      });
      return result.ok ? reply(200, { saved: await result.json() }) : rpcError(result, reply);
    }
  }
  if (!result) return reply(400, { error: "input" });
  return result.ok ? reply(200, { ok: true }) : rpcError(result, reply);
}
