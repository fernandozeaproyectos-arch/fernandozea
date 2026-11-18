import { z } from "zod";
import {
  AccessDenied,
  loadAuthorizedCourse,
  loadAuthorizedManual,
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

const privateCourseConfigSchema = z.object({
  ACADEMY_SUPABASE_SERVICE_KEY: z.string().min(1),
  ACADEMY_PROGRAM_ID: z.string().uuid(),
});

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
  const method =
    endpoint === "/api/campus/course" || endpoint === "/api/campus/manual" ? "GET" : "POST";
  if (request.method !== method) return reply(405, { error: "method" });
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
  if (method === "GET" && !session.success) return reply(401, { error: "session" });

  const bindings = { ...process.env, ...(env as Record<string, unknown>) };
  const config = configSchema.safeParse({
    ACADEMY_SUPABASE_URL: bindings.SUPABASE_URL ?? bindings.ACADEMY_SUPABASE_URL,
    ACADEMY_SUPABASE_PUBLIC_KEY:
      bindings.SUPABASE_PUBLISHABLE_KEY ??
      bindings.SUPABASE_ANON_KEY ??
      bindings.ACADEMY_SUPABASE_PUBLIC_KEY,
  });
  if (!config.success) return reply(503, { error: "unavailable" });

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

    const privateConfig = privateCourseConfigSchema.safeParse({
      ACADEMY_SUPABASE_SERVICE_KEY:
        bindings.SUPABASE_SERVICE_ROLE_KEY ?? bindings.ACADEMY_SUPABASE_SERVICE_KEY,
      ACADEMY_PROGRAM_ID: bindings.ACADEMY_PROGRAM_ID,
    });
    if (!privateConfig.success) return reply(503, { error: "unavailable" });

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
        const key = privateConfig.data.ACADEMY_SUPABASE_SERVICE_KEY;
        const response = await upstream(
          `/storage/v1/object/authenticated/academy-private/${programId}.json`,
          key,
          { headers: key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` } },
        );
        if (!response.ok) throw new Error("Course unavailable");
        return courseSchema.parse(await response.json());
      },
      async readManual(programId) {
        const key = privateConfig.data.ACADEMY_SUPABASE_SERVICE_KEY;
        const response = await upstream(
          `/storage/v1/object/authenticated/academy-private/${programId}.pdf`,
          key,
          { headers: key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` } },
        );
        if (!response.ok) throw new Error("Manual unavailable");
        return response.arrayBuffer();
      },
    };

    if (!session.success) return reply(401, { error: "session" });
    if (endpoint === "/api/campus/manual") {
      const manual = await loadAuthorizedManual(
        session.data,
        privateConfig.data.ACADEMY_PROGRAM_ID,
        deps,
      );
      return new Response(manual, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Cache-Control": "private, no-store",
          "X-Content-Type-Options": "nosniff",
          "Content-Disposition": 'inline; filename="manual.pdf"',
        },
      });
    }
    const course = await loadAuthorizedCourse(session.data, privateConfig.data.ACADEMY_PROGRAM_ID, deps);
    return reply(200, course);
  } catch (error) {
    if (error instanceof AccessDenied) return reply(403, { error: "access" });
    return reply(503, { error: "unavailable" });
  }
}
