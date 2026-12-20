import { expect, test } from "bun:test";
import { narrate, voiceClipId, voiceModel } from "../../src/lib/campus-voice.server";

const mp3 = new Uint8Array(1024).fill(7).buffer;

test("a stored clip is served without calling the AI voice", async () => {
  const calls: string[] = [];
  const result = await narrate("Hola", {
    storageKey: "service",
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async (path) => {
      calls.push(path);
      return new Response(mp3, { status: 200 });
    },
    fetcher: async () => {
      throw new Error("must not generate");
    },
  });
  expect(result).toMatchObject({ ok: true, cached: true });
  const id = await voiceClipId("Hola", "coral");
  expect(calls[0]).toBe(`/storage/v1/object/authenticated/academy-private/voice/${id}.mp3`);
});

test("a new clip is generated with the natural voice once and stored privately", async () => {
  const stored: { path: string; method?: string }[] = [];
  let request: Record<string, unknown> = {};
  const result = await narrate("Comunicar es como pasar un balón.", {
    storageKey: "service",
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async (path, _key, init) => {
      stored.push({ path, method: init?.method });
      return init?.method === "POST" ? new Response("{}") : new Response("", { status: 404 });
    },
    fetcher: async (url, init) => {
      expect(String(url)).toBe("https://ai.gateway.lovable.dev/v1/audio/speech");
      request = JSON.parse(String(init?.body));
      return new Response(mp3, { status: 200, headers: { "Content-Type": "audio/mpeg" } });
    },
  });
  expect(result).toMatchObject({ ok: true, cached: false });
  expect(request).toMatchObject({ model: voiceModel, voice: "coral", response_format: "mp3" });
  expect(String(request.instructions)).toContain("español de México");
  expect(stored.at(-1)).toMatchObject({ method: "POST" });
  expect(stored.at(-1)?.path).toMatch(
    /^\/storage\/v1\/object\/academy-private\/voice\/[0-9a-f]{64}\.mp3$/,
  );
});

test("the voice reports missing configuration and spent credits clearly", async () => {
  const none = await narrate("Hola", {
    storageKey: null,
    bindings: {},
    upstream: async () => new Response(""),
  });
  expect(none).toMatchObject({ ok: false, error: "voice-config" });
  const credits = await narrate("Hola", {
    storageKey: null,
    bindings: { LOVABLE_API_KEY: "k" },
    upstream: async () => new Response(""),
    fetcher: async () => new Response("", { status: 402 }),
  });
  expect(credits).toMatchObject({ ok: false, error: "voice-credits" });
});
