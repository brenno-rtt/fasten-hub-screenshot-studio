import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { Layers, Plus, Search, Trash2, Volume2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { wordProgressQuery, wordsQuery, type Word } from "@/lib/hub-data";
import { buildDeck, formatDateBR, toISODate } from "@/lib/hub-rules";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { Empty, PageHeader, ProgressBar } from "./ui";

export function speak(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  const v = window.speechSynthesis.getVoices().find((x) => x.lang.startsWith("en"));
  if (v) u.voice = v;
  u.rate = 0.9;
  window.speechSynthesis.speak(u);
}

export function SpeakButton({ text }: { text: string }) {
  return (
    <Button size="icon" variant="ghost" onClick={() => speak(text)} aria-label={`Ouvir pronúncia de ${text}`}>
      <Volume2 className="size-4 text-terracotta" />
    </Button>
  );
}

export function WordBank() {
  const { studentId, editable } = useHub();
  const { data: words } = useSuspenseQuery(wordsQuery(studentId));
  const [q, setQ] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [adding, setAdding] = useState(false);
  const [review, setReview] = useState(false);
  const del = useAction(async (id: string) => check(await supabase.from("words").delete().eq("id", id)), [["words", studentId]]);

  const filtered = words.filter((w) => {
    const s = q.trim().toLowerCase();
    if (s && !w.word.toLowerCase().includes(s) && !w.translation.toLowerCase().includes(s)) return false;
    if (from && w.lesson_date < from) return false;
    if (to && w.lesson_date > to) return false;
    return true;
  });
  const groups = useMemo(() => {
    const m = new Map<string, Word[]>();
    filtered.forEach((w) => m.set(w.lesson_date, [...(m.get(w.lesson_date) ?? []), w]));
    return [...m.entries()];
  }, [filtered]);

  return (
    <div>
      <PageHeader eyebrow={`${words.length} palavras aprendidas`} title="Word Bank">
        {editable && <Button variant="outline" onClick={() => setAdding(true)}><Plus className="size-4" /> Adicionar</Button>}
        <Button onClick={() => setReview(true)} disabled={words.length === 0}><Layers className="size-4" /> Revisar</Button>
      </PageHeader>
      <div className="mb-6 grid gap-3 sm:grid-cols-[1fr_auto_auto_auto]">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="pl-9" placeholder="Buscar palavra ou tradução" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <Input type="date" aria-label="De" value={from} onChange={(e) => setFrom(e.target.value)} />
        <Input type="date" aria-label="Até" value={to} onChange={(e) => setTo(e.target.value)} />
        {(q || from || to) && <Button variant="ghost" onClick={() => { setQ(""); setFrom(""); setTo(""); }}>Limpar</Button>}
      </div>
      {groups.length === 0 ? (
        <Empty>Nenhuma palavra encontrada.</Empty>
      ) : (
        <div className="space-y-8">
          {groups.map(([date, ws]) => (
            <section key={date}>
              <p className="mb-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">Aula de {formatDateBR(date)}</p>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {ws.map((w) => (
                  <div key={w.id} className="card-soft grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 p-4">
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg">{w.word}</p>
                      <p className="truncate text-sm text-muted-foreground">{w.translation}</p>
                    </div>
                    <div className="flex">
                      <SpeakButton text={w.word} />
                      {editable && <Button size="icon" variant="ghost" aria-label="Excluir" onClick={() => del.mutate(w.id)}><Trash2 className="size-4" /></Button>}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}
      {adding && <NewWord onClose={() => setAdding(false)} />}
      {review && <Flashcards words={filtered.length ? filtered : words} onClose={() => setReview(false)} />}
    </div>
  );
}

function NewWord({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const [f, setF] = useState({ word: "", translation: "", lesson_date: toISODate(new Date()) });
  const save = useAction(async (closeAfter: boolean) => {
    if (!f.word.trim() || !f.translation.trim()) throw new Error("Preencha palavra e tradução.");
    const { data: lesson } = await supabase.from("lessons").select("id").eq("student_id", studentId).eq("lesson_date", f.lesson_date).limit(1).maybeSingle();
    check(await supabase.from("words").insert({ student_id: studentId, word: f.word.trim(), translation: f.translation.trim(), lesson_date: f.lesson_date, lesson_id: lesson?.id ?? null }));
    setF({ ...f, word: "", translation: "" });
    if (closeAfter) onClose();
  }, [["words", studentId]], "Palavra adicionada");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Nova palavra</DialogTitle></DialogHeader>
        <div className="grid gap-3">
          <div className="space-y-1.5"><Label>Palavra em inglês</Label><Input value={f.word} onChange={(e) => setF({ ...f, word: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>Tradução</Label><Input value={f.translation} onChange={(e) => setF({ ...f, translation: e.target.value })} /></div>
          <div className="space-y-1.5"><Label>Data da aula</Label><Input type="date" value={f.lesson_date} onChange={(e) => setF({ ...f, lesson_date: e.target.value })} /></div>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => save.mutate(false)} disabled={save.isPending}>Salvar e adicionar outra</Button>
          <Button onClick={() => save.mutate(true)} disabled={save.isPending}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function Flashcards({ words, onClose }: { words: Word[]; onClose: () => void }) {
  const { studentId, editable } = useHub();
  const { data: progress } = useSuspenseQuery(wordProgressQuery(studentId));
  const [deck] = useState(() => buildDeck(words, new Map(progress.map((p) => [p.word_id, p]))));
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [score, setScore] = useState({ ok: 0, miss: 0 });
  const mark = useAction(async (a: { word: Word; knew: boolean }) => {
    if (editable) return; // teacher preview: don't touch the student's progress
    const p = progress.find((x) => x.word_id === a.word.id);
    check(await supabase.from("word_progress").upsert({
      word_id: a.word.id,
      student_id: studentId,
      known_count: (p?.known_count ?? 0) + (a.knew ? 1 : 0),
      unknown_count: (p?.unknown_count ?? 0) + (a.knew ? 0 : 1),
      streak: a.knew ? (p?.streak ?? 0) + 1 : 0,
      last_reviewed: new Date().toISOString(),
    }));
  }, [["word_progress", studentId]]);
  const card = deck[i];
  function answer(knew: boolean) {
    if (!card) return;
    mark.mutate({ word: card, knew });
    setScore((s) => (knew ? { ...s, ok: s.ok + 1 } : { ...s, miss: s.miss + 1 }));
    setFlipped(false);
    setI(i + 1);
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader><DialogTitle>Modo revisão</DialogTitle></DialogHeader>
        <ProgressBar value={i} max={deck.length} />
        {card ? (
          <>
            <button
              type="button"
              onClick={() => setFlipped(!flipped)}
              className={cn("relative mt-2 flex aspect-[3/2] w-full flex-col items-center justify-center rounded-2xl border p-6 text-center transition-colors", flipped ? "bg-terracotta-soft" : "bg-card")}
            >
              <span className="text-xs uppercase tracking-wider text-muted-foreground">{flipped ? "Tradução" : "Palavra"}</span>
              <span className="mt-3 font-display text-4xl">{flipped ? card.translation : card.word}</span>
              {!flipped && <span className="mt-4 text-xs text-muted-foreground">Toque para virar</span>}
            </button>
            <div className="flex items-center justify-between">
              <SpeakButton text={card.word} />
              <span className="text-xs text-muted-foreground">{i + 1} / {deck.length}</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" onClick={() => answer(false)} disabled={!flipped}><X className="size-4" /> Não sabia</Button>
              <Button onClick={() => answer(true)} disabled={!flipped}>Sabia</Button>
            </div>
          </>
        ) : (
          <div className="py-8 text-center">
            <p className="font-display text-3xl">Revisão concluída!</p>
            <p className="mt-2 text-sm text-muted-foreground">Você sabia {score.ok} e errou {score.miss}. As que você errou vão aparecer mais vezes.</p>
            <Button className="mt-6" onClick={onClose}>Fechar</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
