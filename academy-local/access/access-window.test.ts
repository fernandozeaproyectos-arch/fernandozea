import { expect, test } from "bun:test";
import { handleCertificates } from "../../src/lib/certificates.server";

const program = "00000000-0000-0000-0000-000000000011";
const student = "00000000-0000-0000-0000-000000000001";
const reply = (status: number, body: unknown) => Response.json(body, { status });

function post(body: unknown) {
  return new Request("https://example.test/api/campus/certificates", {
    method: "POST",
    body: JSON.stringify(body),
  });
}

test("the administration sets access dates as the end of the day in Mexico City", async () => {
  const calls: [string, Record<string, unknown>][] = [];
  const rpc = async (name: string, args: Record<string, unknown>) => {
    calls.push([name, args]);
    return Response.json(null);
  };
  const url = new URL("https://example.test/api/campus/certificates");
  const saved = await handleCertificates(
    post({ action: "dates", student, practiceUntil: "2027-04-04", endsAt: "2027-07-04" }),
    url,
    { rpc, reply, programId: program },
  );
  expect(saved.status).toBe(200);
  expect(calls).toEqual([
    [
      "academy_admin_set_dates",
      {
        target_program: program,
        target_user: student,
        new_practice_until: "2027-04-04T23:59:59-06:00",
        new_ends_at: "2027-07-04T23:59:59-06:00",
      },
    ],
  ]);
  const cleared = await handleCertificates(
    post({ action: "dates", student, practiceUntil: null, endsAt: null }),
    url,
    { rpc, reply, programId: program },
  );
  expect(cleared.status).toBe(200);
  expect(calls[1][1]).toMatchObject({ new_practice_until: null, new_ends_at: null });
  const invalid = await handleCertificates(
    post({ action: "dates", student, practiceUntil: "4 de abril", endsAt: null }),
    url,
    { rpc, reply, programId: program },
  );
  expect(invalid.status).toBe(400);
  // Dates the database rejects come back as a decision error.
  const rejected = await handleCertificates(
    post({ action: "dates", student, practiceUntil: "2027-08-01", endsAt: "2027-07-04" }),
    url,
    {
      rpc: async () => Response.json({ code: "22023" }, { status: 400 }),
      reply,
      programId: program,
    },
  );
  expect(rejected.status).toBe(400);
});
