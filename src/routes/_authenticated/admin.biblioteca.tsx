import { createFileRoute } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { check, useAction } from "@/components/hub/actions";
import { Markdown } from "@/components/hub/Markdown";
import { Empty, PageHeader } from "@/components/hub/ui";
import { grammarQuery, uploadFile, type GrammarReview } from "@/lib/hub-data";
import { LEVELS } from "@/lib/hub-rules";

export const Route = createFileRoute("/_authenticated/admin/biblioteca")({
  head: () => ({
    meta: [
      { title: "Grammar Review — FastEN Hub · Professora" },
      { name: "description", content: "Biblioteca de revisões de gramática por nível." },
      { property: "og:title", content: "Grammar Review — FastEN Hub · Professora" },
      { property: "og:description", content: "Biblioteca de revisões de gramática por nível." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Library,
});

function Library() {
  const { data } = useSuspenseQuery(grammarQuery());
  const [level, setLevel] = useState<string>("A1");
  const [editing, setEditing] = useState<Partial<GrammarReview> | null>(null);
  const list = data.filter((r) => r.level === level);
  const move = useAction(async (a: { i: number; dir: -1 | 1 }) => {
    const x = list[a.i], y = list[a.i + a.dir];
    if (!x || !y) return;
    check(await supabase.from("grammar_reviews").update({ position: y.position }).eq("id", x.id));
    check(await supabase.from("grammar_reviews").update({ position: x.position === y.position ? x.position + a.dir : x.position }).eq("id", y.id));
  }, [["grammar"]]);
  const del = useAction(async (id: string) => check(await supabase.from("grammar_reviews").delete().eq("id", id)), [["grammar"]], "Revisão excluída");

  return (
    <div>
      <PageHeader eyebrow="Biblioteca" title="Grammar Review">
        <Button onClick={() => setEditing({ level, position: (list[list.length - 1]?.position ?? 0) + 1 })}><Plus className="size-4" /> Nova revisão</Button>
      </PageHeader>
      <Tabs value={level} onValueChange={setLevel} className="mb-5">
        <TabsList>{LEVELS.map((l) => <TabsTrigger key={l} value={l}>{l} ({data.filter((r) => r.level === l).length})</TabsTrigger>)}</TabsList>
      </Tabs>
      {list.length === 0 ? <Empty>Nenhuma revisão no nível {level}.</Empty> : (
        <ul className="space-y-2">
          {list.map((r, i) => (
            <li key={r.id} className="card-soft grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-4">
              <div className="min-w-0">
                <p className="text-xs uppercase tracking-wider text-terracotta">{r.topic}</p>
                <p className="truncate font-medium">{r.title}</p>
              </div>
              <div className="flex">
                <Button size="icon" variant="ghost" aria-label="Subir" disabled={i === 0} onClick={() => move.mutate({ i, dir: -1 })}><ArrowUp className="size-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Descer" disabled={i === list.length - 1} onClick={() => move.mutate({ i, dir: 1 })}><ArrowDown className="size-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Editar" onClick={() => setEditing(r)}><Pencil className="size-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => confirm("Excluir esta revisão?") && del.mutate(r.id)}><Trash2 className="size-4" /></Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing && <Editor initial={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}

function Editor({ initial, onClose }: { initial: Partial<GrammarReview>; onClose: () => void }) {
  const [f, setF] = useState({ level: initial.level ?? "A1", title: initial.title ?? "", topic: initial.topic ?? "", content: initial.content ?? "", link_url: initial.link_url ?? "" });
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState(false);
  const save = useAction(async () => {
    if (!f.title.trim() || !f.topic.trim()) throw new Error("Preencha título e tópico.");
    const file_path = file ? await uploadFile("grammar", file) : initial.file_path ?? null;
    const row = { ...f, link_url: f.link_url || null, file_path };
    if (initial.id) check(await supabase.from("grammar_reviews").update(row).eq("id", initial.id));
    else check(await supabase.from("grammar_reviews").insert({ ...row, position: initial.position ?? 0 }));
    onClose();
  }, [["grammar"]], "Revisão salva");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle>{initial.id ? "Editar revisão" : "Nova revisão"} · {f.level}</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Título</Label><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Tópico</Label><Input placeholder="Present Perfect" value={f.topic} onChange={(e) => setF({ ...f, topic: e.target.value })} /></div>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between"><Label>Texto explicativo</Label><button type="button" className="text-xs text-muted-foreground underline" onClick={() => setPreview(!preview)}>{preview ? "Editar" : "Pré-visualizar"}</button></div>
            {preview ? <div className="rounded-md border p-4"><Markdown text={f.content} /></div> : (
              <Textarea rows={12} value={f.content} onChange={(e) => setF({ ...f, content: e.target.value })} placeholder={"## Quando usar\n- Ações no passado sem tempo definido\n\n> I have visited London.\n\nUse **have/has** + particípio."} />
            )}
            <p className="text-xs text-muted-foreground">Dicas: ## título · - lista · &gt; exemplo · **negrito** · *itálico*</p>
          </div>
          <div className="space-y-1.5"><Label>Link (Google Docs ou PDF, opcional)</Label><Input value={f.link_url} onChange={(e) => setF({ ...f, link_url: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>Anexo (opcional)</Label><Input type="file" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
        </div>
        <DialogFooter><Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
