import { createFileRoute } from "@tanstack/react-router";
import { PaymentsSection } from "@/components/hub/PaymentsSection";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id/payments")({
  head: () => ({
    meta: [
      { title: "Pagamentos — FastEN Hub · Professora" },
      { name: "description", content: "Mensalidades, notas fiscais e contrato." },
      { property: "og:title", content: "Pagamentos — FastEN Hub · Professora" },
      { property: "og:description", content: "Mensalidades, notas fiscais e contrato." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PaymentsSection,
});
