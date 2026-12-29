import manual from "../course/manual.json";
import { afterEach, expect, mock, test } from "bun:test";
import { courseSlides } from "../../src/components/campus/course-fields";
import {
  deletedSectionIndex,
  hiddenBlockOffset,
  sectionTitleIndex,
  sectionOrderIndex,
  sectionOrderUnit,
} from "../../src/lib/campus-admin-contracts";
import { handleCampus } from "../../src/lib/campus.server";

const origin = "https://academy.example.test";
const token = "header.payload.signature";
const program = "29f40534-ccf5-4ef8-802b-fa28551e365d";
const config = {
  SUPABASE_URL: "https://storage.example.test",
  SUPABASE_PUBLISHABLE_KEY: "public-test",
  SUPABASE_SERVICE_ROLE_KEY: "private-test",
  ACADEMY_PROGRAM_ID: program,
};
const course = {
  title: "Prueba",
  sourceSha256: "test",
  sourcePageCount: 1,
  units: [{ id: "intro", kind: "introduction", title: "Entrada", sourcePages: [1], blocks: [] }],
};
const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
});

function sessionRequest() {
  return new Request(`${origin}/api/campus/course`, {
    headers: { cookie: `academy_session=${token}` },
  });
}

test("anonymous requests stop before reaching the upstream services", async () => {
  const fetchMock = mock(() => Promise.reject(new Error("unexpected fetch")));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  const response = await handleCampus(new Request(`${origin}/api/campus/course`), config);
  expect(response.status).toBe(401);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(fetchMock).not.toHaveBeenCalled();
});

test("login sets an HttpOnly session and keeps tokens out of the response body", async () => {
  globalThis.fetch = mock(async () =>
    Response.json({
      access_token: token,
      refresh_token: "private-refresh",
      expires_in: 600,
    }),
  ) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/login`, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "student@example.test", password: "test-password" }),
    }),
    config,
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ok: true });
  expect(response.headers.get("Set-Cookie")).toBe(
    `academy_session=${token}; Path=/api/campus/; HttpOnly; SameSite=Strict; Max-Age=600; Secure`,
  );
});

test("login checks credentials without requiring course configuration or a privileged key", async () => {
  const fetchMock = mock(async () =>
    Response.json({ error: "invalid_credentials" }, { status: 400 }),
  );
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/login`, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "student@example.test", password: "wrong-password" }),
    }),
    {
      SUPABASE_URL: config.SUPABASE_URL,
      SUPABASE_PUBLISHABLE_KEY: config.SUPABASE_PUBLISHABLE_KEY,
    },
  );
  expect(response.status).toBe(401);
  expect(fetchMock).toHaveBeenCalledTimes(1);
});

test("course is read only after verifying identity and the configured program", async () => {
  let enrolled = false;
  let reads = 0;
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    const headers = new Headers(init.headers);
    if (path === "/auth/v1/user") {
      expect(headers.get("Authorization")).toBe(`Bearer ${token}`);
      return Response.json({ id: "student" });
    }
    if (path === "/rest/v1/rpc/academy_can_access_program") {
      expect(headers.get("apikey")).toBe(config.SUPABASE_PUBLISHABLE_KEY);
      expect(headers.get("Authorization")).toBe(`Bearer ${token}`);
      expect(JSON.parse(String(init.body))).toEqual({ target_program: program });
      return Response.json(enrolled);
    }
    if (path === "/rest/v1/rpc/academy_my_lessons") return Response.json([]);
    if (path === "/rest/v1/rpc/academy_my_access")
      return Response.json({
        starts_at: "2027-01-04T10:00:00+00:00",
        practice_until: "2027-04-04T10:00:00+00:00",
        ends_at: "2027-07-04T10:00:00+00:00",
      });
    if (path === "/rest/v1/academy_reading_edits")
      return Response.json({ code: "PGRST205" }, { status: 404 });
    if (path === "/rest/v1/rpc/academy_read_question_edits") {
      expect(headers.get("Authorization")).toBe(`Bearer ${token}`);
      expect(JSON.parse(String(init.body))).toEqual({
        target_program: program,
        target_source: course.sourceSha256,
      });
      return Response.json([]);
    }
    expect(path).toBe(`/storage/v1/object/authenticated/academy-private/${program}.json`);
    expect(headers.get("apikey")).toBe(config.SUPABASE_SERVICE_ROLE_KEY);
    reads++;
    return Response.json(course);
  }) as unknown as typeof fetch;

  expect((await handleCampus(sessionRequest(), config)).status).toBe(403);
  expect(reads).toBe(0);
  enrolled = true;
  const authorized = await handleCampus(sessionRequest(), config);
  expect(authorized.status).toBe(200);
  expect(await authorized.json()).toEqual({
    ...course,
    courseSlug: "certamen-de-belleza",
    unlockedLessons: [],
    access: {
      startsAt: "2027-01-04T10:00:00+00:00",
      practiceUntil: "2027-04-04T10:00:00+00:00",
      endsAt: "2027-07-04T10:00:00+00:00",
    },
    questionEdits: [],
  });
  expect(reads).toBe(1);
  enrolled = false;
  expect((await handleCampus(sessionRequest(), config)).status).toBe(403);
  expect(reads).toBe(1);
});

test("logout requires the same origin and expires the session cookie", async () => {
  function logout(requestOrigin: string) {
    return handleCampus(
      new Request(`${origin}/api/campus/logout`, {
        method: "POST",
        headers: { origin: requestOrigin },
      }),
      {},
    );
  }
  expect((await logout("https://elsewhere.example.test")).status).toBe(403);
  const response = await logout(origin);
  expect(response.status).toBe(200);
  expect(response.headers.get("Set-Cookie")).toContain("Max-Age=0");
});

