export const maxRecordingSeconds = 180;
export const maxRecordingBytes = 150_000_000;

const extensionByType: Readonly<Record<string, string>> = {
  "video/quicktime": "mov",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

export function recordingExtension(type: string) {
  return extensionByType[type] ?? "mp4";
}

export function nativeRecordingType(type: string, name: string): string | undefined {
  const mime = type.toLowerCase().split(";")[0];
  if (Object.hasOwn(extensionByType, mime)) return mime;
  if (["video/x-quicktime", "application/quicktime", "video/mov"].includes(mime))
    return "video/quicktime";
  if (mime && mime !== "application/octet-stream") return undefined;
  const extension = name.split(".").pop()?.toLowerCase();
  return Object.entries(extensionByType).find(([, value]) => value === extension)?.[0];
}

export function usesNativeVideoCamera(userAgent: string, touchPoints: number) {
  return (
    /Android|iPhone|iPad|iPod/i.test(userAgent) ||
    (userAgent.includes("Macintosh") && touchPoints > 1)
  );
}

export function clock(seconds: number) {
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}
