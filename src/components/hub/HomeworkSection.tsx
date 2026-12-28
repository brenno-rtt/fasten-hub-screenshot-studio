import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { homeworkQuery, type Homework } from "@/lib/hub-data";
import { formatDateBR, homeworkMonthRows, isHomeworkOverdue, MONTHS_FULL_PT, toISODate } from "@/lib/hub-rules";
import type { HomeworkSearch } from "@/lib/hub-search";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { Empty, PageHeader } from "./ui";

export function HomeworkSection({ search, onSearchChange }: { search: HomeworkSearch; onSearchChange: (next: HomeworkSearch) => void }) {
  const { studentId, editable } = useHub();
  const { data } = useSuspenseQuery(homeworkQuery(studentId));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Homework | null>(null);
  const today = new Date();
  const currentYear = today.getFullYear();
  const defaultYear = Math.max(2027, currentYear);
  const defaultMonth = currentYear >= 2027 ? today.getMonth() + 1 : 1;
  const legacy = search.ano === -1;
  const selectedYear = search.ano >= 2027 ? search.ano : defaultYear;
  const selectedMonth = search.mes >= 1 && search.mes <= 12 ? search.mes : defaultMonth;
  const filter: "pendentes" | "todos" = search.filtro === "todos" ? "todos" : "pendentes";
  const maxYear = Math.max(defaultYear, search.ano >= 2027 ? search.ano : 2027);
  const years = Array.from({ length: maxYear - 2027 + 1 }, (_, i) => 2027 + i);
  const rows = legacy ? data.filter((h) => h.sent_date < "2027-01-01") : homeworkMonthRows(data, selectedYear, selectedMonth);
  const list = filter === "pendentes" ? rows.filter((h) => !h.done) : rows;
  const keys = [["homework", studentId]];
  const toggle = useAction(async (a: { id: string; done: boolean }) => {
    const { error } = await supabase.rpc("set_homework_done", { _id: a.id, _done: a.done });
    if (error) throw new Error("Não foi possível atualizar.");
  }, keys);
  const del = useAction(async (id: string) => check(await supabase.from("homework").delete().eq("id", id)), keys, "Homework removido");

  function selectMonth(month: number) {
    onSearchChange({ ano: selectedYear, mes: month, filtro: filter });
  }
  function selectFilter(value: "pendentes" | "todos") {
    onSearchChange({ ano: legacy ? -1 : selectedYear, mes: selectedMonth, filtro: value });
  }

  return (
    <div>
      <PageHeader eyebrow="Lições" title="Homework">
        {editable && <Button onClick={() => setOpen(true)}><Plus className="size-4" /> Adicionar</Button>}
      </PageHeader>
      <div className="mb-5 flex items-center gap-3">
        <span className="text-sm font-medium">Ano</span>
        <Select
          value={legacy ? "legacy" : String(selectedYear)}
          onValueChange={(value) => {
            if (value === "legacy") onSearchChange({ ano: -1, mes: 0, filtro: filter });
            else onSearchChange({ ano: Number(value), mes: selectedMonth, filtro: filter });
          }}
        >
          <SelectTrigger className="w-[190px]" aria-label="Ano do Homework"><SelectValue /></SelectTrigger>
          <SelectContent>
            {years.map((year) => <SelectItem key={year} value={String(year)}>{year}</SelectItem>)}
            <SelectItem value="legacy">Anteriores a 2027</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-2 lg:grid lg:grid-cols-6 lg:overflow-visible">
        {MONTHS_FULL_PT.map((name, index) => {
          const month = index + 1;
          const monthRows = homeworkMonthRows(data, selectedYear, month);
          const pending = monthRows.filter((h) => !h.done).length;
          const active = !legacy && selectedMonth === month;
          return (
            <button
              key={name}
              type="button"
              disabled={legacy}
              onClick={() => selectMonth(month)}
              aria-pressed={active}
              className={cn(
                "card-soft min-w-[150px] shrink-0 p-3 text-left transition-colors lg:min-w-0",
                active && "border-terracotta ring-2 ring-terracotta",
                legacy && "opacity-50",
              )}
            >
              <span className="block font-display text-lg">{name}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{pending} pendentes · {monthRows.length} total</span>
            </button>
          );
        })}
      </div>
      {legacy && <div className="mb-5 rounded-lg bg-muted p-3 text-sm text-muted-foreground">Mostrando lições enviadas antes de 2027.</div>}
      <Tabs value={filter} onValueChange={(v) => selectFilter(v === "todos" ? "todos" : "pendentes")} className="mb-5">
        <TabsList>
          <TabsTrigger value="pendentes">Pendentes ({rows.filter((h) => !h.done).length})</TabsTrigger>
          <TabsTrigger value="todos">Todos ({rows.length})</TabsTrigger>
        </TabsList>
      </Tabs>
      {list.length === 0 ? (
        <Empty>{legacy ? "Nenhuma lição anterior a 2027." : filter === "pendentes" ? "Tudo em dia! Nenhum homework pendente neste mês." : "Nenhum homework neste mês."}</Empty>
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
                    Envio {formatDateBR(h.sent_date)} · Aula de {formatDateBR(h.lesson_date)} · Prazo {formatDateBR(h.due_date)}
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
                  {editable && <Button size="icon" variant="ghost" aria-label={`Editar data de envio de ${h.title}`} onClick={() => setEditing(h)}><Pencil className="size-4" /></Button>}
                  {editable && <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir este homework?") && del.mutate(h.id)}><Trash2 className="size-4" /></Button>}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {open && <NewHomework onClose={() => setOpen(false)} />}
      {editing && <EditSentDate homework={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function NewHomework({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const t = toISODate(new Date());
  const [f, setF] = useState({ lesson_date: t, sent_date: t, title: "", doc_url: "", due_date: t });
  const save = useAction(async () => {
    if (!f.title.trim()) throw new Error("Informe o título.");
    check(await supabase.from("homework").insert({ student_id: studentId, lesson_date: f.lesson_date, sent_date: f.sent_date, title: f.title.trim(), doc_url: f.doc_url.trim() || null, due_date: f.due_date }));
    onClose();
  }, [["homework", studentId]], "Homework adicionado");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Novo homework</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="space-y-1.5"><Label>Título</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>Link do Google Docs</Label><Input placeholder="https://docs.google.com/..." value={f.doc_url} onChange={(e) => setF({ ...f, doc_url: e.target.value })} /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="space-y-1.5"><Label>Data de envio</Label><Input type="date" value={f.sent_date} onChange={(e) => setF({ ...f, sent_date: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Data da aula</Label><Input type="date" value={f.lesson_date} onChange={(e) => setF({ ...f, lesson_date: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Prazo</Label><Input type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></div>
          </div>
        </div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function EditSentDate({ homework, onClose }: { homework: Homework; onClose: () => void }) {
  const { studentId } = useHub();
  const [date, setDate] = useState(homework.sent_date);
  const save = useAction(async () => {
    if (!date) throw new Error("Informe a data de envio.");
    check(await supabase.from("homework").update({ sent_date: date }).eq("id", homework.id));
    onClose();
  }, [["homework", studentId]], "Data de envio atualizada");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Editar data de envio</DialogTitle></DialogHeader>
        <div className="space-y-1.5"><Label>Data de envio</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
