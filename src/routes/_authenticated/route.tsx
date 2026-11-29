import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/" });
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
    const isAdmin = (roles ?? []).some((r) => r.role === "admin");
    let ownStudentId: string | null = null;
    if (!isAdmin) {
      const { data: st } = await supabase.from("students").select("id").eq("user_id", data.user.id).maybeSingle();
      ownStudentId = st?.id ?? null;
    }
    return { user: { id: data.user.id, email: data.user.email ?? "" }, isAdmin, ownStudentId };
  },
  component: () => <Outlet />,
});
