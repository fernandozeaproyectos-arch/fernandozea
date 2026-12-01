export const ACADEMY_MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    type: "online",
    minutes: 60,
    continuousMxn: { personalized: 3990, group: 1490 },
    plans: [
      { mxn: [4000, 3950, 3950], usd: [245, 245, 245] },
      { mxn: [1490, 1450, 1450], usd: [95, 95, 95] },
    ],
  },
  {
    title: "Presencial",
    type: "inPerson",
    minutes: 75,
    continuousMxn: { personalized: 5790, group: 1990 },
    plans: [
      { mxn: [5800, 5800, 5800], usd: [365, 365, 365] },
      { mxn: [1990, 2000, 2000], usd: [130, 130, 130] },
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
