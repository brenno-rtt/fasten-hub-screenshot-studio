import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { LucideIcon } from "lucide-react";
import { LogOut } from "lucide-react";
import type { ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Logo } from "./Logo";

export type NavItem = { to: string; label: string; icon: LucideIcon; exact?: boolean; soon?: boolean; params?: Record<string, string> };

export function Shell({ nav, children, footer }: { nav: NavItem[]; children: ReactNode; footer?: ReactNode }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/", replace: true });
  }
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r bg-sidebar px-4 py-6 lg:flex">
        <Link to="/inicio" className="px-3"><Logo /></Link>
        <nav className="mt-10 flex flex-1 flex-col gap-1">
          {nav.map((n) =>
            n.soon ? (
              <span key={n.label} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground/70">
                <n.icon className="size-4" />
                {n.label}
                <span className="ml-auto rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-accent-foreground">em breve</span>
              </span>
            ) : (
              <Link
                key={n.to}
                to={n.to as "/"}
                params={n.params as never}
                activeOptions={{ exact: n.exact ?? false }}
                className="group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:font-medium data-[status=active]:text-foreground"
              >
                <n.icon className="size-4 group-data-[status=active]:text-primary" />
                {n.label}
              </Link>
            ),
          )}
        </nav>
        {footer}
        <button onClick={signOut} className="mt-4 flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted-foreground hover:bg-sidebar-accent hover:text-foreground">
          <LogOut className="size-4" /> Sair
        </button>
      </aside>
      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/90 px-4 py-3 backdrop-blur lg:hidden">
        <Logo />
        <button onClick={signOut} aria-label="Sair" className="rounded-md p-2 text-muted-foreground"><LogOut className="size-4" /></button>
      </header>
      <main className="pb-24 lg:pb-0 lg:pl-64">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-8 lg:py-10">{children}</div>
      </main>
      <nav className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t bg-card/95 px-1 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {nav.filter((n) => !n.soon).map((n) => (
          <Link
            key={n.to}
            to={n.to as "/"}
            params={n.params as never}
            activeOptions={{ exact: n.exact ?? false }}
            className="flex min-w-0 flex-1 flex-col items-center gap-1 py-2 text-[10px] text-muted-foreground data-[status=active]:text-primary"
          >
            <n.icon className="size-5" />
            <span className="truncate">{n.label}</span>
          </Link>
        ))}
      </nav>
    </div>
  );
}
