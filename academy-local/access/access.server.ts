// The campus handler supplies the provider and user-scoped database adapters.
import type { Course } from "../../src/components/campus/types";

type RpcResult = { data: unknown; error: unknown };
export type VerifiedClient = {
  rpc: (name: "academy_can_access_program" | "academy_is_admin", args?: { target_program: string }) => Promise<RpcResult>;
};
export type ServerDependencies = {
  // Must revalidate the bearer with the secure provider and return its user-scoped
  // RLS client. Never return an admin client or trust a caller-provided user ID.
  verifyBearer: (bearer: string) => Promise<VerifiedClient | null>;
  // Private server content store; never a public URL or browser import.
  readCourse: (programId: string) => Promise<Course>;
  // Private PDF manual bytes; same authorization as the course, never a public URL.
  readManual?: (programId: string) => Promise<ArrayBuffer>;
};

export class AccessDenied extends Error {
  constructor() { super("Access denied"); }
}

async function verifiedClient(bearer: string | undefined, deps?: ServerDependencies) {
  if (!bearer?.trim() || !deps) throw new AccessDenied();
  const client = await deps.verifyBearer(bearer).catch(() => null);
  if (!client) throw new AccessDenied();
  return client;
}

async function requirePermission(client: VerifiedClient, name: "academy_can_access_program" | "academy_is_admin", args?: { target_program: string }) {
  const result = await client.rpc(name, args).catch(() => null);
  if (!result || result.error || result.data !== true) throw new AccessDenied();
}

export async function loadAuthorizedCourse(bearer: string | undefined, programId: string, deps?: ServerDependencies): Promise<Course> {
  if (!programId.trim()) throw new AccessDenied();
  const client = await verifiedClient(bearer, deps);
  // Reuses the existing SQL helper: current role, active enrollment, validity,
  // enabled program and instructor assignment. Rechecked on EVERY request.
  await requirePermission(client, "academy_can_access_program", { target_program: programId });
  if (!deps) throw new AccessDenied();
  return deps.readCourse(programId);
}

export async function loadAuthorizedManual(bearer: string | undefined, programId: string, deps?: ServerDependencies): Promise<ArrayBuffer> {
  if (!programId.trim()) throw new AccessDenied();
  const client = await verifiedClient(bearer, deps);
  // Same identity-bound check as the course, rechecked on EVERY request.
  await requirePermission(client, "academy_can_access_program", { target_program: programId });
  if (!deps?.readManual) throw new AccessDenied();
  return deps.readManual(programId);
}

export type PaidInvitationRequest = {
  email: string;
  fullName: string;
  programId: string;
  paymentConfirmed: boolean;
};

export async function preparePaidInvitation(bearer: string | undefined, request: PaidInvitationRequest, deps?: ServerDependencies) {
  const client = await verifiedClient(bearer, deps);
  await requirePermission(client, "academy_is_admin");
  if (request.paymentConfirmed !== true || !request.fullName.trim() || !request.programId.trim()
    || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(request.email.trim())) throw new AccessDenied();
  // Preparation only: no accounts, tokens, mail, roles or enrollments are written.
  // Confirmation MUST come from an authenticated administrator, not the student.
  return {
    status: "prepared-not-sent" as const,
    email: request.email.trim(),
    fullName: request.fullName.trim(),
    programId: request.programId,
  };
}