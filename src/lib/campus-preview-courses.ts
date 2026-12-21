// Browser-safe list of the courses an administrator can open in "Ver como estudiante".
export const previewCourseSlugs = [
  "certamen-de-belleza",
  "habla-con-impacto",
  "comunicacion-que-conecta",
  "el-arte-de-convencer",
  "comunica-como-lider",
  "comunicacion-que-vende",
] as const;
export type PreviewCourseSlug = (typeof previewCourseSlugs)[number];

export const previewCourseOptions: {
  slug: PreviewCourseSlug;
  label: string;
  /** False when its 12 classes are not written yet. */
  ready: boolean;
}[] = [
  {
    slug: "certamen-de-belleza",
    label: "La Voz de una Reina",
    ready: true,
  },
  { slug: "habla-con-impacto", label: "Habla con Impacto", ready: true },
  { slug: "comunicacion-que-conecta", label: "Conversaciones que Conectan", ready: true },
  { slug: "el-arte-de-convencer", label: "El Arte de Convencer", ready: true },
  { slug: "comunica-como-lider", label: "Comunica como Líder", ready: true },
  { slug: "comunicacion-que-vende", label: "Comunicación que Vende", ready: true },
];
