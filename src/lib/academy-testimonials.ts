/**
 * Testimonios en video de la Academia.
 *
 * Para agregar uno nuevo:
 *  1. Sube el video y su portada a public/academia/testimonios/<id>.mp4 y <id>.webp, en el
 *     formato común:
 *       ffmpeg -i original.mp4 -vf "scale=576:1024:force_original_aspect_ratio=increase,crop=576:1024,fps=30,format=yuv420p" \
 *         -c:v libx264 -profile:v high -preset slow -crf 26 -af "loudnorm=I=-16:TP=-1.5:LRA=11" \
 *         -c:a aac -b:a 128k -ar 48000 -ac 2 -movflags +faststart -map_metadata -1 <id>.mp4
 *       ffmpeg -ss 1 -i <id>.mp4 -frames:v 1 -c:v libwebp -quality 78 <id>.webp
 *  2. Guarda los subtítulos en src/content/testimonios/<id>.vtt (WebVTT, en español).
 *  3. Agrega una línea a TESTIMONIALS con el mismo <id>.
 * Los subtítulos se usan en el reproductor y como transcripción legible para buscadores e IA.
 */
import { siteUrl } from "./public-seo";
import { academyName } from "./academy-courses";

const captionText = import.meta.glob<string>("../content/testimonios/*.vtt", {
  query: "?raw",
  import: "default",
  eager: true,
});
const captionUrl = import.meta.glob<string>("../content/testimonios/*.vtt", {
  query: "?url",
  import: "default",
  eager: true,
});

type TestimonialEntry = {
  id: string;
  title: string;
  /** Fecha de publicación (AAAA-MM-DD). */
  uploadDate: string;
  /** El video ya trae subtítulos incrustados: la pista queda disponible pero apagada. */
  burnedCaptions?: boolean;
};

// Formato uniforme de cada video: vertical 576×1024, H.264 a 30 cps, audio AAC normalizado
// (-16 LUFS), portada .webp del segundo 1 y subtítulos WebVTT de hasta dos líneas.
const TESTIMONIALS: TestimonialEntry[] = [
  { id: "testimonio-8", title: "La comunicación como marca personal", uploadDate: "2026-12-29" },
  {
    id: "testimonio-7",
    title: "Comunicar ideas y transmitir seguridad",
    uploadDate: "2026-12-19",
    burnedCaptions: true,
  },
  { id: "testimonio-2", title: "Seguridad y autenticidad al comunicar", uploadDate: "2026-11-30" },
  { id: "testimonio-4", title: "Más asertividad para conectar", uploadDate: "2026-12-19" },
  { id: "testimonio-6", title: "Perder el miedo a hablar en público", uploadDate: "2026-12-19" },
  { id: "testimonio-5", title: "Una ayuda en todos los aspectos", uploadDate: "2026-12-19" },
  { id: "testimonio-3", title: "Más confianza frente al público", uploadDate: "2026-11-30" },
  { id: "testimonio-1", title: "Mejorar la forma de expresarse", uploadDate: "2026-11-30" },
];

/** Convierte un WebVTT en texto corrido, sin tiempos ni encabezados. */
export function vttToText(vtt: string) {
  return vtt
    .replace(/\r/g, "")
    .split(/\n{2,}/)
    .map((block) =>
      block
        .split("\n")
        .filter((line) => line && !line.includes("-->") && !/^(WEBVTT|NOTE|\d+$)/.test(line))
        .join(" "),
    )
    .filter(Boolean)
    .join(" ")
    .replace(/<[^>]+>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function vttSeconds(vtt: string) {
  const ends = [...vtt.matchAll(/--> (\d+):(\d+):(\d+)\.(\d+)/g)];
  const last = ends.at(-1);
  if (!last) return 0;
  return Math.ceil(
    Number(last[1]) * 3600 + Number(last[2]) * 60 + Number(last[3]) + Number(last[4]) / 1000,
  );
}

export const academyTestimonials = TESTIMONIALS.map((entry) => {
  const key = `../content/testimonios/${entry.id}.vtt`;
  const vtt = captionText[key] ?? "";
  const asset = `/academia/testimonios/${entry.id}`;
  return {
    ...entry,
    video: `${asset}.mp4`,
    poster: `${asset}.webp`,
    captions: captionUrl[key],
    transcript: vttToText(vtt),
    seconds: vttSeconds(vtt),
  };
});

export type AcademyTestimonial = (typeof academyTestimonials)[number];

export function testimonialSchema(item: AcademyTestimonial) {
  return {
    "@type": "VideoObject",
    "@id": `${siteUrl}/academia#${item.id}`,
    name: `Testimonio: ${item.title}`,
    description: `Testimonio sobre las clases de la ${academyName}: ${item.title.toLowerCase()}.`,
    thumbnailUrl: siteUrl + item.poster,
    contentUrl: siteUrl + item.video,
    uploadDate: item.uploadDate,
    duration: `PT${item.seconds}S`,
    width: 576,
    height: 1024,
    inLanguage: "es",
    transcript: item.transcript,
  };
}
