import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { homeworkQuery } from "@/lib/hub-data";
import { formatDateBR, isHomeworkOverdue, toISODate } from "@/lib/hub-rules";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { Empty, PageHeader } from "./ui";

export function HomeworkSection() {
  const { studentId, editable } = useHub();
  const { data } = useSuspenseQuery(homeworkQuery(studentId));
  const [filter, setFilter] = useState<"pendentes" | "todos">("pendentes");
  const [open, setOpen] = useState(false);
  const today = new Date();
  const list = filter === "pendentes" ? data.filter((h) => !h.done) : data;
  const keys = [["homework", studentId]];
  const toggle = useAction(async (a: { id: string; done: boolean }) => {
    const { error } = await supabase.rpc("set_homework_done", { _id: a.id, _done: a.done });
    if (error) throw new Error("Não foi possível atualizar.");
  }, keys);
  const del = useAction(async (id: string) => check(await supabase.from("homework").delete().eq("id", id)), keys, "Homework removido");

  return (
    <div>
      <PageHeader eyebrow="Lições" title="Homework">
        {editable && <Button onClick={() => setOpen(true)}><Plus className="size-4" /> Adicionar</Button>}
      </PageHeader>
      <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="mb-5">
        <TabsList>
          <TabsTrigger value="pendentes">Pendentes ({data.filter((h) => !h.done).length})</TabsTrigger>
          <TabsTrigger value="todos">Todos ({data.length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length === 0 ? (
        <Empty>{filter === "pendentes" ? "Tudo em dia! Nenhum homework pendente." : "Nenhum homework ainda."}</Empty>
      ) : (
        <ul className="space-y-3">
          {list.map((h) => {
            const late = isHomeworkOverdue(h, today);
            return (
              <li key={h.id} className={cn("card-soft grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-4 p-4", late && "border-primary/40")}>
                <Checkbox
                  checked={h.done}
                  onCheckedChange={(v) => toggle.mutate({ id: h.id, done: v === true })}
                  aria-label={`Marcar "${h.title}" como feito`}
                  className="size-5"
                />
                <div className="min-w-0">
                  <p className={cn("truncate font-medium", h.done && "text-muted-foreground line-through")}>{h.title}</p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    Aula de {formatDateBR(h.lesson_date)} · Prazo {formatDateBR(h.due_date)}
                    {late && <span className="ml-2 font-medium text-primary">Atrasado</span>}
                    {h.done && <span className="ml-2 font-medium text-success">Feito</span>}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  {h.doc_url && (
                    <Button asChild size="sm" variant="outline">
                      <a href={h.doc_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-3.5" /> <span className="hidden sm:inline">Abrir</span></a>
                    </Button>
                  )}
                  {editable && <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir este homework?") && del.mutate(h.id)}><Trash2 className="size-4" /></Button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {open && <NewHomework onClose={() => setOpen(false)} />}
    </div>
  );
}

function NewHomework({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const t = toISODate(new Date());
  const [f, setF] = useState({ lesson_date: t, title: "", doc_url: "", due_date: t });
  const save = useAction(async () => {
    if (!f.title.trim()) throw new Error("Informe o título.");
    check(await supabase.from("homework").insert({ student_id: studentId, lesson_date: f.lesson_date, title: f.title.trim(), doc_url: f.doc_url.trim() || null, due_date: f.due_date }));
    onClose();
  }, [["homework", studentId]], "Homework adicionado");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo homework</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="space-y-1.5"><Label>Título</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>Link do Google Docs</Label><Input placeholder="https://docs.google.com/..." value={f.doc_url} onChange={(e) => setF({ ...f, doc_url: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Data da aula</Label><Input type="date" value={f.lesson_date} onChange={(e) => setF({ ...f, lesson_date: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Prazo</Label><Input type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></div>
          </div>
        </div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