test("account bearer sessions authorize course reads without iframe cookies", async () => {
  let reads = 0;
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    if (path === "/auth/v1/user") {
      expect(new Headers(init.headers).get("Authorization")).toBe(`Bearer ${token}`);
      return Response.json({ id: "student" });
    }
    if (path === "/rest/v1/rpc/academy_can_access_program") return Response.json(true);
    if (path === "/rest/v1/rpc/academy_my_lessons") return Response.json([]);
    // Before migration 0013 the dates function is missing: the course still loads, without dates.
    if (path === "/rest/v1/rpc/academy_my_access")
      return Response.json({ code: "PGRST202" }, { status: 404 });
    if (path === "/rest/v1/academy_reading_edits")
      return Response.json({ code: "PGRST205" }, { status: 404 });
    if (path === "/rest/v1/rpc/academy_read_question_edits") return Response.json([]);
    reads++;
    return Response.json(course);
  }) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({
    ...course,
    courseSlug: "certamen-de-belleza",
    unlockedLessons: [],
    access: null,
    questionEdits: [],
  });
  expect(reads).toBe(1);
});

test("invalid bearer sessions cannot use a cookie to bypass identity verification", async () => {
  const fetchMock = mock(() => Promise.reject(new Error("unexpected fetch")));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course`, {
      headers: { Authorization: "Bearer invalid", cookie: `academy_session=${token}` },
    }),
    config,
  );
  expect(response.status).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("student tokens cannot reach the private question catalog", async () => {
  const upstream = mock(async (input: string) => {
    expect(new URL(input).pathname).toBe("/rest/v1/rpc/academy_is_admin");
    return Response.json(false);
  });
  globalThis.fetch = upstream as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/admin?view=questions`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(403);
  expect(upstream).toHaveBeenCalledTimes(1);
});

test("admin access decisions use the caller token and configured program, without the storage key", async () => {
  const userId = "903d14a8-2fff-44a4-aac4-50ddca5da86d";
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    expect(new URL(input).pathname).toBe("/rest/v1/rpc/academy_admin_set_access");
    expect(new Headers(init.headers).get("apikey")).toBe(config.SUPABASE_PUBLISHABLE_KEY);
    expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${token}`);
    expect(JSON.parse(String(init.body))).toEqual({
      target_program: program,
      target_user: userId,
      decision: "active",
    });
    return new Response(null, { status: 204 });
  }) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/admin`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        Origin: origin,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ action: "access", userId, decision: "active" }),
    }),
    config,
  );
  expect(response.status).toBe(200);
});

test("enrollment does not grant access to the instructor PDF", async () => {
  const upstream = mock(async (input: string) => {
    if (new URL(input).pathname === "/auth/v1/user")
      return Response.json({ id: "b72db7d5-cba0-4043-b6ba-5f90899817c4" });
    expect(new URL(input).pathname).toBe("/rest/v1/academy_user_roles");
    return Response.json([{ role: "student" }]);
  });
  globalThis.fetch = upstream as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/manual`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(403);
  expect(upstream).toHaveBeenCalledTimes(2);
});

test("course response does not include material or question edits for other classes", async () => {
  const sample = {
    ...course,
    units: [
      ...course.units,
      {
        id: "clase-01",
        kind: "session",
        title: "Allowed",
        sourcePages: [2],
        blocks: [],
        sessionNumber: 1,
      },
      {
        id: "clase-02",
        kind: "session",
        title: "Locked",
        sourcePages: [3],
        blocks: [],
        sessionNumber: 2,
      },
      { id: "anexo-a", kind: "annex", title: "Question roulette", sourcePages: [4], blocks: [] },
    ],
  };
  const edits = [
    {
      unit_id: "clase-01",
      field_key: "q1",
      label: "Visible",
      response_type: "text",
      hidden: false,
    },
    { unit_id: "clase-02", field_key: "q2", label: "Locked", response_type: "text", hidden: false },
  ];
  globalThis.fetch = mock(async (input: string) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/user")) return Response.json({ id: "student" });
    if (path.endsWith("/academy_can_access_program")) return Response.json(true);
    if (path.endsWith("/academy_my_lessons")) return Response.json([1]);
    if (path.endsWith("/academy_read_question_edits")) return Response.json(edits);
    if (path.endsWith("/academy_reading_edits")) return Response.json([]);
    return Response.json(sample);
  }) as unknown as typeof fetch;
  const response = await handleCampus(sessionRequest(), config);
  expect(response.status).toBe(200);
  const body = await response.json();
  // Annexes open with the first class; the question roulette (Anexo A) is one of them.
  expect(body.units.map(({ id }: { id: string }) => id)).toEqual(["intro", "clase-01", "anexo-a"]);
  expect(body.questionEdits).toEqual(edits.slice(0, 1));
});

test("the admin panel distinguishes an unset program from missing database migrations", async () => {
  const request = new Request(`${origin}/api/campus/admin`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const noProgram = await handleCampus(request, { ...config, ACADEMY_PROGRAM_ID: "" });
  expect(noProgram.status).toBe(503);
  expect(await noProgram.json()).toEqual({ error: "campus-program-config" });

  globalThis.fetch = mock(async (input: string) => {
    expect(new URL(input).pathname).toBe("/rest/v1/rpc/academy_admin_applicants");
    return Response.json({ code: "PGRST202", message: "upstream details" }, { status: 404 });
  }) as unknown as typeof fetch;
  const noMigration = await handleCampus(request, {
    ...config,
    SUPABASE_URL: config.SUPABASE_URL + "/",
  });
  expect(noMigration.status).toBe(503);
  expect(await noMigration.json()).toEqual({ error: "campus-migrations" });
});

test("student preview denies a non-admin before reading private course material", async () => {
  const upstream = mock(async (input: string) => {
    expect(new URL(input).pathname).toBe("/rest/v1/rpc/academy_is_admin");
    return Response.json(false);
  });
  globalThis.fetch = upstream as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course?view=student-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(403);
  expect(upstream).toHaveBeenCalledTimes(1);
});

test("admin student preview loads all classes without requiring an enrollment or issuing writes", async () => {
  const paths: string[] = [];
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    paths.push(path);
    if (path.endsWith("/academy_is_admin")) {
      expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${token}`);
      return Response.json(true);
    }
    if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
    if (path.endsWith("/academy_reading_edits")) return Response.json([]);
    return Response.json({
      ...course,
      units: [
        ...course.units,
        {
          id: "clase-12",
          kind: "session",
          sessionNumber: 12,
          title: "Clase 12",
          sourcePages: [],
          blocks: [],
        },
      ],
    });
  }) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course?view=student-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(200);
  const preview = await response.json();
  expect(preview.unlockedLessons).toHaveLength(12);
  expect(preview.units.map(({ id }: { id: string }) => id)).toContain("clase-12");
  expect(
    preview.units
      .find(({ id }: { id: string }) => id === "clase-12")
      .guidedSlides.some(({ id }: { id: string }) => id === "discurso-final"),
  ).toBe(true);
  expect(
    preview.units.find(({ id }: { id: string }) => id === "clase-01")?.guidedSlides,
  ).toBeUndefined();
  expect(paths).toEqual([
    "/rest/v1/rpc/academy_is_admin",
    `/storage/v1/object/authenticated/academy-private/${program}.json`,
    "/rest/v1/rpc/academy_read_question_edits",
    "/rest/v1/academy_reading_edits",
  ]);
});

