export const participantProfileUnit = "perfil-participante";
const originalProfileVersion = "c683b51a4c9fd965";

export const participantFields = [
  { key: "nombre", label: "Nombre y apellidos", oldIndex: 1 },
  { key: "nombre-preferido", label: "¿Cómo te gusta que te llamen?", oldIndex: 2 },
  { key: "edad", label: "Edad (años)", oldIndex: 3 },
  { key: "certamen", label: "Certamen para el que te preparas", oldIndex: 4, pageant: true },
  { key: "estudios", label: "Estudios o último grado de estudios", oldIndex: 5 },
  { key: "ocupacion", label: "¿A qué te dedicas actualmente?", oldIndex: 6 },
  { key: "meta-profesional", label: "¿A qué te gustaría dedicarte profesionalmente?", oldIndex: 7 },
  { key: "experiencia-certamen", label: "Experiencia en certámenes", oldIndex: 11, pageant: true },
  {
    key: "experiencia-oratoria",
    label: "Experiencia o temas a reforzar en oratoria",
    oldIndex: 14,
  },
] as const;

export type SavedAnswer = {
  unit_id: string;
  field_key: string;
  value: string;
  updated_at: string;
};

export function readParticipantProfile(values: Record<string, string>, fullName = "") {
  return Object.fromEntries(
    participantFields.map(({ key, oldIndex }) => [
      key,
      values[`${participantProfileUnit}:${key}`] ??
        values[`intro-2:${originalProfileVersion}:${oldIndex}`] ??
        values[`intro-2:b${oldIndex}`] ??
        (key === "nombre" ? fullName : ""),
    ]),
  );
}

export function previousProfileLabel(unit: string, field: string) {
  if (unit !== "intro-2") return undefined;
  const key = field.startsWith(`${originalProfileVersion}:`)
    ? field.slice(originalProfileVersion.length + 1)
    : /^b\d+$/.test(field)
      ? field.slice(1)
      : "";
  return participantFields.find(({ oldIndex }) => key === String(oldIndex))?.label;
}
