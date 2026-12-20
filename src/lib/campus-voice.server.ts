// Server-only: narrates course text with a natural AI voice through the project's AI gateway.
// Each narrated block is generated once and kept in the private bucket
// (academy-private/voice/<sha256>.mp3); later listeners get the stored audio, so a course costs
// its narration once. Only enrolled students and administrators can ask for audio.
import { z } from "zod";

export const voiceModel = "openai/gpt-4o-mini-tts";
export const defaultVoice = "coral";
const voiceEndpoint = "https://ai.gateway.lovable.dev/v1/audio/speech";
/** Bump to regenerate every stored clip after changing the voice direction. */
const styleVersion = "v1";
export const voiceInstructions = `Eres la voz de la Academia de Oratoria Fernando Zea.
Habla en español de México, con acento mexicano neutro y natural.
Tono cálido, seguro y cercano, como una maestra o un maestro que disfruta enseñar.
Ritmo ágil y conversacional, sin sonar leído: varía la entonación, haz pausas breves entre ideas
y enfatiza las palabras clave. Lee los ejemplos entre comillas con la intención de quien los dice.`;

export const voiceRequestSchema = z.object({
  text: z.string().trim().min(1).max(1800),
});

type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;
const auth = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };

export async function voiceClipId(text: string, voice: string) {
  const bytes = new TextEncoder().encode(
    [voiceModel, voice, styleVersion, voiceInstructions, text].join("\n"),
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export type VoiceResult =
  { ok: true; audio: ArrayBuffer; cached: boolean } | { ok: false; status: number; error: string };

export async function narrate(
  text: string,
  deps: {
    upstream: Upstream;
    storageKey: string | null;
    bindings: Record<string, unknown>;
    fetcher?: typeof fetch;
  },
): Promise<VoiceResult> {
  const fetcher = deps.fetcher ?? fetch;
  const configured = z.string().trim().min(1).max(40).safeParse(deps.bindings.ACADEMY_VOICE);
  const voice = configured.success ? configured.data : defaultVoice;
  const id = await voiceClipId(text, voice);
  const path = `/storage/v1/object/academy-private/voice/${id}.mp3`;
  if (deps.storageKey) {
    const stored = await deps
      .upstream(path.replace("/object/", "/object/authenticated/"), deps.storageKey, {
        headers: auth(deps.storageKey),
      })
      .catch(() => null);
    if (stored?.ok) return { ok: true, audio: await stored.arrayBuffer(), cached: true };
  }
  const key = z.string().min(1).safeParse(deps.bindings.LOVABLE_API_KEY);
  if (!key.success) return { ok: false, status: 503, error: "voice-config" };
  let response: Response;
  try {
    response = await fetcher(voiceEndpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${key.data}`,
        "Lovable-API-Key": key.data,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: voiceModel,
        input: text,
        voice,
        instructions: voiceInstructions,
        response_format: "mp3",
      }),
      signal: AbortSignal.timeout(45000),
    });
  } catch {
    return { ok: false, status: 504, error: "voice-timeout" };
  }
  if (response.status === 429) return { ok: false, status: 429, error: "voice-busy" };
  if (response.status === 402) return { ok: false, status: 402, error: "voice-credits" };
  if (!response.ok) {
    console.error(
      "campus voice",
      response.status,
      (await response.text().catch(() => "")).slice(0, 300),
    );
    return { ok: false, status: 502, error: "voice-unavailable" };
  }
  const audio = await response.arrayBuffer();
  if (audio.byteLength < 256) return { ok: false, status: 502, error: "voice-unavailable" };
  if (deps.storageKey) {
    // Storing is best effort: the listener still gets the audio if the upload fails.
    await deps
      .upstream(path, deps.storageKey, {
        method: "POST",
        headers: { ...auth(deps.storageKey), "Content-Type": "audio/mpeg", "x-upsert": "true" },
        body: audio.slice(0),
      })
      .catch(() => null);
  }
  return { ok: true, audio, cached: false };
}
