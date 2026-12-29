/**
 * Precios de la Academia. Única fuente para la página de la Academia, las páginas de curso,
 * los datos estructurados y llms.txt.
 *
 * Reglas de pago:
 *  - Zoom (autodidacta y mentoría): 2 pagos, antes de la clase 1 y antes de la clase 6.
 *  - Presencial: 3 pagos, antes de las clases 1, 4 y 8.
 *  - Presencial solo en la Zona Providencia de Guadalajara, Jalisco, México.
 *  - Cursos personalizados: no hay grupos abiertos. Quien forma su propio grupo cerrado obtiene
 *    descuento por persona sobre el personalizado: 2 personas 30 %, de 3 a 6 personas 50 %.
 *  - Autodidacta: $6,490 MXN, con tres sesiones individuales en vivo (clases 1, 6 y 12).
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
      "Avanzas a tu ritmo en el campus y en las clases 1, 6 y 12 tienes una sesión individual en vivo por Zoom con tu maestro para presentar tu discurso y recibir evaluación y guía.",
    minutes: 60,
    liveClasses: "3 sesiones individuales en vivo (1, 6 y 12)",
    plans: [
      {
        id: "autodidacta",
        title: "Autodidacta",
        participants: "Campus + sesiones individuales en las clases 1, 6 y 12",
        payments: payments(ZOOM_CLASSES, [3245, 3245], [212, 212]),
      },
    ],
  },
  {
    id: "zoom",
    title: "Mentoría personalizada — Zoom",
    summary:
      "Las 12 clases en vivo por Zoom, personalizadas: práctica guiada y retroalimentación en cada sesión.",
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
        id: "pair",
        title: "En pareja",
        participants: "2 personas · precio por persona, 30 % menos",
        payments: payments(ZOOM_CLASSES, [5740, 5740], [355, 355]),
      },
      {
        id: "closed-group",
        title: "Tu propio grupo",
        participants: "3 a 6 personas · precio por persona, 50 % menos",
        payments: payments(ZOOM_CLASSES, [4100, 4100], [253, 253]),
      },
    ],
  },
  {
    id: "presencial",
    title: "Mentoría personalizada — Presencial (Guadalajara, Zona Providencia)",
    summary:
      "Las 12 clases en vivo y en persona en la Zona Providencia de Guadalajara, Jalisco, México, personalizadas: práctica guiada y retroalimentación.",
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
        id: "pair",
        title: "En pareja",
        participants: "2 personas · precio por persona, 30 % menos",
        payments: payments(IN_PERSON_CLASSES, [5600, 5590, 5590], [353, 353, 353]),
      },
      {
        id: "closed-group",
        title: "Tu propio grupo",
        participants: "3 a 6 personas · precio por persona, 50 % menos",
        payments: payments(IN_PERSON_CLASSES, [3995, 3995, 3995], [252, 252, 252]),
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
export const AUTODIDACTA_USD = planTotal(AUTODIDACTA_PLAN, "usd");
/** Mentoría personalizada 1 a 1 por Zoom: la referencia "desde" de la mentoría. */
export const ZOOM_PERSONAL_PLAN = COURSE_MODALITIES[1].plans[0];
export const ZOOM_PERSONAL_MXN = planTotal(ZOOM_PERSONAL_PLAN, "mxn");
export const ZOOM_PERSONAL_USD = planTotal(ZOOM_PERSONAL_PLAN, "usd");
/** Mentoría por Zoom en grupo propio de 3 a 6: el precio por persona más bajo de la mentoría. */
export const ZOOM_GROUP_FROM_PLAN = COURSE_MODALITIES[1].plans[2];
export const IN_PERSON_PERSONAL_PLAN = COURSE_MODALITIES[2].plans[0];
export const IN_PERSON_PAIR_PLAN = COURSE_MODALITIES[2].plans[1];
export const IN_PERSON_GROUP_PLAN = COURSE_MODALITIES[2].plans[2];
export const ZOOM_GROUP_FROM_MXN = planTotal(ZOOM_GROUP_FROM_PLAN, "mxn");
export const ZOOM_GROUP_FROM_USD = planTotal(ZOOM_GROUP_FROM_PLAN, "usd");
/** Descuentos por persona al formar un grupo cerrado (sobre el personalizado). */
export const GROUP_DISCOUNTS = [
  { people: "2 personas", percent: 30 },
  { people: "3 a 6 personas", percent: 50 },
] as const;
export const GROUP_DISCOUNT_NOTE =
  "¿Vienen en grupo? Si se inscriben juntas 2 personas, cada una paga 30 % menos; de 3 a 6 personas, 50 % menos. Toman las clases juntas, en el horario que acuerden. Más de 6 personas o empresas: cotización especial.";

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
    mxn: { personalized: 6090 },
    usd: { personalized: 376 },
  },
  {
    title: "Presencial · Guadalajara, Zona Providencia",
    type: "inPerson",
    minutes: 75,
    mxn: { personalized: 8790 },
    usd: { personalized: 554 },
  },
] as const;

export const FORMATS = [
  { id: "personalized", title: "Personalizado", participants: "1 a 1" },
] as const;
export const CONTINUOUS_FORMATS = FORMATS;

const mxnFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const usdFormat = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/** Sesión individual adicional para la modalidad autodidacta (60 min por Zoom). */
export const EXTRA_SESSION = { mxn: 1500, usd: 99 } as const;

/** Fecha hasta la que están vigentes los precios publicados (ISO, para datos estructurados). */
export const PRICES_VALID_UNTIL = "2027-02-28";
/** Texto de vigencia, visible junto a cada tabla de precios. */
export const PRICE_VALIDITY_NOTE =
  "Precios en pesos más IVA, vigentes hasta el 28 de febrero de 2027.";

/** $6,490 · US$212.00 (los dólares siempre con dos decimales). */
export function paymentAmount(amount: number, currency: "mxn" | "usd") {
  return currency === "usd" ? `US$${usdFormat.format(amount)}` : `$${mxnFormat.format(amount)}`;
}

/** "$6,490 MXN · US$424.00": el precio en las dos monedas, para textos breves. */
export function bothCurrencies(mxn: number, usd: number) {
  return `${paymentAmount(mxn, "mxn")} MXN · ${paymentAmount(usd, "usd")}`;
}

/** "antes de las clases 1 y 6" */
export function paymentSchedule(plan: CoursePlan) {
  const classes = plan.payments.map(({ beforeClass }) => beforeClass);
  return `antes de ${classes.length > 1 ? "las clases" : "la clase"} ${new Intl.ListFormat("es-MX").format(classes.map(String))}`;
}
