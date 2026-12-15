export const ACADEMY_MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    type: "online",
    minutes: 60,
    continuousMxn: { personalized: 4990, group: 1860 },
    plans: [
      { mxn: [5000, 4950, 4950], usd: [306.25, 306.25, 306.25] },
      { mxn: [1870, 1810, 1810], usd: [118.75, 118.75, 118.75] },
    ],
  },
  {
    title: "Presencial",
    type: "inPerson",
    minutes: 75,
    continuousMxn: { personalized: 7240, group: 2490 },
    plans: [
      { mxn: [7250, 7250, 7250], usd: [456.25, 456.25, 456.25] },
      { mxn: [2490, 2500, 2500], usd: [162.5, 162.5, 162.5] },
    ],
  },
];

export const FORMATS = [
  { id: "personalized", title: "Personalizado", participants: "1 a 1" },
  { id: "group", title: "Semipersonalizado", participants: "4 a 10 participantes" },
] as const;
export const CONTINUOUS_FORMATS = [...FORMATS].reverse();
export const ZOOM_GROUP_COURSE_PAYMENTS_MXN = ACADEMY_MODALITIES[0].plans[1].mxn;
export const ZOOM_GROUP_COURSE_MXN = ZOOM_GROUP_COURSE_PAYMENTS_MXN.reduce(
  (total, payment) => total + payment,
  0,
);
export const PAYMENT_CLASSES = [1, 4, 8];
const numberFormat = new Intl.NumberFormat("en-US");

export function paymentAmount(amount: number, currency: "mxn" | "usd") {
  return `${currency === "usd" ? "US$" : "$"}${numberFormat.format(amount)}`;
}
