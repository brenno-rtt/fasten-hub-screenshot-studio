import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { BookOpen, ClipboardList, Home, Languages, Route as RouteIcon, Wallet } from "lucide-react";
import { HubProvider } from "@/components/hub/context";
import { Shell, type NavItem } from "@/components/hub/Shell";

export const Route = createFileRoute("/_authenticated/app")({
  beforeLoad: ({ context }) => {
    if (context.isAdmin) throw redirect({ to: "/admin" });
    return { studentId: context.ownStudentId };
  },
  component: StudentLayout,
});

const nav: NavItem[] = [
  { to: "/app", label: "Início", icon: Home, exact: true },
  { to: "/app/journey", label: "My Journey", icon: RouteIcon },
  { to: "/app/homework", label: "Homework", icon: ClipboardList },
  { to: "/app/words", label: "Word Bank", icon: Languages },
  { to: "/app/grammar", label: "Grammar", icon: BookOpen },
  { to: "/app/payments", label: "Pagamentos", icon: Wallet },
];

function StudentLayout() {
  const { studentId } = Route.useRouteContext();
  return (
    <Shell nav={nav}>
      {studentId ? (
        <HubProvider value={{ studentId, editable: false }}><Outlet /></HubProvider>
      ) : (
        <p className="text-muted-foreground">Sua conta ainda não está vinculada a um aluno. Fale com a sua professora.</p>
      )}
    </Shell>
  );
}
