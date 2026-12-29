// Browser-only: turns a practice take into 16 kHz mono WAV and measures pauses locally.
// The audio leaves the browser only for the analysis the student authorizes; it is never stored.

export const coachSampleRate = 16000;
export const coachMinSeconds = 5;
export const coachMaxSeconds = 180;
const frameSeconds = 0.05;
export const pauseSeconds = 0.6;
export const longPauseSeconds = 2;

export type PauseSummary = {
  durationSeconds: number;
  speakingSeconds: number;
  pauses: number;
  longPauses: number;
  longestPause: number;
};

export type PreparedAudio = PauseSummary & { wavBase64: string };

export class CoachAudioError extends Error {}

/** Detects pauses from frame energy with a threshold adapted to the room's noise floor. */
export function summarizePauses(samples: Float32Array, sampleRate: number): PauseSummary {
  const frame = Math.max(1, Math.round(sampleRate * frameSeconds));
  const energies: number[] = [];
  for (let start = 0; start + frame <= samples.length; start += frame) {
    let sum = 0;
    for (let index = start; index < start + frame; index++) sum += samples[index] * samples[index];
    energies.push(Math.sqrt(sum / frame));
  }
  const durationSeconds = samples.length / sampleRate;
  const sorted = [...energies].sort((a, b) => a - b);
  const floor = sorted[Math.floor(sorted.length * 0.1)] ?? 0;
  const peak = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
  const threshold = Math.max(0.006, floor * 2.5, floor + (peak - floor) * 0.12);
  const voiced = energies.map((energy) => energy > threshold);
  const first = voiced.indexOf(true);
  const last = voiced.lastIndexOf(true);
  if (first < 0)
    return { durationSeconds, speakingSeconds: 0, pauses: 0, longPauses: 0, longestPause: 0 };

  let pauses = 0;
  let longPauses = 0;
  let longestPause = 0;
  let silent = 0;
  for (let index = first; index <= last; index++) {
    if (!voiced[index]) {
      silent++;
      continue;
    }
    const length = silent * frameSeconds;
    if (length >= pauseSeconds) {
      pauses++;
      if (length >= longPauseSeconds) longPauses++;
      longestPause = Math.max(longestPause, length);
    }
    silent = 0;
  }
  return {
    durationSeconds,
    speakingSeconds: (last - first + 1) * frameSeconds,
    pauses,
    longPauses,
    longestPause: Math.round(longestPause * 10) / 10,
  };
}

