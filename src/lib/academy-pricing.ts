export const ACADEMY_MODALITIES = [
  {
    title: "Online en vivo — Zoom",
    type: "online",
    minutes: 60,
    continuousMxn: { personalized: 4788, group: 1788 },
    plans: [
      { mxn: [4800, 4740, 4740], usd: [294, 294, 294] },
      { mxn: [1788, 1740, 1740], usd: [114, 114, 114] },
    ],
  },
  {
    title: "Presencial",
    type: "inPerson",
    minutes: 75,
    continuousMxn: { personalized: 6948, group: 2388 },
    plans: [
      { mxn: [6960, 6960, 6960], usd: [438, 438, 438] },
      { mxn: [2388, 2400, 2400], usd: [156, 156, 156] },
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
