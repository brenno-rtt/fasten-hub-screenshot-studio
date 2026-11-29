import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { BarChart3, BookOpen, Settings, Users } from "lucide-react";
import { Shell, type NavItem } from "@/components/hub/Shell";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (!context.isAdmin) throw redirect({ to: "/app" });
  },
  component: AdminLayout,
});

const nav: NavItem[] = [
  { to: "/admin", label: "Alunos", icon: Users },
  { to: "/admin/biblioteca", label: "Grammar Review", icon: BookOpen },
  { to: "/admin/configuracoes", label: "Configurações", icon: Settings },
  { to: "/admin/indicadores", label: "Indicadores", icon: BarChart3, soon: true },
];

function AdminLayout() {
  return (
    <Shell nav={nav} footer={<p className="px-3 text-xs text-muted-foreground">Painel da professora</p>}>
      <Outlet />
    </Shell>
  );
}
