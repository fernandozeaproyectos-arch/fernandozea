/**
 * Participaciones de Fernando Zea como especialista financiero en Telediario,
 * Multimedios Guadalajara (canal 6). Los videos y sus miniaturas viven en
 * public/press/multimedios/<slug>.mp4 y <slug>.webp.
 *
 * thumbAt: segundo del video del que se tomó la miniatura (para regenerarla).
 */
export type PressVideo = {
  slug: string;
  title: string;
  /** Fecha de transmisión, ISO (AAAA-MM-DD). */
  date: string;
  /** Duración en segundos. */
  seconds: number;
  thumbAt: number;
};

export const PRESS_VIDEOS_OUTLET = "Telediario · Multimedios Guadalajara";

export const PRESS_VIDEOS: readonly PressVideo[] = [
  {
    slug: "2024-04-30-finanzas-para-ninos",
    title: "Finanzas para niños",
    date: "2024-04-30",
    seconds: 329,
    thumbAt: 154,
  },
  {
    slug: "2024-04-02-monetizar-tus-proyectos",
    title: "Cómo monetizar tus proyectos",
    date: "2024-04-02",
    seconds: 468,
    thumbAt: 400,
  },
  {
    slug: "2024-03-05-gastos-innecesarios",
    title: "Gastos innecesarios",
    date: "2024-03-05",
    seconds: 436,
    thumbAt: 71.5,
  },
  {
    slug: "2024-02-22-presupuesto-familiar",
    title: "Presupuesto familiar",
    date: "2024-02-22",
    seconds: 426,
    thumbAt: 254,
  },
  {
    slug: "2024-02-08-precio-a-tu-talento",
    title: "Ponle precio a tu talento",
    date: "2024-02-08",
    seconds: 475,
    thumbAt: 436,
  },
  {
    slug: "2024-01-18-administrar-tu-dinero",
    title: "Aprende cómo administrar tu dinero",
    date: "2024-01-18",
    seconds: 244,
    thumbAt: 38,
  },
  {
    slug: "2023-10-19-finanzas-sanas",
    title: "Finanzas sanas",
    date: "2023-10-19",
    seconds: 452,
    thumbAt: 386,
  },
];

const MONTHS = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];

export function pressVideoDate(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export function pressVideoDuration(seconds: number): string {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** Duración ISO 8601 para datos estructurados (PT7M32S). */
export function pressVideoIsoDuration(seconds: number): string {
  return `PT${Math.floor(seconds / 60)}M${seconds % 60}S`;
}
