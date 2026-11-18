import { afterEach, expect, mock, test } from "bun:test";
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
  const fetchMock = mock(async () => Response.json({ error: "invalid_credentials" }, { status: 400 }));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  const response = await handleCampus(
    new Request(`${origin}/api/campus/login`, {
      method: "POST",
      headers: { origin, "content-type": "application/json" },
      body: JSON.stringify({ email: "student@example.test", password: "wrong-password" }),
    }),
    { SUPABASE_URL: config.SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY: config.SUPABASE_PUBLISHABLE_KEY },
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
  expect(await authorized.json()).toEqual(course);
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
    reads++;
    return Response.json(course);
  }) as unknown as typeof fetch;
  const response = await handleCampus(new Request(`${origin}/api/campus/course`, {
    headers: { Authorization: `Bearer ${token}` },
  }), config);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual(course);
  expect(reads).toBe(1);
});

test("invalid bearer sessions cannot use a cookie to bypass identity verification", async () => {
  const fetchMock = mock(() => Promise.reject(new Error("unexpected fetch")));
  globalThis.fetch = fetchMock as unknown as typeof fetch;
  const response = await handleCampus(new Request(`${origin}/api/campus/course`, {
    headers: { Authorization: "Bearer invalid", cookie: `academy_session=${token}` },
  }), config);
  expect(response.status).toBe(401);
  expect(fetchMock).not.toHaveBeenCalled();
});
