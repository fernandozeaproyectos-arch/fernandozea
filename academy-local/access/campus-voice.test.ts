import { expect, test } from "bun:test";
import {
  narrate,
  pcmToWav,
  voiceClipId,
  voiceOption,
  voiceRequestSchema,
} from "../../src/lib/campus-voice.server";

const mp3 = new Uint8Array(1024).fill(0xff).buffer;
const missing = () => new Response("", { status: 404 });

test("a stored clip is served without calling the AI voice", async () => {
  const calls: string[] = [];
  const result = await narrate("Hola", {
    storageKey: "service",
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async (path) => {
      calls.push(path);
      return path.endsWith("config.json")
        ? Response.json({ voice: "cedar" })
        : new Response(mp3, { status: 200 });
    },
    fetcher: async () => {
      throw new Error("must not generate");
    },
  });
  expect(result).toMatchObject({ ok: true, cached: true, voice: "cedar" });
  const id = await voiceClipId("Hola", voiceOption("cedar"));
  expect(calls[1]).toBe(`/storage/v1/object/authenticated/academy-private/voice/${id}.audio`);
});

test("a new clip uses the chosen voice once and is stored privately", async () => {
  const stored: { path: string; method?: string }[] = [];
  let request: Record<string, unknown> = {};
  const result = await narrate("Comunicar es como pasar un balón.", {
    storageKey: "service",
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async (path, _key, init) => {
      stored.push({ path, method: init?.method });
      return init?.method === "POST" ? new Response("{}") : missing();
    },
    fetcher: async (url, init) => {
      expect(String(url)).toBe("https://ai.gateway.lovable.dev/v1/audio/speech");
      request = JSON.parse(String(init?.body));
      return new Response(mp3, { status: 200, headers: { "Content-Type": "audio/mpeg" } });
    },
  });
  expect(result).toMatchObject({ ok: true, cached: false, voice: "marin", type: "audio/mpeg" });
  expect(request).toMatchObject({ model: "openai/gpt-4o-mini-tts", voice: "marin" });
  expect(String(request.instructions)).toContain("español de México");
  expect(stored.at(-1)).toMatchObject({ method: "POST" });
  expect(stored.at(-1)?.path).toMatch(/voice\/[0-9a-f]{64}\.audio$/);
});

test("a retired voice falls back to the Google voice instead of going silent", async () => {
  const models: string[] = [];
  const result = await narrate("Hola", {
    storageKey: null,
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async () => missing(),
    fetcher: async (_url, init) => {
      const body = JSON.parse(String(init?.body));
      models.push(body.model);
      if (body.model.startsWith("openai/")) return new Response("gone", { status: 410 });
      // Raw PCM is wrapped as WAV so the browser can play it.
      return new Response(new Uint8Array(4800), { headers: { "Content-Type": "audio/L16" } });
    },
  });
  expect(models).toEqual(["openai/gpt-4o-mini-tts", "google/gemini-2.5-pro-tts"]);
  expect(result).toMatchObject({ ok: true, voice: "sulafat", type: "audio/wav" });
});

test("voice requests accept narration, samples, a choice or settings only", () => {
  expect(voiceRequestSchema.safeParse({ text: "Hola" }).success).toBe(true);
  expect(voiceRequestSchema.safeParse({ sample: "cedar" }).success).toBe(true);
  expect(voiceRequestSchema.safeParse({ select: "otra" }).success).toBe(false);
  expect(voiceRequestSchema.safeParse({ text: "Hola", select: "cedar" }).success).toBe(false);
  expect(new Uint8Array(pcmToWav(new ArrayBuffer(10))).length).toBe(54);
});

test("the voice reports missing configuration and spent credits clearly", async () => {
  const deps = { storageKey: null, upstream: async () => missing() };
  expect(await narrate("Hola", { ...deps, bindings: {} })).toMatchObject({ error: "voice-config" });
  const credits = await narrate("Hola", {
    ...deps,
    bindings: { LOVABLE_API_KEY: "k" },
    fetcher: async () => new Response("", { status: 402 }),
  });
  expect(credits).toMatchObject({ ok: false, error: "voice-credits" });
});

test("a Google voice is retried with simpler requests and other Google models", async () => {
  const tries: Record<string, unknown>[] = [];
  const result = await narrate(
    "Hola",
    {
      storageKey: null,
      bindings: { LOVABLE_API_KEY: "k" },
      upstream: async () => missing(),
      fetcher: async (_url, init) => {
        const body = JSON.parse(String(init?.body));
        tries.push(body);
        return body.model === "google/gemini-3.1-flash-tts-preview" &&
          body.response_format === "wav"
          ? new Response(new Uint8Array(4800), { headers: { "Content-Type": "audio/wav" } })
          : new Response("bad request", { status: 400 });
      },
    },
    voiceOption("sulafat"),
  );
  expect(result).toMatchObject({ ok: true, voice: "sulafat" });
  expect(tries.length).toBe(5);
  expect(tries[0]).toMatchObject({ model: "google/gemini-2.5-pro-tts", voice: "Sulafat" });
});
