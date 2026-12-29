/**
 * Precios de la Academia. Única fuente para la página de la Academia, las páginas de curso,
 * los datos estructurados y llms.txt.
 *
 * Reglas de pago:
 *  - Zoom (autodidacta y mentoría): 2 pagos, antes de la clase 1 y antes de la clase 6.
 *  - Presencial: 3 pagos, antes de las clases 1, 4 y 8.
 *  - Presencial solo en Guadalajara, Jalisco, México.
 *  - Autodidacta: 20 % menos que el Zoom semipersonalizado ($6,050 → $4,840 MXN).
 *  - Vigencia: PRICES_VALID_UNTIL. Al cambiar precios, actualizar también esa fecha.
 *  - Dólares: tarifas propias, redondeadas hacia arriba a dólares enteros porque cubren la
 *    comisión que se cobra a la Academia al recibir pagos en dólares (PayPal o ARQ).
 */

export type Payment = { mxn: number; usd: number; beforeClass: number };
export type CoursePlan = {
  id: string;
  title: string;
  participants: string;
  payments: Payment[];
};
export type CourseModality = {
  id: "autodidacta" | "zoom" | "presencial";
  title: string;
  /** Cómo se imparte, en una línea. */
  summary: string;
  minutes: number;
  liveClasses: string;
  plans: CoursePlan[];
};

const ZOOM_CLASSES = [1, 6];
const IN_PERSON_CLASSES = [1, 4, 8];

function payments(classes: number[], mxn: number[], usd: number[]): Payment[] {
  return classes.map((beforeClass, index) => ({ beforeClass, mxn: mxn[index], usd: usd[index] }));
}

export const AUTODIDACTA_LIVE_CLASSES = [1, 6, 12];

export const COURSE_MODALITIES: CourseModality[] = [
  {
    id: "autodidacta",
    title: "Autodidacta con clases en vivo",
    summary:
      "Avanzas a tu ritmo en el campus y en las clases 1, 6 y 12 te conectas en vivo por Zoom para presentar tu discurso y recibir evaluación y guía.",
    minutes: 60,
    liveClasses: "3 clases en vivo (1, 6 y 12)",
    plans: [
      {
        id: "autodidacta",
        title: "Autodidacta",
        participants: "Campus + clases 1, 6 y 12 en vivo",
        payments: payments(ZOOM_CLASSES, [2420, 2420], [158, 158]),
      },
    ],
  },
  {
    id: "zoom",
    title: "Mentoría en vivo — Zoom",
    summary:
      "Las 12 clases en vivo por Zoom, con práctica guiada y retroalimentación en cada sesión.",
    minutes: 60,
    liveClasses: "12 clases en vivo",
    plans: [
      {
        id: "personalized",
        title: "Personalizado",
        participants: "1 a 1",
        payments: payments(ZOOM_CLASSES, [8200, 8200], [506, 506]),
      },
      {
        id: "group",
        title: "Semipersonalizado",
        participants: "4 a 10 participantes",
        payments: payments(ZOOM_CLASSES, [3025, 3025], [197, 197]),
      },
    ],
  },
  {
    id: "presencial",
    title: "Mentoría en vivo — Presencial (Guadalajara)",
    summary:
      "Las 12 clases en vivo y en persona en Guadalajara, Jalisco, México, con práctica guiada y retroalimentación.",
    minutes: 75,
    liveClasses: "12 clases en vivo",
    plans: [
      {
        id: "personalized",
        title: "Personalizado",
        participants: "1 a 1",
        payments: payments(IN_PERSON_CLASSES, [7990, 7990, 7990], [503, 503, 503]),
      },
      {
        id: "group",
        title: "Semipersonalizado",
        participants: "4 a 10 participantes",
        payments: payments(IN_PERSON_CLASSES, [2750, 2750, 2750], [180, 180, 180]),
      },
    ],
  },
];

export function planTotal(plan: CoursePlan, currency: "mxn" | "usd") {
  return (
    Math.round(plan.payments.reduce((total, payment) => total + payment[currency], 0) * 100) / 100
  );
}

export const AUTODIDACTA_PLAN = COURSE_MODALITIES[0].plans[0];
export const AUTODIDACTA_MXN = planTotal(AUTODIDACTA_PLAN, "mxn");
export const ZOOM_GROUP_PLAN = COURSE_MODALITIES[1].plans[1];
export const ZOOM_GROUP_COURSE_MXN = planTotal(ZOOM_GROUP_PLAN, "mxn");
export const AUTODIDACTA_USD = planTotal(AUTODIDACTA_PLAN, "usd");
export const ZOOM_GROUP_COURSE_USD = planTotal(ZOOM_GROUP_PLAN, "usd");

/**
 * Entrenamiento Continuo · Club de Oratoria (mensualidad, 4 clases, abierto al público).
 * Regla: el precio por clase es alrededor de 10 % mayor que en el curso equivalente,
 * para que el curso completo siempre sea la opción con mejor precio por clase.
 * Dólares: misma relación peso-dólar que el curso equivalente, redondeada hacia arriba.
 */
export const CONTINUOUS_MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    type: "online",
    minutes: 60,
    mxn: { personalized: 6090, group: 2190 },
    usd: { personalized: 376, group: 143 },
  },
  {
    title: "Presencial · Guadalajara",
    type: "inPerson",
    minutes: 75,
    mxn: { personalized: 8790, group: 3090 },
    usd: { personalized: 554, group: 203 },
  },
] as const;

export const FORMATS = [
  { id: "personalized", title: "Personalizado", participants: "1 a 1" },
  { id: "group", title: "Semipersonalizado", participants: "4 a 10 participantes" },
] as const;
export const CONTINUOUS_FORMATS = [...FORMATS].reverse();

const mxnFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const usdFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Fecha hasta la que están vigentes los precios publicados (ISO, para datos estructurados). */
export const PRICES_VALID_UNTIL = "2027-02-28";
/** Texto de vigencia, visible junto a cada tabla de precios. */
export const PRICE_VALIDITY_NOTE = "Precios vigentes hasta el 28 de febrero de 2027.";

/** $4,840 · US$158.00 (los dólares siempre con dos decimales). */
export function paymentAmount(amount: number, currency: "mxn" | "usd") {
  return currency === "usd" ? `US$${usdFormat.format(amount)}` : `$${mxnFormat.format(amount)}`;
}

/** "$4,840 MXN · US$316.00": el precio en las dos monedas, para textos breves. */
export function bothCurrencies(mxn: number, usd: number) {
  return `${paymentAmount(mxn, "mxn")} MXN · ${paymentAmount(usd, "usd")}`;
}

/** "antes de las clases 1 y 6" */
export function paymentSchedule(plan: CoursePlan) {
  const classes = plan.payments.map(({ beforeClass }) => beforeClass);
  return `antes de ${classes.length > 1 ? "las clases" : "la clase"} ${new Intl.ListFormat("es-MX").format(classes.map(String))}`;
}
