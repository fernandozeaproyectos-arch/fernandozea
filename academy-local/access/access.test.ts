import { describe, expect, test } from "bun:test";
import { submitAccess } from "../../src/components/campus/contracts";
import {
  AccessDenied,
  loadAuthorizedCourse,
  loadAuthorizedManual,
  preparePaidInvitation,
  type ServerDependencies,
} from "./access.server";
import type { Course } from "../../src/components/campus/types";

// Unit-test doubles, never real auth or a browser session; SQL is tested separately.
const course: Course = { title: "Test only", sourceSha256: "", sourcePageCount: 0, units: [] };
function setup(permission: unknown = true) {
  let reads = 0;
  const calls: unknown[] = [];
  const deps: ServerDependencies = {
    verifyBearer: async (token) =>
      token === "test-only"
        ? {
            rpc: async (name, args) => {
              calls.push({ name, args });
              return { data: permission, error: null };
            },
          }
        : null,
    readCourse: async () => {
      reads++;
      return course;
    },
  };
  return { deps, calls, reads: () => reads };
}
const request = {
  email: "student@example.invalid",
  fullName: "Fictional student",
  programId: "test-program",
  paymentConfirmed: true,
};

describe("offline campus boundary", () => {
  test("no provider never signs in", async () => {
    expect(await submitAccess({ email: request.email, password: "test-only" })).toEqual({
      status: "unavailable",
    });
  });
  test("invalid email never reaches adapter", async () => {
    let calls = 0;
    expect(
      await submitAccess({ email: "not-an-email", password: "test" }, async () => {
        calls++;
        return { status: "accepted" };
      }),
    ).toEqual({ status: "denied" });
    expect(calls).toBe(0);
  });
  test("password is preserved exactly and adapter failures do not leak", async () => {
    let actual = "";
    const result = await submitAccess(
      { email: request.email, password: "  exact  " },
      async (c) => {
        actual = c.password;
        throw new Error("secret provider detail");
      },
    );
    expect(actual).toBe("  exact  ");
    expect(result).toEqual({ status: "unavailable" });
  });
  test("a nonresponding sign-in stops waiting after twelve seconds", async () => {
    const original = globalThis.setTimeout;
    let delay: number | undefined;
    globalThis.setTimeout = ((callback: () => void, milliseconds?: number) => {
      delay = milliseconds;
      queueMicrotask(callback);
      return 0;
    }) as unknown as typeof setTimeout;
    try {
      const result = await submitAccess(
        { email: request.email, password: "test-only" },
        () => new Promise(() => {}),
      );
      expect(delay).toBe(12000);
      expect(result).toEqual({ status: "unavailable" });
    } finally {
      globalThis.setTimeout = original;
    }
  });
  test("unconfigured server denies content", async () => {
    await expect(loadAuthorizedCourse("test-only", "test-program")).rejects.toBeInstanceOf(
      AccessDenied,
    );
  });
  test("anonymous request cannot read course", async () => {
    const s = setup();
    await expect(loadAuthorizedCourse(undefined, "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(0);
  });
  test("invalid bearer cannot read course", async () => {
    const s = setup();
    await expect(loadAuthorizedCourse("forged", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(0);
  });
  test("account without permission cannot read course", async () => {
    const s = setup(false);
    await expect(loadAuthorizedCourse("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(0);
  });
  test("only boolean true authorizes content", async () => {
    const s = setup("true");
    await expect(loadAuthorizedCourse("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(0);
  });
  test("reuses identity-bound SQL helper before reading", async () => {
    const s = setup();
    expect(await loadAuthorizedCourse("test-only", "test-program", s.deps)).toBe(course);
    expect(s.calls).toEqual([
      { name: "academy_can_access_program", args: { target_program: "test-program" } },
    ]);
    expect(s.reads()).toBe(1);
  });
  test("revocation rechecked on next request", async () => {
    const s = setup();
    await loadAuthorizedCourse("test-only", "test-program", s.deps);
    s.deps.verifyBearer = async () => ({ rpc: async () => ({ data: false, error: null }) });
    await expect(loadAuthorizedCourse("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(1);
  });
  test("permission service error denies content", async () => {
    const s = setup();
    s.deps.verifyBearer = async () => ({ rpc: async () => ({ data: true, error: "failure" }) });
    await expect(loadAuthorizedCourse("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    expect(s.reads()).toBe(0);
  });
  test("anonymous request cannot read the PDF manual", async () => {
    const s = setup();
    await expect(loadAuthorizedManual(undefined, "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
  });
  test("account without permission cannot read the PDF manual", async () => {
    const s = setup(false);
    await expect(loadAuthorizedManual("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
  });
  test("manual reads use the same identity-bound check and never run without a private store", async () => {
    const s = setup();
    await expect(loadAuthorizedManual("test-only", "test-program", s.deps)).rejects.toBeInstanceOf(
      AccessDenied,
    );
    const bytes = new ArrayBuffer(4);
    let reads = 0;
    s.deps.readManual = async () => {
      reads++;
      return bytes;
    };
    expect(await loadAuthorizedManual("test-only", "test-program", s.deps)).toBe(bytes);
    expect(
      s.calls.every((call) => (call as { name: string }).name === "academy_can_access_program"),
    ).toBe(true);
    expect(reads).toBe(1);
  });
  test("student cannot prepare invitation", async () => {
    await expect(
      preparePaidInvitation("test-only", request, setup(false).deps),
    ).rejects.toBeInstanceOf(AccessDenied);
  });
  test("admin cannot prepare invitation before manual payment confirmation", async () => {
    await expect(
      preparePaidInvitation("test-only", { ...request, paymentConfirmed: false }, setup().deps),
    ).rejects.toBeInstanceOf(AccessDenied);
  });
  test("admin prepares request only, not an account or invitation", async () => {
    const s = setup();
    expect(await preparePaidInvitation("test-only", request, s.deps)).toEqual({
      status: "prepared-not-sent",
      email: request.email,
      fullName: request.fullName,
      programId: request.programId,
    });
    expect(s.calls).toEqual([{ name: "academy_is_admin", args: undefined }]);
    expect(s.reads()).toBe(0);
  });
});
