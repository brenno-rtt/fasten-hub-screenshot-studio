import { createFileRoute } from "@tanstack/react-router";
import { HomeworkSection } from "@/components/hub/HomeworkSection";
import { homeworkSearchSchema } from "@/lib/hub-search";

export const Route = createFileRoute("/_authenticated/app/homework")({
  head: () => ({
    meta: [
      { title: "Homework — FastEN Hub" },
      { name: "description", content: "Suas lições de casa e prazos." },
      { property: "og:title", content: "Homework — FastEN Hub" },
      { property: "og:description", content: "Suas lições de casa e prazos." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  validateSearch: homeworkSearchSchema,
  component: AppHomeworkPage,
});

function AppHomeworkPage() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  return <HomeworkSection search={search} onSearchChange={(next) => { void navigate({ to: ".", search: next }); }} />;
}
