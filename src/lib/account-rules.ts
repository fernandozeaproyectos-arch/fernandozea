export function passwordLinkType(hash: string): "invite" | "recovery" | null {
  const type = new URLSearchParams(hash.replace(/^#/, "")).get("type");
  return type === "invite" || type === "recovery" ? type : null;
}

export function validNewPassword(password: string, confirmation: string) {
  return password.length >= 8 && password === confirmation;
}
