import { createFileRoute } from "@tanstack/react-router";
import { WordBank } from "@/components/hub/WordBank";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id/words")({
  head: () => ({
    meta: [
      { title: "Word Bank — FastEN Hub · Professora" },
      { name: "description", content: "Palavras novas aprendidas em cada aula, com revisão em flashcards." },
      { property: "og:title", content: "Word Bank — FastEN Hub · Professora" },
      { property: "og:description", content: "Palavras novas aprendidas em cada aula, com revisão em flashcards." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: WordBank,
});
