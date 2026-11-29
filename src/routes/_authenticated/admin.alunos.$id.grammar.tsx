import { createFileRoute } from "@tanstack/react-router";
import { GrammarSection } from "@/components/hub/GrammarSection";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id/grammar")({
  head: () => ({
    meta: [
      { title: "Grammar Review — FastEN Hub · Professora" },
      { name: "description", content: "Revisões de gramática por nível." },
      { property: "og:title", content: "Grammar Review — FastEN Hub · Professora" },
      { property: "og:description", content: "Revisões de gramática por nível." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GrammarSection,
});
