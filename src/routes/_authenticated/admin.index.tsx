import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ChevronRight, Search, UserPlus } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StudentForm, type StudentFormValue } from "@/components/hub/StudentForm";
import { PageHeader } from "@/components/hub/ui";
import { useAction } from "@/components/hub/actions";
import { cn } from "@/lib/utils";
import { inviteStudent } from "@/lib/admin.functions";
import { studentsQuery } from "@/lib/hub-data";
import { formatDateBR, toISODate, WEEKDAYS_SHORT } from "@/lib/hub-rules";

export const Route = createFileRoute("/_authenticated/admin/")({
  head: () => ({
    meta: [
      { title: "Alunos — FastEN Hub · Professora" },
      { name: "description", content: "Gerencie seus alunos no FastEN Hub." },
      { property: "og:title", content: "Alunos — FastEN Hub · Professora" },
      { property: "og:description", content: "Gerencie seus alunos no FastEN Hub." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: StudentsPage,
});

function StudentsPage() {
  const { data: students } = useSuspenseQuery(studentsQuery());
  const today = toISODate(new Date());
  const { data: meta } = useQuery({
    queryKey: ["students-meta", today],
    queryFn: async () => {
      const [{ data: ls }, { data: hw }] = await Promise.all([
        supabase.from("lessons").select("student_id, lesson_date, start_time").eq("status", "agendada").gte("lesson_date", today).order("lesson_date").order("start_time"),
        supabase.from("homework").select("student_id").eq("done", false),
      ]);
      const next = new Map<string, string>();
      (ls ?? []).forEach((l) => { if (!next.has(l.student_id)) next.set(l.student_id, `${formatDateBR(l.lesson_date).slice(0, 5)} ${l.start_time.slice(0, 5)}`); });
      const pend = new Map<string, number>();
      (hw ?? []).forEach((h) => pend.set(h.student_id, (pend.get(h.student_id) ?? 0) + 1));
      return { next, pend };
    },
  });
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const list = students.filter((s) => s.full_name.toLowerCase().includes(q.toLowerCase()) || s.email.includes(q.toLowerCase()));

  return (
    <div>
      <PageHeader eyebrow="Painel da professora" title="Alunos">
        <Button onClick={() => setOpen(true)}><UserPlus className="size-4" /> Cadastrar aluno</Button>
      </PageHeader>
      <div className="relative mb-5 max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="pl-9" placeholder="Buscar aluno" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="card-soft divide-y overflow-hidden">
        <div className="hidden grid-cols-[2fr_0.6fr_1.2fr_0.8fr_1fr_0.8fr_auto] gap-4 px-5 py-3 text-xs uppercase tracking-wider text-muted-foreground md:grid">
          <span>Aluno</span><span>Nível</span><span>Dias de aula</span><span>Status</span><span>Próxima aula</span><span>Homework</span><span className="w-4" />
        </div>
        {list.map((s) => (
          <Link key={s.id} to="/admin/alunos/$id" params={{ id: s.id }} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-5 py-4 transition-colors hover:bg-muted/50 md:grid-cols-[2fr_0.6fr_1.2fr_0.8fr_1fr_0.8fr_auto]">
            <div className="min-w-0">
              <p className="truncate font-medium">{s.full_name}</p>
              <p className="truncate text-xs text-muted-foreground">{s.email}</p>
            </div>
            <span className="hidden font-display text-lg text-primary md:block">{s.level}</span>
            <span className="hidden text-sm text-muted-foreground md:block">{s.schedule.map((x) => `${WEEKDAYS_SHORT[x.weekday]} ${x.time}`).join(", ") || "—"}</span>
            <span className="hidden md:block"><span className={cn("rounded-full px-2.5 py-0.5 text-xs", s.active ? "bg-success-soft text-success" : "bg-muted text-muted-foreground")}>{s.active ? "Ativo" : "Inativo"}</span></span>
            <span className="hidden text-sm md:block">{meta?.next.get(s.id) ?? "—"}</span>
            <span className="hidden text-sm md:block">{meta?.pend.get(s.id) ?? 0} pendente(s)</span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
        {!list.length && <p className="p-8 text-center text-sm text-muted-foreground">Nenhum aluno encontrado.</p>}
      </div>
      {open && <NewStudent onClose={() => setOpen(false)} />}
    </div>
  );
}

function NewStudent({ onClose }: { onClose: () => void }) {
  const invite = useServerFn(inviteStudent);
  const [v, setV] = useState<StudentFormValue>({ full_name: "", email: "", level: "A1", schedule: [] });
  const save = useAction(async () => {
    const r = await invite({ data: { ...v, level: v.level as "A1", redirectTo: `${window.location.origin}/reset-password` } });
    if (!r.ok) throw new Error(r.error);
    onClose();
  }, [["students"], ["students-meta"]], "Convite enviado por e-mail!");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cadastrar aluno</DialogTitle>
          <DialogDescription>O aluno recebe um convite por e-mail para definir a senha.</DialogDescription>
        </DialogHeader>
        <StudentForm value={v} onChange={setV} />
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>{save.isPending ? "Enviando..." : "Enviar convite"}</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