test("admin answer review calls the applicant-scoped RPC with the current token", async () => {
  const student = "903d14a8-2fff-44a4-aac4-50ddca5da86d";
  const request = new Request(`${origin}/api/campus/admin?view=answers&student=${student}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const rows = [{ unit_id: "perfil-participante", field_key: "edad", value: "22" }];
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    expect(new URL(input).pathname).toBe("/rest/v1/rpc/academy_admin_answers");
    expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${token}`);
    expect(JSON.parse(String(init.body))).toEqual({
      target_program: program,
      target_user: student,
    });
    return Response.json(rows);
  }) as unknown as typeof fetch;
  const response = await handleCampus(request, config);
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(await response.json()).toEqual(rows);
});

test("reading edits are authorized and returned only for unlocked course units", async () => {
  let admin = false;
  const reading = { unit_id: "intro", block_index: 0, body: "Texto actualizado" };
  const renamed = { ...reading, block_index: sectionTitleIndex, body: "Nueva introducción" };
  let hidden = false;
  let deleted = false;
  let order: string | undefined;
  let savedTitle: string | undefined;
  const units = [
    {
      ...course.units[0],
      blocks: [
        { kind: "paragraph", text: "Original" },
        { kind: "prompt", text: "¿Pregunta?" },
      ],
    },
    {
      id: "clase-12",
      kind: "session",
      sessionNumber: 12,
      title: "Clase 12",
      sourcePages: [],
      blocks: [],
    },
  ];
  let writes = 0;
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const url = new URL(input);
    if (url.pathname.endsWith("/academy_is_admin")) return Response.json(admin);
    if (url.pathname.endsWith("/auth/v1/user")) return Response.json({ id: "student" });
    if (url.pathname.endsWith("/academy_can_access_program")) return Response.json(true);
    if (
      url.pathname.endsWith("/academy_my_lessons") ||
      url.pathname.endsWith("/academy_read_question_edits")
    )
      return Response.json([]);
    if (url.pathname.endsWith("/academy_reading_edits")) {
      expect(new Headers(init.headers).get("apikey")).toBe(config.SUPABASE_SERVICE_ROLE_KEY);
      expect(url.searchParams.get("program_id")).toBe(`eq.${program}`);
      return Response.json([
        reading,
        ...(order
          ? [{ unit_id: sectionOrderUnit, block_index: sectionOrderIndex, body: order }]
          : []),
        ...(deleted ? [{ ...reading, block_index: deletedSectionIndex, body: "deleted" }] : []),
        ...(hidden ? [{ ...reading, block_index: hiddenBlockOffset, body: "hidden" }] : []),
        ...(savedTitle ? [{ ...renamed, body: savedTitle }] : []),
        { ...renamed, unit_id: "clase-12" },
        { ...reading, unit_id: "clase-12", body: "Texto restringido" },
      ]);
    }
    if (url.pathname.endsWith("/academy_admin_write_reading")) {
      writes++;
      const request = JSON.parse(String(init.body));
      if (request.target_block === sectionOrderIndex) {
        expect(request.target_unit).toBe(sectionOrderUnit);
        order = request.new_body;
      } else if (request.target_block === sectionTitleIndex) {
        savedTitle = request.reset_block ? undefined : request.new_body;
      } else if (request.target_block === deletedSectionIndex) {
        expect(request.reset_block).toBe(false);
        deleted = true;
      } else if (request.target_block === hiddenBlockOffset) {
        hidden = !request.reset_block;
      } else {
        expect(request).toMatchObject({ target_block: 0, new_body: reading.body });
      }
      return Response.json(null);
    }
    return Response.json({ ...course, units });
  }) as unknown as typeof fetch;
  const adminRequest = (
    edit = reading,
    source = course.sourceSha256,
    reset = false,
    hide?: boolean,
  ) =>
    new Request(`${origin}/api/campus/admin?view=reading`, {
      method: "POST",
      headers: { origin, "content-type": "application/json", Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action: "reading", source, edit, reset, hidden: hide }),
    });

  expect((await handleCampus(adminRequest(), config)).status).toBe(403);
  admin = true;
  expect((await handleCampus(adminRequest(reading, "old"), config)).status).toBe(409);
  expect((await handleCampus(adminRequest({ ...reading, block_index: 1 }), config)).status).toBe(
    400,
  );
  expect((await handleCampus(adminRequest(), config)).status).toBe(200);
  expect(writes).toBe(1);

  expect((await handleCampus(adminRequest({ ...renamed, body: "A\nB" }), config)).status).toBe(400);
  expect((await handleCampus(adminRequest(renamed), config)).status).toBe(200);
  const catalog = await handleCampus(
    new Request(`${origin}/api/campus/admin?view=reading`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(catalog.status).toBe(200);
  expect((await catalog.json()).units[0]).toMatchObject({
    title: renamed.body,
    blocks: [
      { index: sectionTitleIndex, original: units[0].title, edited: renamed.body },
      { index: 0 },
    ],
  });
  const response = await handleCampus(sessionRequest(), config);
  expect(response.status).toBe(200);
  expect((await response.json()).units).toEqual([
    { ...units[0], title: renamed.body, readingEdits: { 0: reading.body } },
  ]);

  expect(
    (await handleCampus(adminRequest(renamed, course.sourceSha256, true), config)).status,
  ).toBe(200);
  expect(
    (await handleCampus(adminRequest(renamed, course.sourceSha256, false, true), config)).status,
  ).toBe(400);
  expect(
    (await handleCampus(adminRequest(reading, course.sourceSha256, false, true), config)).status,
  ).toBe(200);
  const afterDelete = await handleCampus(sessionRequest(), config);
  const [hiddenUnit] = (await afterDelete.json()).units;
  expect(hiddenUnit.hiddenReadingBlocks).toEqual([0]);
  expect(courseSlides(hiddenUnit)).toEqual(courseSlides(hiddenUnit).filter((slide) => slide.field));
  expect(courseSlides(hiddenUnit)[0].field?.key).toBe("intro:1");
  expect(
    (await handleCampus(adminRequest(reading, course.sourceSha256, false, false), config)).status,
  ).toBe(200);
  const restored = await handleCampus(sessionRequest(), config);
  const [restoredUnit] = (await restored.json()).units;
  expect(restoredUnit.title).toBe(units[0].title);
  expect(restoredUnit.readingEdits).toEqual({ 0: reading.body });
  expect(courseSlides(restoredUnit)[0].blocks).toEqual([0]);
  const getCatalog = (view: string) =>
    handleCampus(
      new Request(`${origin}/api/campus/admin?view=${view}`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      config,
    );
  expect((await handleCampus(adminRequest(renamed), config)).status).toBe(200);
  expect((await (await getCatalog("questions")).json()).units[0].title).toBe(renamed.body);

  const saveOrder = (unitIds: string[], view = "questions") =>
    handleCampus(
      new Request(`${origin}/api/campus/admin?view=${view}`, {
        method: "POST",
        headers: { origin, "content-type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "section-order", source: course.sourceSha256, unitIds }),
      }),
      config,
    );
  expect((await saveOrder(["intro", "intro"])).status).toBe(409);
  const reversed = ["clase-12", "intro"];
  expect((await saveOrder(reversed, "reading")).status).toBe(200);
  // The order applies inside each part of the index; the introduction never goes after a class.
  for (const view of ["questions", "reading"]) {
    expect(
      (await (await getCatalog(view)).json()).units.map(({ id }: { id: string }) => id),
    ).toEqual(["intro", "clase-12"]);
  }
  const preview = await handleCampus(
    new Request(`${origin}/api/campus/course?view=student-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect((await preview.json()).units.map(({ id }: { id: string }) => id)).toEqual([
    "intro",
    "clase-12",
  ]);

  const deletion = { ...reading, block_index: deletedSectionIndex };
  expect(
    (await handleCampus(adminRequest(deletion, course.sourceSha256, true), config)).status,
  ).toBe(400);
  expect((await handleCampus(adminRequest(deletion), config)).status).toBe(200);
  for (const view of ["questions", "reading"]) {
    const result = await getCatalog(view);
    expect(result.status).toBe(200);
    expect((await result.json()).units.map(({ id }: { id: string }) => id)).not.toContain("intro");
  }
  expect((await (await handleCampus(sessionRequest(), config)).json()).units).toEqual([]);
  expect((await handleCampus(adminRequest(renamed), config)).status).toBe(400);
});

test("introductory sections are separate in both catalogs and keep existing reading edits", async () => {
  const training = {
    ...course.units[0],
    id: "intro-5",
    title: "Este manual es tu espacio de entrenamiento",
    blocks: [
      { kind: "paragraph", text: "Bienvenida" },
      { kind: "heading", text: "La filosofía del método" },
      { kind: "paragraph", text: "Filosofía" },
      { kind: "heading", text: "Seis principios de trabajo" },
      { kind: "paragraph", text: "Principios" },
    ],
  };
  const resources = {
    ...training,
    id: "intro-6",
    title: "Cinco recursos para captar la atención",
    blocks: [
      { kind: "heading", text: "Frase" },
      { kind: "heading", text: "La comunicación cambia con el contexto" },
      { kind: "paragraph", text: "La comunicación en radio" },
    ],
  };
  // "intro" belongs to the welcome part, so it stays before the base tools (intro-6).
  const ids = [
    "intro-5",
    "intro-5-filosofia",
    "intro-5-principios",
    "intro",
    "intro-6",
    "intro-6-contexto",
  ];
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/academy_is_admin")) return Response.json(true);
    if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
    if (path.endsWith("/academy_reading_edits"))
      return Response.json([
        {
          unit_id: sectionOrderUnit,
          block_index: sectionOrderIndex,
          body: '["intro-5","intro-6","intro"]',
        },
        { unit_id: "intro-5", block_index: 2, body: "Filosofía editada" },
        { unit_id: "intro-6", block_index: 2, body: "Contexto editado" },
      ]);
    if (path.endsWith("/academy_admin_write_reading")) {
      expect(JSON.parse(String(init.body))).toMatchObject({
        target_unit: "intro-5",
        target_block: 2,
        new_body: "Otra edición",
      });
      return Response.json(null);
    }
    return Response.json({ ...course, units: [...course.units, training, resources] });
  }) as unknown as typeof fetch;

  const headers = { Authorization: `Bearer ${token}` };
  for (const path of [
    "admin?view=reading",
    "admin?view=questions",
    "course?view=student-preview",
  ]) {
    const response = await handleCampus(
      new Request(`${origin}/api/campus/${path}`, { headers }),
      config,
    );
    expect(response.status).toBe(200);
    const { units } = await response.json();
    expect(units.map(({ id }: { id: string }) => id)).toEqual(ids);
    if (path.endsWith("reading")) expect(units[1].blocks[2].edited).toBe("Filosofía editada");
    if (path.startsWith("course")) {
      expect(units[0].blocks).toEqual(training.blocks.slice(0, 1));
      expect(units[1].readingEdits).toEqual({ 1: "Filosofía editada" });
      expect(units[2].blocks).toEqual(training.blocks.slice(3));
      expect(units[4].blocks).toEqual(resources.blocks.slice(0, 1));
      expect(units[5].title).toBe("La comunicación cambia con el contexto");
      expect(units[5].blocks).toEqual(resources.blocks.slice(1));
      expect(units[5].readingEdits).toEqual({ 1: "Contexto editado" });
    }
  }

  const update = await handleCampus(
    new Request(`${origin}/api/campus/admin?view=reading`, {
      method: "POST",
      headers: { ...headers, origin, "content-type": "application/json" },
      body: JSON.stringify({
        action: "reading",
        source: course.sourceSha256,
        reset: false,
        edit: { unit_id: ids[1], block_index: 1, body: "Otra edición" },
      }),
    }),
    config,
  );
  expect(update.status).toBe(200);
});

test("the introduction reads welcome, starting point and base tools, and retains answer keys", async () => {
  globalThis.fetch = mock(async (input: string) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/academy_is_admin")) return Response.json(true);
    if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
    if (path.endsWith("/academy_reading_edits")) return Response.json([]);
    return Response.json(manual);
  }) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course?view=student-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(200);
  const { units } = await response.json();
  const intro = units.filter(({ kind }: { kind: string }) => kind === "introduction");
  expect(intro.map(({ id }: { id: string }) => id)).toEqual([
    "intro-1",
    "intro-5",
    "intro-8",
    "intro-5-filosofia",
    "intro-5-principios",
    "intro-2",
    "intro-3",
    "intro-4",
    "intro-7-diagnostico",
    "intro-9",
    "intro-6",
    "intro-6-contexto",
    "intro-7",
  ]);
  expect(units[intro.length].sessionNumber).toBe(1);
  const byId = (id: string) => units.find((unit: { id: string }) => unit.id === id);
  expect(byId("intro-1").title).toBe("La Voz de una Reina");
  expect(byId("intro-5").title).toBe("Bienvenida");
  expect(byId("intro-3").title).toBe("Mi autoevaluación inicial");
  const [resources, context, activity, diagnosis] = [
    "intro-6",
    "intro-6-contexto",
    "intro-7",
    "intro-7-diagnostico",
  ].map(byId);
  expect(activity.title).toBe("Antes de comunicar: prepara tu mensaje");
  expect(resources.blocks.map(({ text }: { text: string }) => text)).not.toContain("Televisión");
  expect(context.blocks.map(({ text }: { text: string }) => text)).toEqual(
    expect.arrayContaining(["Televisión", "Transmisión en vivo", "Reel grabado"]),
  );
  const fields = (unit: typeof activity) =>
    courseSlides(unit).flatMap(({ field }) => (field ? [field] : []));
  expect(fields(activity).map(({ key }) => key)).toEqual([
    "intro-7:6",
    "intro-7:6:q2",
    "intro-7:6:q3",
    "intro-7:6:q4",
    "intro-7:6:q5",
  ]);
  expect(fields(diagnosis).map(({ key }) => key)).toEqual([
    "intro-7:9",
    "intro-7:10",
    "intro-7:11",
    "intro-7:12",
  ]);
  expect(fields(diagnosis).at(-1)?.label).toBe(
    "Cuando hablo, quiero que los demás me recuerden como…",
  );
});

test("lab reports specific database conflicts and never treats an unrelated read error as invalid form data", async () => {
  const headers = { origin, Authorization: `Bearer ${token}` };
  const request = (action?: object) =>
    new Request(`${origin}/api/campus/lab${action ? "" : "?view=admin"}`, {
      headers,
      ...(action ? { method: "POST", body: JSON.stringify(action) } : {}),
    });
  const upstream = (status: number, code: string, message: string) => {
    globalThis.fetch = mock(async () =>
      Response.json({ code, message }, { status }),
    ) as unknown as typeof fetch;
  };

  upstream(400, "22P02", "invalid database input");
  const read = await handleCampus(request(), config);
  expect(read.status).toBe(502);
  expect(await read.json()).toEqual({ error: "lab-upstream" });

  upstream(409, "23505", 'duplicate key violates unique constraint "academy_lab_category_name"');
  const duplicate = await handleCampus(
    request({ action: "category", name: "Oratoria", sort_order: 0 }),
    config,
  );
  expect(duplicate.status).toBe(409);
  expect(await duplicate.json()).toEqual({ error: "lab-duplicate-category" });

  upstream(400, "22023", "Unknown category");
  const missing = await handleCampus(
    request({ action: "category", id: program, name: "Oratoria", sort_order: 0 }),
    config,
  );
  expect(missing.status).toBe(400);
  expect(await missing.json()).toEqual({ error: "lab-category-missing" });
});

test("lab catalog rejects incompatible RPC output and preserves an actual empty catalog", async () => {
  const request = () =>
    new Request(`${origin}/api/campus/lab?view=admin`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  globalThis.fetch = mock(async () => Response.json([{ result: {} }])) as unknown as typeof fetch;
  const incompatible = await handleCampus(request(), config);
  expect(incompatible.status).toBe(502);
  expect(await incompatible.json()).toEqual({ error: "lab-catalog-contract" });
  const empty = { categories: [], videos: [], activity: [] };
  globalThis.fetch = mock(async () => Response.json(empty)) as unknown as typeof fetch;
  const response = await handleCampus(request(), config);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(empty);
});

test("lab student preview uses admin authorization and returns only published content without activity", async () => {
  const video = {
    id: program,
    youtube_id: "MM5X4gCnaiQ",
    title: "Video",
    thumbnail: "",
    category_ids: [program],
    classification: "mixed",
    description: "",
    observation: "",
    question: "",
    start_seconds: null,
    end_seconds: null,
    sort_order: 0,
    featured: false,
    published: true,
  };
  const catalog = {
    categories: [{ id: program, name: "Oratoria", sort_order: 1 }],
    videos: [video, { ...video, youtube_id: "abcdefghijk", published: false }],
    activity: [{ video_id: program, viewed_at: null, favorite: true, reflection: "Privada" }],
  };
  const request = (method = "GET") =>
    new Request(`${origin}/api/campus/lab?view=student-preview`, {
      method,
      headers: { origin, Authorization: `Bearer ${token}` },
    });
  const denied = mock(async () => Response.json({ code: "42501" }, { status: 403 }));
  globalThis.fetch = denied as unknown as typeof fetch;
  expect((await handleCampus(request(), config)).status).toBe(403);

  const rpc = mock(async (url: string, init: RequestInit) => {
    // The academy's analyses are read from private storage with the server's key, not the user's.
    if (url.includes("/storage/v1/object/authenticated/academy-private/lab-analysis/")) {
      expect(new Headers(init.headers).get("authorization")).not.toBe(`Bearer ${token}`);
      return Response.json({ error: "not_found" }, { status: 400 });
    }
    expect(url).toEndWith("/rest/v1/rpc/academy_lab_catalog");
    expect(JSON.parse(String(init.body))).toEqual({ target_program: program, admin_view: true });
    expect(new Headers(init.headers).get("authorization")).toBe(`Bearer ${token}`);
    return Response.json(catalog);
  });
  globalThis.fetch = rpc as unknown as typeof fetch;
  const response = await handleCampus(request(), config);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ ...catalog, videos: [video], activity: [] });
  expect((await handleCampus(request("POST"), config)).status).toBe(405);
  expect(rpc).toHaveBeenCalledTimes(2);
});

test("guided practice resolves the take label on the server and uses the verified participant", async () => {
  const student = "903d14a8-2fff-44a4-aac4-50ddca5da86d";
  const take = { id: "guided-attempt", prompt: "Compara una historia y un dato · Dato" };
  const upstream = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    const headers = new Headers(init.headers);
    if (path === "/auth/v1/user") {
      expect(headers.get("authorization")).toBe(`Bearer ${token}`);
      return Response.json({ id: student });
    }
    expect(path).toBe("/rest/v1/rpc/academy_practice_guided");
    expect(headers.get("apikey")).toBe(config.SUPABASE_SERVICE_ROLE_KEY);
    expect(JSON.parse(String(init.body))).toEqual({
      target_program: program,
      target_user: student,
      target_lesson: 6,
      activity_key: "dos-versiones:1",
      activity_prompt: take.prompt,
    });
    return Response.json([take]);
  });
  globalThis.fetch = upstream as unknown as typeof fetch;
  const request = (lesson: number, activity: string, index: number) =>
    new Request(`${origin}/api/campus/practice`, {
      method: "POST",
      headers: { origin, Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "guided",
        lesson,
        activity,
        take: index,
        target_user: "unverified",
        prompt: "supplied",
      }),
    });
  expect((await handleCampus(request(4, "escucha", 1), config)).status).toBe(400);
  expect(upstream).not.toHaveBeenCalled();
  const response = await handleCampus(request(6, "dos-versiones", 1), config);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(take);
  expect(upstream).toHaveBeenCalledTimes(2);
});

test("continuous campus requires its own enrollment and serves only open sessions", async () => {
  const continuous = "11d3be16-0637-4935-b7ff-780357ade2d8";
  const student = "903d14a8-2fff-44a4-aac4-50ddca5da86d";
  const settings = { ...config, ACADEMY_CONTINUOUS_PROGRAM_ID: continuous };
  const make = () =>
    new Request(`${origin}/api/campus/course?program=continuo`, {
      headers: { Authorization: `Bearer ${token}` },
    });
  let allowed = false;
  let enrollmentRead = false;
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const url = new URL(input);
    expect(new Headers(init.headers).get("Authorization")).toBe(`Bearer ${token}`);
    if (url.pathname.endsWith("/auth/v1/user")) return Response.json({ id: student });
    if (url.pathname.endsWith("/academy_can_access_program")) {
      expect(JSON.parse(String(init.body))).toEqual({ target_program: continuous });
      return Response.json(allowed);
    }
    expect(url.pathname).toBe("/rest/v1/academy_enrollments");
    expect(url.searchParams.get("program_id")).toBe(`eq.${continuous}`);
    expect(url.searchParams.get("student_id")).toBe(`eq.${student}`);
    enrollmentRead = true;
    return Response.json([
      { starts_at: new Date(Date.now() - 60_000).toISOString(), ends_at: null },
    ]);
  }) as unknown as typeof fetch;
  expect((await handleCampus(make(), config)).status).toBe(503);
  expect(
    (await handleCampus(make(), { ...settings, ACADEMY_CONTINUOUS_PROGRAM_ID: program })).status,
  ).toBe(503);
  expect((await handleCampus(make(), settings)).status).toBe(403);
  expect(enrollmentRead).toBe(false);
  allowed = true;
  const response = await handleCampus(make(), settings);
  expect(response.status).toBe(200);
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  const course = await response.json();
  expect(course.activeSession).toBe("continuo-r1-c1-s1");
  expect(course.cycles).toHaveLength(6);
  expect(
    course.cycles[0].sessions[0].slides.find((s: { id: string }) => s.id === "practica").variants,
  ).toHaveLength(3);
  expect(course.cycles[0].sessions[1].slides).toBeUndefined();
});

test("the pageant program serves its rewritten classes and keeps earlier class edits off them", async () => {
  globalThis.fetch = mock(async (input: string) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/academy_is_admin")) return Response.json(true);
    if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
    if (path.endsWith("/academy_reading_edits"))
      return Response.json([
        // An edit made to the earlier class 1 must not land on the new text.
        { unit_id: "clase-01", block_index: 1, body: "Texto anterior editado" },
        { unit_id: "v2/clase-01", block_index: 2, body: "Edición de la versión nueva" },
        { unit_id: "intro-2", block_index: 0, body: "Ficha editada" },
      ]);
    return Response.json(manual);
  }) as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/course?view=student-preview`, {
      headers: { Authorization: `Bearer ${token}` },
    }),
    config,
  );
  expect(response.status).toBe(200);
  const served = await response.json();
  expect(served.sourceSha256).toBe(manual.sourceSha256);
  expect(served.courseSlug).toBe("certamen-de-belleza");
  const first = served.units.find(({ id }: { id: string }) => id === "clase-01");
  expect(first.blocks.length).toBeGreaterThan(50);
  expect(
    first.blocks.some(({ text }: { text: string }) => text === "Lo que te llevas de esta clase"),
  ).toBe(true);
  expect(first.guidedSlides).toBeUndefined();
  expect(first.readingEdits).toEqual({ 2: "Edición de la versión nueva" });
  expect(first).not.toHaveProperty("editUnit");
  expect(served.units.filter(({ kind }: { kind: string }) => kind === "session")).toHaveLength(12);
  expect(served.units.find(({ id }: { id: string }) => id === "intro-2")?.readingEdits).toEqual({
    0: "Ficha editada",
  });
  const annexes = served.units.filter(({ kind }: { kind: string }) => kind === "annex");
  // The course's own annexes (tools) replace the program's, in the order they are used:
  // daily training first (starting with the log), then the banks, the planner and reference.
  expect(annexes.map(({ id }: { id: string }) => id)).toEqual([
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
  ]);
  expect(annexes[3].title).toBe("ANEXO B · Gimnasio de agilidad mental");
  expect(annexes.every(({ editUnit }: { editUnit?: string }) => !editUnit)).toBe(true);
  expect(served.units.find(({ id }: { id: string }) => id === "intro-8")?.title).toBe(
    "Cómo funciona el curso y tu diploma",
  );
  expect(first.assignment?.prompt).toContain("jurado");
});

test("a class assignment becomes the student's practice attempt for that class", async () => {
  const student = "6a7d2f1e-9f43-4c51-9a21-2b0c9a5d1e11";
  const attemptId = "1f0e2d3c-4b5a-4968-8776-655443322110";
  const calls: { path: string; body?: unknown; prefer?: string | null }[] = [];
  globalThis.fetch = mock(async (input: string, init: RequestInit = {}) => {
    const url = new URL(input);
    const body = init.body ? JSON.parse(String(init.body)) : undefined;
    calls.push({ path: url.pathname, body, prefer: new Headers(init.headers).get("prefer") });
    if (url.pathname.endsWith("/academy_my_lessons")) return Response.json([1, 2, 3]);
    if (url.pathname === "/auth/v1/user") return Response.json({ id: student });
    if (url.pathname.endsWith("/academy_practice_questions"))
      return Response.json([{ id: 77, category: "criterio", difficulty: 1 }]);
    if (url.pathname.endsWith("/academy_practice_attempts") && init.method === "POST")
      return new Response(null, { status: 201 });
    if (url.pathname.endsWith("/academy_practice_attempts"))
      return Response.json([{ id: attemptId, submitted_at: null }]);
    throw new Error(`unexpected ${url.pathname}`);
  }) as unknown as typeof fetch;
  const request = (lesson: number) =>
    handleCampus(
      new Request(`${origin}/api/campus/practice`, {
        method: "POST",
        headers: { origin, "content-type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ action: "assignment", lesson }),
      }),
      config,
    );
  const response = await request(2);
  expect(response.status).toBe(200);
  const attempt = await response.json();
  expect(attempt.id).toBe(attemptId);
  expect(attempt.prompt).toStartWith("Entrega de la clase 02 · ");
  const question = calls.find(({ path }) => path.endsWith("/academy_practice_questions"));
  expect(question?.body).toMatchObject({ lesson: 2, category: "criterio", difficulty: 1 });
  expect(question?.prefer).toContain("merge-duplicates");
  const created = calls.find(
    ({ path, body }) => path.endsWith("/academy_practice_attempts") && body !== undefined,
  );
  expect(created?.body).toEqual({ program_id: program, student_id: student, question_id: 77 });
  expect(created?.prefer).toContain("ignore-duplicates");
  // A class the student has not unlocked is refused before anything is written.
  calls.length = 0;
  expect((await request(9)).status).toBe(403);
  expect(calls.some(({ path }) => path.includes("academy_practice_"))).toBe(false);
});

const studentId = "7d0f0a52-6a7b-4f4c-9a55-3b9d3c1f8e21";
function studentFetch(assignments: unknown, writes: { path: string; body: string }[] = []) {
  return mock(async (input: string, init: RequestInit = {}) => {
    const path = new URL(input).pathname;
    if (path.endsWith("/user")) return Response.json({ id: studentId });
    if (path.endsWith("/academy_can_access_program")) return Response.json(true);
    if (path.endsWith("/academy_is_admin")) return Response.json(true);
    if (path.endsWith("/academy_my_lessons")) return Response.json([1, 2]);
    if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
    if (path.endsWith("/academy_reading_edits")) return Response.json([]);
    if (path.includes("/course-assignments/")) {
      if (init.method === "POST") {
        writes.push({ path, body: String(init.body) });
        return Response.json({});
      }
      return assignments === null
        ? new Response("not found", { status: 404 })
        : Response.json(assignments);
    }
    return Response.json(manual);
  }) as unknown as typeof fetch;
}

test("an enrolled student sees the course assigned by the administrator", async () => {
  globalThis.fetch = studentFetch({
    [studentId]: { course: "comunicacion-que-vende", updated_at: "2026-12-20T00:00:00Z" },
  });
  const response = await handleCampus(sessionRequest(), config);
  expect(response.status).toBe(200);
  const body = await response.json();
  expect(body.courseSlug).toBe("comunicacion-que-vende");
  const titles = body.units
    .map(({ title }: { title: string }) => title)
    .join(" | ")
    .toLowerCase();
  expect(titles).toContain("vender es ayudar a decidir");
  expect(body.units.some(({ id }: { id: string }) => id === "clase-03")).toBe(false);
});

test("a student without an assigned course keeps La Voz de una Reina", async () => {
  globalThis.fetch = studentFetch(null);
  const response = await handleCampus(sessionRequest(), config);
  expect(response.status).toBe(200);
  expect((await response.json()).courseSlug).toBe("certamen-de-belleza");
});

test("only an administrator assigns a course, and only one of the six", async () => {
  const writes: { path: string; body: string }[] = [];
  globalThis.fetch = studentFetch(null, writes);
  const post = (course: string) =>
    handleCampus(
      new Request(`${origin}/api/campus/course?view=course-assignment`, {
        method: "POST",
        headers: {
          origin,
          authorization: `Bearer ${token}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({ student: studentId, course }),
      }),
      config,
    );
  expect((await post("curso-inventado")).status).toBe(400);
  const saved = await post("comunica-como-lider");
  expect(saved.status).toBe(200);
  expect(writes).toHaveLength(1);
  expect(writes[0].path).toBe(
    `/storage/v1/object/academy-private/course-assignments/${program}.json`,
  );
  expect(JSON.parse(writes[0].body)[studentId].course).toBe("comunica-como-lider");

  globalThis.fetch = mock(async (input: string) =>
    new URL(input).pathname.endsWith("/academy_is_admin")
      ? Response.json(false)
      : Response.json({}),
  ) as unknown as typeof fetch;
  expect((await post("comunica-como-lider")).status).toBe(403);
});

test("La Voz de una Reina shows its rewritten reading pages and keeps the answer pages", async () => {
  const { liveCourse } = await import("../../src/lib/campus-preview-courses.server");
  const live = liveCourse(manual as never) as unknown as {
    units: {
      id: string;
      title: string;
      blocks: { kind: string; text: string }[];
      editUnit?: string;
    }[];
  };
  const byId = new Map(live.units.map((unit) => [unit.id, unit]));
  expect(byId.get("intro-1")?.title).toBe("La Voz de una Reina");
  expect(byId.get("intro-5")?.editUnit).toBe("v2/intro-5");
  expect(byId.get("intro-5")?.blocks.some(({ text }) => text === "Por qué existe este curso")).toBe(
    true,
  );
  // Pages with the participant's answers are the program's own, unchanged.
  for (const id of ["intro-2", "intro-3", "intro-4", "intro-7"]) {
    const original = (manual as { units: { id: string; blocks: unknown[] }[] }).units.find(
      (unit) => unit.id === id,
    );
    expect(byId.get(id)?.blocks).toEqual(original?.blocks as never);
    expect(byId.get(id)?.editUnit).toBeUndefined();
  }
});

test("a saved order from an earlier layout gives way to the default, and parts never split", async () => {
  const units = (ids: string[]) =>
    ids.map((id) => ({
      id,
      kind: id.startsWith("anexo") ? "annex" : id.startsWith("clase") ? "session" : "introduction",
      title: id,
      sourcePages: [],
      blocks: [{ kind: "paragraph", text: id }],
      ...(id.startsWith("clase") ? { sessionNumber: 1 } : {}),
    }));
  const run = async (stored: string[]) => {
    globalThis.fetch = mock(async (input: string) => {
      const path = new URL(input).pathname;
      if (path.endsWith("/academy_is_admin")) return Response.json(true);
      if (path.endsWith("/academy_read_question_edits")) return Response.json([]);
      if (path.endsWith("/academy_reading_edits"))
        return Response.json([
          {
            unit_id: sectionOrderUnit,
            block_index: sectionOrderIndex,
            body: JSON.stringify(stored),
          },
        ]);
      return Response.json({
        ...course,
        units: units([
          "intro-1",
          "intro-8",
          "clase-01",
          "anexo-a",
          "anexo-b",
          "anexo-c",
          "anexo-j",
        ]),
      });
    }) as unknown as typeof fetch;
    const response = await handleCampus(
      new Request(`${origin}/api/campus/course?view=student-preview`, {
        headers: { Authorization: `Bearer ${token}` },
      }),
      config,
    );
    return (await response.json()).units.map(({ id }: { id: string }) => id);
  };
  // Saved before the diploma page and the diction annex existed: the default order applies.
  expect(await run(["intro-1", "clase-01", "anexo-a", "anexo-b", "anexo-c"])).toEqual([
    "intro-1",
    "intro-8",
    "clase-01",
    "anexo-c",
    "anexo-j",
    "anexo-b",
    "anexo-a",
  ]);
  // A complete saved order is followed inside each part, without splitting the parts.
  expect(
    await run(["anexo-a", "intro-8", "anexo-b", "anexo-c", "anexo-j", "intro-1", "clase-01"]),
  ).toEqual(["intro-8", "intro-1", "clase-01", "anexo-a", "anexo-b", "anexo-c", "anexo-j"]);
});
