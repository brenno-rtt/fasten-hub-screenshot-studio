import { createFileRoute } from "@tanstack/react-router";
import { Journey } from "@/components/hub/Journey";

export const Route = createFileRoute("/_authenticated/app/journey")({
  head: () => ({
    meta: [
      { title: "My Journey — FastEN Hub" },
      { name: "description", content: "Sua trilha de aulas: semana, mês e ano." },
      { property: "og:title", content: "My Journey — FastEN Hub" },
      { property: "og:description", content: "Sua trilha de aulas: semana, mês e ano." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Journey,
});
