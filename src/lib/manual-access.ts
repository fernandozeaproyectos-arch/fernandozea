export const instructorOwnerId = "0fe00732-4140-4a58-8bc7-182b4500e47d";

export function canReadManual(kind: string, userId: string, roles: string[], enrolled: boolean) {
  if (kind === "instructor")
    return (
      userId === instructorOwnerId &&
      roles.some((role) => role === "admin" || role === "instructor")
    );
  return kind === "participant" && roles.includes("student") && enrolled;
}
