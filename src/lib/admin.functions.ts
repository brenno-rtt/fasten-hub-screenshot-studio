import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const slot = z.object({ weekday: z.number().int().min(0).max(6), time: z.string().regex(/^\d{2}:\d{2}$/) });

export const inviteStudent = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) =>
    z
      .object({
        full_name: z.string().trim().min(2).max(120),
        email: z.string().trim().email().max(255),
        level: z.enum(["A1", "A2", "B1", "B2", "C1"]),
        schedule: z.array(slot).max(7),
        redirectTo: z.string().url(),
      })
      .parse(d),
  )
  .handler(async ({ data, context }) => {
    const { data: isAdmin } = await context.supabase.rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdmin) throw new Error("Apenas a professora pode cadastrar alunos.");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const email = data.email.toLowerCase();
    const { data: invited, error } = await supabaseAdmin.auth.admin.inviteUserByEmail(email, {
      redirectTo: data.redirectTo,
      data: { full_name: data.full_name },
    });
    if (error || !invited.user) {
      console.error("invite failed", error);
      return { ok: false as const, error: "Não foi possível enviar o convite. Verifique se o e-mail já está cadastrado." };
    }
    const uid = invited.user.id;
    await supabaseAdmin.from("user_roles").insert({ user_id: uid, role: "student" });
    const { data: st, error: sErr } = await supabaseAdmin
      .from("students")
      .insert({ user_id: uid, full_name: data.full_name, email, level: data.level, schedule: data.schedule })
      .select("id")
      .single();
    if (sErr || !st) {
      console.error(sErr);
      return { ok: false as const, error: "Convite enviado, mas houve erro ao salvar o aluno." };
    }
    await supabaseAdmin.from("student_grammar_levels").insert({ student_id: st.id, level: data.level });
    return { ok: true as const, id: st.id };
  });
