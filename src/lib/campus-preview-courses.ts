// Browser-safe list of the courses an administrator can open in "Ver como estudiante".
export const previewCourseSlugs = [
  "certamen-de-belleza",
  "certamen-nuevo",
  "habla-con-impacto",
  "comunicacion-que-conecta",
  "el-arte-de-convencer",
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
    label: "Curso Especializado en Certámenes de Belleza",
    ready: true,
  },
  {
    slug: "certamen-nuevo",
    label: "Certámenes de Belleza · versión nueva (aún sin publicar)",
    ready: true,
  },
  { slug: "habla-con-impacto", label: "Habla con Impacto", ready: true },
  { slug: "comunicacion-que-conecta", label: "Comunicación que Conecta", ready: true },
  { slug: "el-arte-de-convencer", label: "El Arte de Convencer", ready: true },
];
