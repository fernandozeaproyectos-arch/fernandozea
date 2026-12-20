import { afterEach, expect, mock, test } from "bun:test";
import { canReadManual, instructorOwnerId } from "../../src/lib/manual-access";
import { handleCampus } from "../../src/lib/campus.server";

const student = "b72db7d5-cba0-4043-b6ba-5f90899817c4";
const config = {
  SUPABASE_URL: "https://storage.example.test",
  SUPABASE_PUBLISHABLE_KEY: "public-test",
  SUPABASE_SERVICE_ROLE_KEY: "private-test",
  ACADEMY_PROGRAM_ID: "29f40534-ccf5-4ef8-802b-fa28551e365d",
};
const originalFetch = globalThis.fetch;
afterEach(() => {
  globalThis.fetch = originalFetch;
});
test("instructor manual belongs only to the designated owner with a trusted role", () => {
  expect(canReadManual("instructor", instructorOwnerId, ["admin"], false)).toBe(true);
  expect(canReadManual("instructor", instructorOwnerId, ["instructor"], false)).toBe(true);
  expect(canReadManual("instructor", instructorOwnerId, ["student"], true)).toBe(false);
  expect(canReadManual("instructor", student, ["admin", "instructor"], true)).toBe(false);
});
test("participant manual requires student role and current enrollment", () => {
  expect(canReadManual("participant", student, ["student"], true)).toBe(true);
  expect(canReadManual("participant", student, ["student"], false)).toBe(false);
  expect(canReadManual("participant", instructorOwnerId, ["admin"], true)).toBe(false);
});
const request = (query: string, signedIn = true) =>
  new Request(`https://academy.example.test/api/campus/manual?${query}`, {
    headers: signedIn ? { Authorization: "Bearer header.payload.signature" } : {},
  });
function upstream({ enrolled = true, identity = student, roles = ["student"], range = true } = {}) {
  let reads = 0;
  globalThis.fetch = mock(async (input: string, init: RequestInit) => {
    const path = new URL(input).pathname;
    if (path === "/auth/v1/user") return Response.json({ id: identity });
    if (path === "/rest/v1/academy_user_roles")
      return Response.json(roles.map((role) => ({ role })));
    if (path.endsWith("academy_can_access_program")) return Response.json(enrolled);
    reads++;
    if (path.endsWith(".json"))
      return Response.json({ pages: [{ offset: 512, size: 4, width: 1200, height: 1600 }] });
    expect(new Headers(init.headers).get("Range")).toBe("bytes=512-515");
    return new Response(new Uint8Array([1, 2, 3, 4]), { status: range ? 206 : 200 });
  }) as unknown as typeof fetch;
  return () => reads;
}
test("anonymous and expired student requests never read stored pages", async () => {
  const reads = upstream({ enrolled: false });
  expect((await handleCampus(request("kind=participant&page=1", false), config)).status).toBe(401);
  expect((await handleCampus(request("kind=participant&page=1"), config)).status).toBe(403);
  expect(reads()).toBe(0);
});
test("authorized page requests return one raster image, never a PDF or archive", async () => {
  upstream();
  const response = await handleCampus(request("kind=participant&page=1"), config);
  expect(response.status).toBe(200);
  expect(response.headers.get("Content-Type")).toBe("image/webp");
  expect(response.headers.get("Cache-Control")).toBe("private, no-store");
  expect(response.headers.get("Content-Disposition")).toBeNull();
  expect((await response.arrayBuffer()).byteLength).toBe(4);
});
test("ignored ranges and invalid page numbers fail closed", async () => {
  upstream({ range: false });
  expect((await handleCampus(request("kind=participant&page=1"), config)).status).toBe(503);
  expect((await handleCampus(request("kind=participant&page=2"), config)).status).toBe(400);
  expect((await handleCampus(request("kind=participant&page=1.5"), config)).status).toBe(400);
});
test("owner sees only instructor manifest metadata without storage addresses", async () => {
  upstream({ identity: instructorOwnerId, roles: ["admin"] });
  const response = await handleCampus(request("kind=instructor"), config);
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ pageCount: 1 });
});