export function encodeWav(samples: Float32Array, sampleRate: number): Uint8Array {
  const bytes = new Uint8Array(44 + samples.length * 2);
  const view = new DataView(bytes.buffer);
  const text = (offset: number, value: string) =>
    [...value].forEach((char, index) => view.setUint8(offset + index, char.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, 36 + samples.length * 2, true);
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
  view.setUint32(40, samples.length * 2, true);
  samples.forEach((sample, index) => {
    const clamped = Math.max(-1, Math.min(1, sample));
    view.setInt16(44 + index * 2, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
  });
  return bytes;
}

function toBase64(bytes: Uint8Array) {
  let binary = "";
  for (let index = 0; index < bytes.length; index += 0x8000)
    binary += String.fromCharCode(...bytes.subarray(index, index + 0x8000));
  return btoa(binary);
}

export async function prepareCoachAudio(take: Blob): Promise<PreparedAudio> {
  const AudioContextClass =
    window.AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass || typeof OfflineAudioContext === "undefined")
    throw new CoachAudioError(
      "Tu navegador no permite analizar audio. Prueba con Chrome, Edge o Safari actualizados.",
    );
  const context = new AudioContextClass();
  let decoded: AudioBuffer;
  try {
    decoded = await context.decodeAudioData(await take.arrayBuffer());
  } catch {
    throw new CoachAudioError(
      "No se pudo leer el audio de esta toma. Graba de nuevo con el micrófono activo.",
    );
  } finally {
    void context.close();
  }
  if (decoded.duration < coachMinSeconds)
    throw new CoachAudioError(`La toma debe durar al menos ${coachMinSeconds} segundos.`);
  if (decoded.duration > coachMaxSeconds + 1)
    throw new CoachAudioError("El Coach analiza tomas de hasta tres minutos.");
  // Rendering into a mono 16 kHz context downmixes and resamples in one pass.
  const offline = new OfflineAudioContext(
    1,
    Math.ceil(decoded.duration * coachSampleRate),
    coachSampleRate,
  );
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const summary = summarizePauses(samples, coachSampleRate);
  if (summary.speakingSeconds < 2)
    throw new CoachAudioError(
      "No se detectó voz en esta toma. Revisa que el micrófono esté activo.",
    );
  return { ...summary, wavBase64: toBase64(encodeWav(samples, coachSampleRate)) };
}

/**
 * The final exam: up to eight minutes, decoded and rendered at 8 kHz so a phone does not hold the
 * whole take at its original sample rate in memory.
 */
export async function prepareExamAudio(
  take: Blob,
  sampleRate: number,
  maxSeconds: number,
): Promise<PreparedAudio> {
  if (typeof OfflineAudioContext === "undefined")
    throw new CoachAudioError(
      "Tu navegador no permite analizar audio. Prueba con Chrome, Edge o Safari actualizados.",
    );
  let decoded: AudioBuffer;
  try {
    decoded = await new OfflineAudioContext(1, 1, sampleRate).decodeAudioData(
      await take.arrayBuffer(),
    );
  } catch {
    throw new CoachAudioError("No se pudo leer el audio de tu examen. Intenta de nuevo.");
  }
  if (decoded.duration < 60)
    throw new CoachAudioError("Tu examen debe durar al menos cuatro minutos.");
  if (decoded.duration > maxSeconds + 5)
    throw new CoachAudioError("Tu examen supera los ocho minutos.");
  const offline = new OfflineAudioContext(1, Math.ceil(decoded.duration * sampleRate), sampleRate);
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const summary = summarizePauses(samples, sampleRate);
  if (summary.speakingSeconds < 30)
    throw new CoachAudioError("No se detectó suficiente voz. Revisa que el micrófono esté activo.");
  return { ...summary, wavBase64: toBase64(encodeWav(samples, sampleRate)) };
}

/** One answer of the Simulador de Conversaciones: from one second to two minutes, 16 kHz mono. */
export async function prepareTurnAudio(take: Blob, maxSeconds: number): Promise<PreparedAudio> {
  if (typeof OfflineAudioContext === "undefined")
    throw new CoachAudioError(
      "Tu navegador no permite enviar audio. Prueba con Chrome, Edge o Safari actualizados.",
    );
  let decoded: AudioBuffer;
  try {
    decoded = await new OfflineAudioContext(1, 1, coachSampleRate).decodeAudioData(
      await take.arrayBuffer(),
    );
  } catch {
    throw new CoachAudioError(
      "No se pudo leer tu respuesta. Graba de nuevo con el micrófono activo.",
    );
  }
  if (decoded.duration < 1) throw new CoachAudioError("Tu respuesta fue demasiado corta.");
  if (decoded.duration > maxSeconds + 5)
    throw new CoachAudioError("Cada respuesta puede durar hasta dos minutos.");
  const offline = new OfflineAudioContext(
    1,
    Math.ceil(decoded.duration * coachSampleRate),
    coachSampleRate,
  );
  const source = offline.createBufferSource();
  source.buffer = decoded;
  source.connect(offline.destination);
  source.start();
  const samples = (await offline.startRendering()).getChannelData(0);
  const summary = summarizePauses(samples, coachSampleRate);
  if (summary.speakingSeconds < 0.8)
    throw new CoachAudioError("No se escuchó tu voz. Revisa que el micrófono esté activo.");
  return { ...summary, wavBase64: toBase64(encodeWav(samples, coachSampleRate)) };
}
