// Server-only: narrates course text with a natural AI voice through the project's AI gateway.
// Each narrated block is generated once and kept in the private bucket
// (academy-private/voice/<sha256>.audio); later listeners get the stored audio, so a course costs
// its narration once. Only enrolled students and administrators can ask for audio; only
// administrators can try voices and choose the academy's voice (academy-private/voice/config.json).
import { z } from "zod";

const voiceEndpoint = "https://ai.gateway.lovable.dev/v1/audio/speech";
/** Bump to regenerate every stored clip after changing the voice direction. */
const styleVersion = "v2";

export const voiceInstructions = `Eres la voz de la Academia de Oratoria Fernando Zea.
Habla en español de México, con acento mexicano natural.
Tono muy cálido, amable y cercano, como cuando platicas con alguien que aprecias: sonríe al hablar.
Ritmo conversacional y fluido, nunca leído ni robótico: varía la entonación, haz pausas breves y
naturales entre ideas y enfatiza las palabras clave. Lee los ejemplos entre comillas con la
intención de quien los dice.`;

export const voiceOptions = [
  {
    id: "marin",
    label: "Marina",
    description: "Femenina, cálida y natural, al estilo de ChatGPT",
    model: "openai/gpt-4o-mini-tts",
    voice: "marin",
  },
  {
    id: "cedar",
    label: "Cedro",
    description: "Masculina, cálida y serena, al estilo de ChatGPT",
    model: "openai/gpt-4o-mini-tts",
    voice: "cedar",
  },
  {
    id: "sulafat",
    label: "Sulafat",
    description: "Femenina, cálida y expresiva (Google)",
    model: "google/gemini-2.5-pro-tts",
    voice: "Sulafat",
  },
  {
    id: "achird",
    label: "Achird",
    description: "Masculina, amigable y cercana (Google)",
    model: "google/gemini-2.5-pro-tts",
    voice: "Achird",
  },
  {
    id: "aoede",
    label: "Aoede",
    description: "Femenina, ligera y conversacional (Google)",
    model: "google/gemini-2.5-pro-tts",
    voice: "Aoede",
  },
  {
    id: "coral",
    label: "Coral",
    description: "La voz que probaste primero",
    model: "openai/gpt-4o-mini-tts",
    voice: "coral",
  },
] as const;
export type VoiceOption = (typeof voiceOptions)[number];
export type VoiceId = VoiceOption["id"];
export const defaultVoiceId: VoiceId = "marin";
/** Used when the chosen voice stops answering (for example, a retired model). */
const backupVoiceId: VoiceId = "sulafat";
export const sampleText =
  "Hola, te doy la bienvenida a la Academia de Oratoria Fernando Zea. Comunicar no es lo que dices: es lo que la otra persona entiende. ¿Empezamos?";

const voiceIds = voiceOptions.map(({ id }) => id) as [VoiceId, ...VoiceId[]];
export const voiceRequestSchema = z.union([
  z.object({ text: z.string().trim().min(1).max(1800) }).strict(),
  z.object({ sample: z.enum(voiceIds) }).strict(),
  z.object({ select: z.enum(voiceIds) }).strict(),
  z.object({ settings: z.literal(true) }).strict(),
]);

type Upstream = (path: string, key: string, init?: RequestInit) => Promise<Response>;
type Deps = {
  upstream: Upstream;
  storageKey: string | null;
  bindings: Record<string, unknown>;
  fetcher?: typeof fetch;
};
const auth = (key: string): Record<string, string> =>
  key.startsWith("sb_") ? {} : { Authorization: `Bearer ${key}` };
const configPath = "/storage/v1/object/academy-private/voice/config.json";

export function voiceOption(id: string | undefined): VoiceOption {
  return voiceOptions.find((option) => option.id === id) ?? voiceOptions[0];
}

export async function chosenVoice(deps: Deps): Promise<VoiceOption> {
  if (deps.storageKey) {
    const stored = await deps
      .upstream(configPath.replace("/object/", "/object/authenticated/"), deps.storageKey, {
        headers: auth(deps.storageKey),
        cache: "no-store",
      })
      .catch(() => null);
    if (stored?.ok) {
      const parsed = z
        .object({ voice: z.string() })
        .safeParse(await stored.json().catch(() => null));
      if (parsed.success) return voiceOption(parsed.data.voice);
    }
  }
  const configured = z.string().safeParse(deps.bindings.ACADEMY_VOICE);
  return voiceOption(configured.success ? configured.data : defaultVoiceId);
}

export async function chooseVoice(id: VoiceId, deps: Deps) {
  if (!deps.storageKey) return false;
  const response = await deps
    .upstream(configPath, deps.storageKey, {
      method: "POST",
      headers: { ...auth(deps.storageKey), "Content-Type": "application/json", "x-upsert": "true" },
      body: JSON.stringify({ voice: id, updated_at: new Date().toISOString() }),
    })
    .catch(() => null);
  return !!response?.ok;
}

