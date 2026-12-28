import { useState } from "react";
import { ExternalLink, Lock, Paperclip, Pencil, Plus, RotateCcw, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { openFile, type GrammarReview } from "@/lib/hub-data";
import type { GrammarDisplayItem } from "@/lib/hub-rules";
import { check, useAction } from "./actions";
import { Markdown } from "./Markdown";

type GrammarBlockProps = {
  stageKey: string;
  studentId: string;
  studentLevel: string;
  editable: boolean;
  items: GrammarDisplayItem[];
  reviews: GrammarReview[];
  done: Set<string>;
  onToggle: (key: string, value: boolean) => void;
};

export function GrammarBlock({ stageKey, studentId, studentLevel, editable, items, reviews, done, onToggle }: GrammarBlockProps) {
  const [editor, setEditor] = useState<{ item: GrammarDisplayItem | null } | null>(null);
  const [openReview, setOpenReview] = useState<GrammarReview | null>(null);
  const keys = [["roadmap_grammar"], ["roadmap_grammar_overrides"]];
  const del = useAction(async (key: string) => {
    check(await supabase.from("roadmap_grammar_items").delete().eq("item_key", key));
  }, keys, "Item de Grammar removido");
  const restore = useAction(async (key: string) => {
    check(await supabase.from("roadmap_grammar_overrides").delete().eq("student_id", studentId).eq("item_key", key));
  }, keys, "Padrão geral restaurado");

  const nextPosition = items.reduce((max, item) => Math.max(max, item.position), -1) + 1;

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Grammar</p>
        {editable && (
          <Button size="sm" variant="outline" onClick={() => setEditor({ item: null })}>
            <Plus className="size-3.5" /> Adicionar
          </Button>
        )}
      </div>
      {items.length === 0 ? (
        <p className="text-sm text-muted-foreground">A professora ainda não adicionou itens de Grammar nesta etapa.</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => {
            const isDone = done.has(item.key);
            const review = item.grammarReviewId ? reviews.find((r) => r.id === item.grammarReviewId) : undefined;
            return (
              <li key={item.key} className="rounded-lg border border-border/60 p-3">
                <div className="flex items-start gap-2">
                  <Checkbox
                    className="mt-0.5"
                    checked={isDone}
                    onCheckedChange={(v) => onToggle(item.key, v === true)}
                    aria-label={`Marcar "${item.text}" como feito`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={cn("whitespace-pre-line text-sm", isDone && "text-muted-foreground line-through")}>
                        {item.text.replace(/\u000b/g, "\n")}
                      </span>
                      {item.customized && editable && <span className="rounded-full bg-terracotta-soft px-2 py-0.5 text-[10px] text-accent-foreground">Personalizado</span>}
                    </div>
                    {item.grammarReviewId && (
                      <div className="mt-1">
                        {review ? (
                          <Button size="sm" variant="link" className="h-auto p-0 text-xs" onClick={() => setOpenReview(review)}>
                            <ExternalLink className="size-3" /> Abrir apostila
                          </Button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-xs text-muted-foreground"><Lock className="size-3" /> Apostila ainda não liberada</span>
                        )}
                      </div>
                    )}
                  </div>
                  {editable && (
                    <div className="flex shrink-0 items-center gap-0.5">
                      {item.customized && (
                        <Button size="icon" variant="ghost" aria-label="Restaurar padrão geral" onClick={() => restore.mutate(item.key)}>
                          <RotateCcw className="size-4" />
                        </Button>
                      )}
                      <Button size="icon" variant="ghost" aria-label="Editar Grammar" onClick={() => setEditor({ item })}>
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Excluir Grammar"
                        onClick={() => confirm("Excluir este item do padrão geral? Ele será removido para todos os alunos.") && del.mutate(item.key)}
                      >
                        <Trash2 className="size-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
      {editor && (
        <GrammarEditor
          item={editor.item}
          stageKey={stageKey}
          studentId={studentId}
          studentLevel={studentLevel}
          reviews={reviews}
          nextPosition={nextPosition}
          onClose={() => setEditor(null)}
        />
      )}
      {openReview && <ReviewDialog review={openReview} onClose={() => setOpenReview(null)} />}
    </div>
  );
}

function GrammarEditor({ item, stageKey, studentId, studentLevel, reviews, nextPosition, onClose }: {
  item: GrammarDisplayItem | null;
  stageKey: string;
  studentId: string;
  studentLevel: string;
  reviews: GrammarReview[];
  nextPosition: number;
  onClose: () => void;
}) {
  const [scope, setScope] = useState<"global" | "student">(item?.customized ? "student" : "global");
  const [text, setText] = useState(item?.text ?? "");
  const [reviewId, setReviewId] = useState(item?.grammarReviewId ?? "none");
  const availableReviews = scope === "student" ? reviews.filter((r) => r.level === studentLevel) : reviews;
  const save = useAction(async () => {
    const trimmed = text.trim();
    if (!trimmed) throw new Error("Informe o conteúdo de Grammar.");
    const grammarReviewId = reviewId === "none" ? null : reviewId;
    const now = new Date().toISOString();
    if (item && scope === "student") {
      check(await supabase.from("roadmap_grammar_overrides").upsert({
        student_id: studentId,
        item_key: item.key,
        text: trimmed,
        grammar_review_id: grammarReviewId,
        updated_at: now,
      }, { onConflict: "student_id,item_key" }));
    } else if (item) {
      check(await supabase.from("roadmap_grammar_items").update({ text: trimmed, grammar_review_id: grammarReviewId, updated_at: now }).eq("item_key", item.key));
    } else {
      check(await supabase.from("roadmap_grammar_items").insert({
        item_key: `custom.${crypto.randomUUID()}`,
        stage_key: stageKey,
        text: trimmed,
        grammar_review_id: grammarReviewId,
        position: nextPosition,
      }));
    }
  }, [["roadmap_grammar"], ["roadmap_grammar_overrides"]], "Grammar salvo");

  function changeScope(value: string) {
    const next = value === "student" ? "student" : "global";
    setScope(next);
    if (next === "student" && reviewId !== "none") {
      const review = reviews.find((r) => r.id === reviewId);
      if (review?.level !== studentLevel) setReviewId("none");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{item ? "Editar Grammar" : "Novo item de Grammar"}</DialogTitle>
          <DialogDescription>Descreva a classe gramatical e, se quiser, ligue uma apostila da Grammar Review.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-4">
          {item && (
            <div className="space-y-1.5">
              <Label>Aplicar alteração em</Label>
              <Select value={scope} onValueChange={changeScope}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="global">Padrão para todos</SelectItem>
                  <SelectItem value="student">Somente este aluno</SelectItem>
                </SelectContent>
              </Select>
              {item.customized && scope === "global" && <p className="text-xs text-muted-foreground">Este aluno tem uma personalização; alterar o padrão não mudará o que ele vê.</p>}
            </div>
          )}
          <div className="space-y-1.5">
            <Label>Conteúdo de Grammar</Label>
            <Textarea rows={4} value={text} onChange={(e) => setText(e.target.value)} placeholder="Ex.: Present Simple — afirmativo, negativo e perguntas" />
          </div>
          <div className="space-y-1.5">
            <Label>Apostila da Grammar Review</Label>
            <Select value={reviewId} onValueChange={setReviewId}>
              <SelectTrigger><SelectValue placeholder="Sem apostila" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="none">Sem apostila</SelectItem>
                {availableReviews.map((review) => <SelectItem key={review.id} value={review.id}>{review.level} · {review.title}</SelectItem>)}
              </SelectContent>
            </Select>
            {scope === "student" && <p className="text-xs text-muted-foreground">Para este aluno, a lista mostra apostilas do nível {studentLevel}.</p>}
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>Cancelar</Button>
          <Button onClick={() => save.mutate(undefined, { onSuccess: onClose })} disabled={save.isPending}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function ReviewDialog({ review, onClose }: { review: GrammarReview; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-terracotta">{review.level} · {review.topic}</p>
          <DialogTitle className="font-display text-2xl">{review.title}</DialogTitle>
        </DialogHeader>
        <div className="max-h-[55vh] overflow-y-auto"><Markdown text={review.content} /></div>
        {(review.link_url || review.file_path) && (
          <DialogFooter>
            {review.link_url && <Button asChild variant="outline"><a href={review.link_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" /> Abrir link</a></Button>}
            {review.file_path && <Button variant="outline" onClick={() => void openFile(review.file_path!)}><Paperclip className="size-4" /> Baixar anexo</Button>}
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
