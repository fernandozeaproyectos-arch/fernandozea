import { z } from "zod";

type Rpc = (name: string, args: Record<string, unknown>) => Promise<Response>;
type Reply = (status: number, body: unknown) => Response;

export const certificateAction = z.discriminatedUnion("action", [
  z.object({
    action: z.literal("modality"),
    student: z.string().uuid(),
    modality: z.enum(["autodidacta", "mentoria"]),
  }),
  z.object({
    action: z.literal("issue"),
    student: z.string().uuid(),
    course: z.string().trim().min(1).max(200),
    kind: z.enum(["diploma", "constancia"]),
    hours: z.number().int().min(1).max(500),
    startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    endsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
    competencies: z.array(z.string().trim().min(1).max(80)).min(1).max(8),
  }),
  z.object({
    action: z.literal("dates"),
    student: z.string().uuid(),
    // Dates in Mexico City (YYYY-MM-DD); both empty means no limit.
    practiceUntil: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable(),
    endsAt: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/)
      .nullable(),
  }),
  z.object({
    action: z.literal("revoke"),
    folio: z.string().regex(/^FZ-\d{4}-[2-9A-HJ-NP-Z]{6}$/),
  }),
]);

export async function handleCertificates(
  request: Request,
  url: URL,
  { rpc, reply, programId }: { rpc: Rpc; reply: Reply; programId: string },
): Promise<Response> {
  const target_program = programId;
  if (request.method === "GET") {
    const student = url.searchParams.get("student");
    if (student === null) {
      const own = await rpc("academy_my_certificates", { target_program });
      return own.ok ? reply(200, await own.json()) : rpcError(own, reply);
    }
    const id = z.string().uuid().safeParse(student);
    if (!id.success) return reply(400, { error: "student" });
    const extras = await rpc("academy_admin_student_extras", {
      target_program,
      target_user: id.data,
    });
    return extras.ok ? reply(200, await extras.json()) : rpcError(extras, reply);
  }
  const action = certificateAction.safeParse(await request.json().catch(() => null));
  if (!action.success) return reply(400, { error: "input" });
  const payload = action.data;
  if (payload.action === "modality") {
    const result = await rpc("academy_admin_set_modality", {
      target_program,
      target_user: payload.student,
      new_modality: payload.modality,
    });
    return result.ok ? reply(200, { ok: true }) : rpcError(result, reply);
  }
  if (payload.action === "dates") {
    // The access lasts until the end of the chosen day in Mexico City.
    const endOfDay = (day: string | null) => (day ? `${day}T23:59:59-06:00` : null);
    const result = await rpc("academy_admin_set_dates", {
      target_program,
      target_user: payload.student,
      new_practice_until: endOfDay(payload.practiceUntil),
      new_ends_at: endOfDay(payload.endsAt),
    });
    return result.ok ? reply(200, { ok: true }) : rpcError(result, reply);
  }
  if (payload.action === "issue") {
    const result = await rpc("academy_admin_issue_certificate", {
      target_program,
      target_user: payload.student,
      course: payload.course,
      kind: payload.kind,
      total_hours: payload.hours,
      start_date: payload.startsOn,
      end_date: payload.endsOn,
      skills: payload.competencies,
    });
    return result.ok ? reply(200, { folio: await result.json() }) : rpcError(result, reply);
  }
  const result = await rpc("academy_admin_revoke_certificate", { target_folio: payload.folio });
  return result.ok ? reply(200, { ok: true }) : rpcError(result, reply);
}

async function rpcError(response: Response, reply: Reply) {
  const details: { code?: string } | null = await response.json().catch(() => null);
  if (details?.code === "23505") return reply(409, { error: "certificate-exists" });
  if (details?.code === "42501" || response.status === 403) return reply(403, { error: "access" });
  if (details?.code === "22023") return reply(400, { error: "decision" });
  if (["PGRST202", "PGRST205", "42P01", "42883"].includes(details?.code ?? ""))
    return reply(503, { error: "campus-migrations" });
  if (response.status === 401) return reply(401, { error: "session" });
  return reply(503, { error: "unavailable" });
}
