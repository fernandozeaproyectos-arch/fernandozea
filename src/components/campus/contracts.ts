// The contract carries form input, never provider tokens or persisted credentials.
export type Credentials = { email: string; password: string };
export type AccessResult = { status: "accepted" | "denied" | "unavailable" };
export type SignIn = (credentials: Credentials) => Promise<AccessResult>;

export function validCredentials({ email, password }: Credentials): boolean {
  // Never trim or transform passwords: existing provider credentials are exact.
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && password.length > 0;
}

export async function submitAccess(
  credentials: Credentials,
  signIn?: SignIn,
): Promise<AccessResult> {
  if (!validCredentials(credentials)) return { status: "denied" };
  if (!signIn) return { status: "unavailable" };
  try {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        signIn({ email: credentials.email.trim(), password: credentials.password }),
        new Promise<AccessResult>((resolve) => {
          timer = setTimeout(() => resolve({ status: "unavailable" }), 12000);
        }),
      ]);
    } finally {
      clearTimeout(timer);
    }
  } catch {
    // Do not expose provider errors, email existence, credentials or tokens.
    return { status: "unavailable" };
  }
}
