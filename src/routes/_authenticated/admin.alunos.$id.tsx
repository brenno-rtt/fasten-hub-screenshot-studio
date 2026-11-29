import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, Pencil } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { HubProvider } from "@/components/hub/context";
import { StudentForm, type StudentFormValue } from "@/components/hub/StudentForm";
import { check, useAction } from "@/components/hub/actions";
import { studentQuery, type Student } from "@/lib/hub-data";
import { WEEKDAYS_SHORT } from "@/lib/hub-rules";

export const Route = createFileRoute("/_authenticated/admin/alunos/$id")({
  loader: ({ context, params }) => context.queryClient.ensureQueryData(studentQuery(params.id)),
  component: StudentAdminLayout,
  errorComponent: () => <p className="text-muted-foreground">Não foi possível carregar este aluno.</p>,
  notFoundComponent: () => <p className="text-muted-foreground">Aluno não encontrado.</p>,
});

const tabs = [
  { to: "/admin/alunos/$id", label: "Início", exact: true },
  { to: "/admin/alunos/$id/journey", label: "My Journey" },
  { to: "/admin/alunos/$id/homework", label: "Homework" },
  { to: "/admin/alunos/$id/words", label: "Word Bank" },
  { to: "/admin/alunos/$id/grammar", label: "Grammar" },
  { to: "/admin/alunos/$id/payments", label: "Pagamentos" },
] as const;

function StudentAdminLayout() {
  const { id } = Route.useParams();
  const { data: s } = useSuspenseQuery(studentQuery(id));
  const [edit, setEdit] = useState(false);
  return (
    <div>
      <Link to="/admin" className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="size-4" /> Alunos</Link>
      <div className="card-soft mb-6 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-5">
        <div className="min-w-0">
          <p className="truncate font-display text-2xl">{s.full_name}</p>
          <p className="truncate text-sm text-muted-foreground">
            Nível {s.level} · {s.schedule.map((x) => `${WEEKDAYS_SHORT[x.weekday]} ${x.time}`).join(", ") || "sem dias fixos"} · {s.active ? "Ativo" : "Inativo"}
          </p>
        </div>
        <Button variant="outline" onClick={() => setEdit(true)}><Pencil className="size-4" /> Editar</Button>
      </div>
      <nav className="mb-8 flex gap-1 overflow-x-auto border-b">
        {tabs.map((t) => (
          <Link key={t.to} to={t.to} params={{ id }} activeOptions={{ exact: "exact" in t }} className="-mb-px shrink-0 border-b-2 border-transparent px-3 py-2 text-sm text-muted-foreground hover:text-foreground data-[status=active]:border-primary data-[status=active]:text-foreground">
            {t.label}
          </Link>
        ))}
      </nav>
      <HubProvider value={{ studentId: id, editable: true }}><Outlet /></HubProvider>
      {edit && <EditStudent s={s} onClose={() => setEdit(false)} />}
    </div>
  );
}

function EditStudent({ s, onClose }: { s: Student; onClose: () => void }) {
  const [v, setV] = useState<StudentFormValue>({ full_name: s.full_name, email: s.email, level: s.level, schedule: s.schedule });
  const [active, setActive] = useState(s.active);
  const save = useAction(async () => {
    check(await supabase.from("students").update({ full_name: v.full_name, level: v.level, schedule: v.schedule, active }).eq("id", s.id));
    if (v.level !== s.level) await supabase.from("student_grammar_levels").upsert({ student_id: s.id, level: v.level }, { ignoreDuplicates: true });
    onClose();
  }, [["student", s.id], ["students"], ["grammar_levels", s.id]], "Aluno atualizado");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar aluno</DialogTitle></DialogHeader>
        <StudentForm value={v} onChange={setV} emailLocked />
        <label className="flex items-center gap-2 text-sm"><Switch checked={active} onCheckedChange={setActive} /> Aluno ativo</label>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
