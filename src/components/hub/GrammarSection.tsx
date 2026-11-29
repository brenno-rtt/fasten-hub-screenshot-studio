import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowLeft, ExternalLink, Folder, Lock, Paperclip, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { grammarLevelsQuery, grammarQuery, openFile, studentQuery, type GrammarReview } from "@/lib/hub-data";
import { LEVELS } from "@/lib/hub-rules";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { Markdown } from "./Markdown";
import { Empty, PageHeader } from "./ui";

export function GrammarSection() {
  const { studentId, editable } = useHub();
  const { data: student } = useSuspenseQuery(studentQuery(studentId));
  const { data: unlocked } = useSuspenseQuery(grammarLevelsQuery(studentId));
  const { data: reviews } = useSuspenseQuery(grammarQuery());
  const [level, setLevel] = useState<string | null>(null);
  const [open, setOpen] = useState<GrammarReview | null>(null);
  const toggle = useAction(async (a: { level: string; on: boolean }) => {
    if (a.on) check(await supabase.from("student_grammar_levels").insert({ student_id: studentId, level: a.level }));
    else check(await supabase.from("student_grammar_levels").delete().eq("student_id", studentId).eq("level", a.level));
  }, [["grammar_levels", studentId], ["grammar"]]);

  if (open) {
    return (
      <div className="max-w-3xl">
        <Button variant="ghost" className="mb-4 -ml-3" onClick={() => setOpen(null)}><ArrowLeft className="size-4" /> {open.level}</Button>
        <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-terracotta">{open.topic}</p>
        <h1 className="mb-6 text-4xl">{open.title}</h1>
        <div className="card-soft p-6 sm:p-8"><Markdown text={open.content} /></div>
        {(open.link_url || open.file_path) && (
          <div className="mt-4 flex gap-2">
            {open.link_url && <Button asChild variant="outline"><a href={open.link_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" /> Abrir link</a></Button>}
            {open.file_path && <Button variant="outline" onClick={() => void openFile(open.file_path!)}><Paperclip className="size-4" /> Baixar anexo</Button>}
          </div>
        )}
      </div>
    );
  }

  if (level) {
    const list = reviews.filter((r) => r.level === level);
    return (
      <div>
        <Button variant="ghost" className="mb-4 -ml-3" onClick={() => setLevel(null)}><ArrowLeft className="size-4" /> Todos os níveis</Button>
        <PageHeader eyebrow="Grammar Review" title={`Nível ${level}`} />
        {list.length === 0 ? <Empty>Ainda não há revisões neste nível.</Empty> : (
          <div className="grid gap-3 sm:grid-cols-2">
            {list.map((r) => (
              <button key={r.id} onClick={() => setOpen(r)} className="card-soft p-5 text-left transition-transform hover:-translate-y-0.5">
                <p className="text-xs uppercase tracking-wider text-terracotta">{r.topic}</p>
                <p className="mt-1 font-display text-xl">{r.title}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageHeader eyebrow="Biblioteca" title="Grammar Review" />
      {editable && <p className="mb-4 text-sm text-muted-foreground">Use os botões para liberar ou bloquear níveis para este aluno.</p>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {LEVELS.map((l) => {
          const isOpen = unlocked.includes(l);
          const current = student.level === l;
          const count = reviews.filter((r) => r.level === l).length;
          return (
            <div key={l} className={cn("card-soft relative flex flex-col p-5", current && "ring-2 ring-terracotta", !isOpen && !editable && "opacity-60")}>
              {current && <span className="absolute right-3 top-3 flex items-center gap-1 rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] font-medium uppercase text-accent-foreground"><Star className="size-3" /> Seu nível</span>}
              <button disabled={!isOpen && !editable} onClick={() => setLevel(l)} className="flex flex-1 flex-col items-start text-left disabled:cursor-not-allowed">
                {isOpen ? <Folder className="size-8 text-terracotta" /> : <Lock className="size-8 text-muted-foreground" />}
                <span className="mt-4 font-display text-3xl">{l}</span>
                <span className="mt-1 text-xs text-muted-foreground">{isOpen ? (editable ? `${count} revisões` : "Abrir pasta") : "Bloqueado"}</span>
              </button>
              {editable && (
                <label className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch checked={isOpen} onCheckedChange={(v) => toggle.mutate({ level: l, on: v })} aria-label={`Liberar ${l}`} /> Liberado
                </label>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
