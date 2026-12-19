import { createFileRoute } from "@tanstack/react-router";
import { CoursePage, courseHead } from "@/components/site/CoursePage";
import { HABLA_CON_IMPACTO, breadcrumbLd, courseLd, faqLd } from "@/lib/academy-catalog";

export const Route = createFileRoute("/academia_/habla-con-impacto")({
  head: () =>
    courseHead(HABLA_CON_IMPACTO, [
      courseLd(HABLA_CON_IMPACTO),
      faqLd(HABLA_CON_IMPACTO.faqs),
      breadcrumbLd([
        { name: "Academia", path: "/academia" },
        { name: "Habla con Impacto", path: HABLA_CON_IMPACTO.path },
      ]),
    ]),
  component: () => <CoursePage course={HABLA_CON_IMPACTO} />,
});
