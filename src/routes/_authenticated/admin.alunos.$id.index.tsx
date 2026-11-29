import { createFileRoute } from "@tanstack/react-router";
import { HomeSection } from "@/components/hub/HomeSection";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id/")({
  head: () => ({
    meta: [
      { title: "Início — FastEN Hub · Professora" },
      { name: "description", content: "Seu painel de boas-vindas no FastEN Hub." },
      { property: "og:title", content: "Início — FastEN Hub · Professora" },
      { property: "og:description", content: "Seu painel de boas-vindas no FastEN Hub." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomeSection,
});