export async function voiceClipId(
  text: string,
  option: Pick<VoiceOption, "model" | "voice">,
  instructions = voiceInstructions,
) {
  const bytes = new TextEncoder().encode(
    [option.model, option.voice, styleVersion, instructions, text].join("\n"),
  );
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

/** Raw 16-bit PCM (what some speech models return) gets a WAV header so browsers can play it. */
export function pcmToWav(pcm: ArrayBuffer, sampleRate = 24000) {
  const header = new ArrayBuffer(44);
  const view = new DataView(header);
  const text = (offset: number, value: string) =>
    [...value].forEach((char, i) => view.setUint8(offset + i, char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + pcm.byteLength, true);
  text(8, "WAVE");
  text(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  text(36, "data");
  view.setUint32(40, pcm.byteLength, true);
  const wav = new Uint8Array(44 + pcm.byteLength);
  wav.set(new Uint8Array(header), 0);
  wav.set(new Uint8Array(pcm), 44);
  return wav.buffer;
}

function audioType(bytes: ArrayBuffer, declared: string | null) {
  const head = new Uint8Array(bytes.slice(0, 4));
  const tag = String.fromCharCode(...head);
  if (tag === "RIFF") return "audio/wav";
  if (tag === "OggS") return "audio/ogg";
  if (tag.startsWith("ID3") || (head[0] === 0xff && (head[1] & 0xe0) === 0xe0)) return "audio/mpeg";
  if (declared && /pcm|l16/i.test(declared)) return "pcm";
  return declared?.startsWith("audio/") ? declared.split(";")[0] : "audio/mpeg";
}

export type VoiceResult =
  | { ok: true; audio: ArrayBuffer; type: string; cached: boolean; voice: VoiceId }
  | { ok: false; status: number; error: string };

async function generate(
  text: string,
  option: VoiceOption,
  deps: Deps,
  instructions = voiceInstructions,
): Promise<VoiceResult> {
  const fetcher = deps.fetcher ?? fetch;
  const id = await voiceClipId(text, option, instructions);
  const path = `/storage/v1/object/academy-private/voice/${id}.audio`;
  if (deps.storageKey) {
    const stored = await deps
      .upstream(path.replace("/object/", "/object/authenticated/"), deps.storageKey, {
        headers: auth(deps.storageKey),
      })
      .catch(() => null);
    if (stored?.ok) {
      const audio = await stored.arrayBuffer();
      return { ok: true, audio, type: audioType(audio, null), cached: true, voice: option.id };
    }
  }
  const key = z.string().min(1).safeParse(deps.bindings.LOVABLE_API_KEY);
  if (!key.success) return { ok: false, status: 503, error: "voice-config" };
  // Google voices may not accept every OpenAI field; try simpler requests before giving up.
  const google = option.model.startsWith("google/");
  const models = google
    ? [
        ...new Set([
          option.model,
          "google/gemini-3.1-flash-tts-preview",
          "google/gemini-2.5-flash-tts",
        ]),
      ]
    : [option.model];
  const shapes: Record<string, unknown>[] = google
    ? [
        { voice: option.voice, instructions, response_format: "mp3" },
        { voice: option.voice, response_format: "wav" },
        { voice: option.voice.toLowerCase() },
      ]
    : [{ voice: option.voice, instructions, response_format: "mp3" }];
  const variants = models.flatMap((model) => shapes.map((shape) => ({ model, ...shape })));
  let response: Response | null = null;
  for (const variant of variants) {
    try {
      response = await fetcher(voiceEndpoint, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${key.data}`,
          "Lovable-API-Key": key.data,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input: text, ...variant }),
        signal: AbortSignal.timeout(45000),
      });
    } catch {
      return { ok: false, status: 504, error: "voice-timeout" };
    }
    if (response.status === 429) return { ok: false, status: 429, error: "voice-busy" };
    if (response.status === 402) return { ok: false, status: 402, error: "voice-credits" };
    if (response.ok) break;
    console.error(
      "campus voice",
      option.model,
      JSON.stringify(Object.keys(variant)),
      response.status,
      (await response.text().catch(() => "")).slice(0, 300),
    );
  }
  if (!response?.ok) return { ok: false, status: 502, error: "voice-unavailable" };
  let audio = await response.arrayBuffer();
  if (audio.byteLength < 256) return { ok: false, status: 502, error: "voice-unavailable" };
  let type = audioType(audio, response.headers.get("content-type"));
  if (type === "pcm") {
    audio = pcmToWav(audio);
    type = "audio/wav";
  }
  if (deps.storageKey) {
    // Storing is best effort: the listener still gets the audio if the upload fails.
    await deps
      .upstream(path, deps.storageKey, {
        method: "POST",
        headers: { ...auth(deps.storageKey), "Content-Type": type, "x-upsert": "true" },
        body: audio.slice(0),
      })
      .catch(() => null);
  }
  return { ok: true, audio, type, cached: false, voice: option.id };
}

export async function narrate(
  text: string,
  deps: Deps,
  option?: VoiceOption,
  instructions?: string,
): Promise<VoiceResult> {
  const chosen = option ?? (await chosenVoice(deps));
  const result = await generate(text, chosen, deps, instructions);
  // A retired or failing model should not silence the course: try the backup voice once.
  if (!result.ok && !option && result.error === "voice-unavailable" && chosen.id !== backupVoiceId)
    return generate(text, voiceOption(backupVoiceId), deps);
  return result;
}
