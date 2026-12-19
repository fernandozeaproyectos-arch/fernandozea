import { createFileRoute } from "@tanstack/react-router";
import { CoursePage, courseHead } from "@/components/site/CoursePage";
import { CERTAMEN_DE_BELLEZA, breadcrumbLd, courseLd, faqLd } from "@/lib/academy-catalog";

export const Route = createFileRoute("/academia_/certamen-de-belleza")({
  head: () =>
    courseHead(CERTAMEN_DE_BELLEZA, [
      courseLd(CERTAMEN_DE_BELLEZA),
      faqLd(CERTAMEN_DE_BELLEZA.faqs),
      breadcrumbLd([
        { name: "Academia", path: "/academia" },
        { name: "Certamen de Belleza", path: CERTAMEN_DE_BELLEZA.path },
      ]),
    ]),
  component: () => <CoursePage course={CERTAMEN_DE_BELLEZA} />,
});
