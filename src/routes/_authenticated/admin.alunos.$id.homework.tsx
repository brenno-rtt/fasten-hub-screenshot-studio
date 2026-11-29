import { createFileRoute } from "@tanstack/react-router";
import { HomeworkSection } from "@/components/hub/HomeworkSection";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id/homework")({
  head: () => ({
    meta: [
      { title: "Homework — FastEN Hub · Professora" },
      { name: "description", content: "Suas lições de casa e prazos." },
      { property: "og:title", content: "Homework — FastEN Hub · Professora" },
      { property: "og:description", content: "Suas lições de casa e prazos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeworkSection,
});
