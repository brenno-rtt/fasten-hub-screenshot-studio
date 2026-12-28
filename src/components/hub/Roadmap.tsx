import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ChevronDown, Map as MapIcon } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Checkbox } from "@/components/ui/checkbox";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import { ROADMAP_A2_B1, ROADMAP_TITLE, type RoadmapStage } from "@/lib/roadmap-a2-b1";
import { grammarQuery, roadmapGrammarOverridesQuery, roadmapGrammarQuery, studentQuery, type GrammarReview } from "@/lib/hub-data";
import { mergeGrammarItems, roadmapPercent, type GrammarDisplayItem, type RoadmapStatus } from "@/lib/hub-rules";
import { useHub } from "./context";
import { ProgressBar } from "./ui";
import { GrammarBlock } from "./RoadmapGrammar";
import { toast } from "sonner";

const STATUSES: { v: RoadmapStatus; label: string; icon: string; cls: string }[] = [
  { v: "not_started", label: "Not started", icon: "☐", cls: "bg-muted text-muted-foreground" },
  { v: "in_progress", label: "In progress", icon: "◐", cls: "bg-terracotta-soft text-accent-foreground" },
  { v: "completed", label: "Completed", icon: "☑", cls: "bg-success-soft text-success" },
  { v: "review", label: "Review", icon: "★", cls: "bg-primary/10 text-primary" },
];

export function Roadmap() {
  const { studentId, editable } = useHub();
  const qc = useQueryClient();
  const items = useQuery({
    queryKey: ["roadmap_items", studentId],
    queryFn: async () => {
      const r = await supabase.from("roadmap_progress").select("item_key, done").eq("student_id", studentId);
      if (r.error) throw r.error;
      return new Set(r.data.filter((x) => x.done).map((x) => x.item_key));
    },
  });
  const stages = useQuery({
    queryKey: ["roadmap_stages", studentId],
    queryFn: async () => {
      const r = await supabase.from("roadmap_stage_status").select("stage_key, status").eq("student_id", studentId);
      if (r.error) throw r.error;
      return new Map(r.data.map((x) => [x.stage_key, x.status as RoadmapStatus]));
    },
  });
  const grammarItems = useQuery(roadmapGrammarQuery());
  const grammarOverrides = useQuery(roadmapGrammarOverridesQuery(studentId));
  const grammarReviews = useQuery(grammarQuery());
  const student = useQuery(studentQuery(studentId));
  const grammar = mergeGrammarItems(grammarItems.data ?? [], grammarOverrides.data ?? []);

  const done = items.data ?? new Set<string>();
  const status = stages.data ?? new Map<string, RoadmapStatus>();

  async function toggle(key: string, value: boolean) {
    const k = ["roadmap_items", studentId];
    qc.setQueryData<Set<string>>(k, (s) => { const n = new Set(s); value ? n.add(key) : n.delete(key); return n; });
    const { error } = await supabase.rpc("set_roadmap_item", { _student_id: studentId, _item_key: key, _done: value });
    if (error) { toast.error("Não foi possível salvar. Tente novamente."); qc.invalidateQueries({ queryKey: k }); }
  }
  async function setStatus(stage: string, v: RoadmapStatus) {
    const k = ["roadmap_stages", studentId];
    qc.setQueryData<Map<string, RoadmapStatus>>(k, (m) => new Map(m).set(stage, v));
    const { error } = await supabase.rpc("set_roadmap_stage", { _student_id: studentId, _stage_key: stage, _status: v });
    if (error) { toast.error("Não foi possível salvar. Tente novamente."); qc.invalidateQueries({ queryKey: k }); }
  }

  const etapas = ROADMAP_A2_B1.filter((s) => s.key !== "final");
  const completed = etapas.filter((s) => status.get(s.key) === "completed").length;

  return (
    <section className="mt-10">
      <div className="card-soft p-5">
        <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3">
          <MapIcon className="size-5 shrink-0 text-terracotta" />
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-terracotta">FastEN English Roadmap</p>
            <h2 className="truncate font-display text-2xl">{ROADMAP_TITLE}</h2>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-3">
          <ProgressBar value={completed} max={etapas.length} />
          <span className="shrink-0 text-sm text-muted-foreground">{completed}/{etapas.length} etapas · {roadmapPercent(completed, etapas.length)}%</span>
        </div>
        <p className="mt-3 text-xs text-muted-foreground">
          Marque juntos, professora e aluno: {STATUSES.map((s) => `${s.icon} ${s.label}`).join(" · ")}
        </p>
      </div>

      <Accordion type="multiple" className="mt-4 space-y-3">
        {ROADMAP_A2_B1.map((s) => (
          <StageCard
            key={s.key}
            s={s}
            done={done}
            status={status.get(s.key) ?? "not_started"}
            grammar={grammar.filter((g) => g.stageKey === s.key)}
            reviews={grammarReviews.data ?? []}
            studentLevel={student.data?.level ?? ""}
            studentId={studentId}
            editable={editable}
            onToggle={toggle}
            onStatus={setStatus}
          />
        ))}
      </Accordion>

      <div className="card-soft mt-4 p-5 text-sm">
        <p className="font-display text-lg">Destination: B1</p>
        <p className="mt-1 text-muted-foreground">descrever → narrar → contextualizar → interagir → justificar → expressar sentimentos → planejar → imaginar → comparar → defender opiniões.</p>
      </div>
    </section>
  );
}

function StageCard({ s, done, status, grammar, reviews, studentLevel, studentId, editable, onToggle, onStatus }: {
  s: RoadmapStage; done: Set<string>; status: RoadmapStatus;
  grammar: GrammarDisplayItem[]; reviews: GrammarReview[]; studentLevel: string; studentId: string; editable: boolean;
  onToggle: (k: string, v: boolean) => void; onStatus: (stage: string, v: RoadmapStatus) => void;
}) {
  const staticSections = s.sections.filter((section) => section.title !== "Grammar");
  const all = [...staticSections.flatMap((x) => x.items), ...grammar];
  const n = all.filter((i) => done.has(i.key)).length;
  const st = STATUSES.find((x) => x.v === status)!;
  const [showWhy, setShowWhy] = useState(false);
  return (
    <AccordionItem value={s.key} className="card-soft border-b-0 px-5">
      <AccordionTrigger className="hover:no-underline">
        <div className="grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 pr-2 text-left">
          <div className="min-w-0">
            <p className="text-xs uppercase tracking-wider text-terracotta">{s.label}</p>
            <p className="truncate font-display text-lg">{s.title}</p>
            {s.subtitle && <p className="truncate text-sm font-normal text-muted-foreground">{s.subtitle}</p>}
          </div>
          <div className="flex shrink-0 flex-col items-end gap-1">
            {s.key !== "final" && <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", st.cls)}>{st.icon} {st.label}</span>}
            <span className="text-xs font-normal text-muted-foreground">{n}/{all.length}</span>
          </div>
        </div>
      </AccordionTrigger>
      <AccordionContent className="pb-5">
        {s.goal && <p className="mb-4 text-sm"><span className="font-medium">Objetivo:</span> {s.goal}</p>}
        {s.key !== "final" && (
          <div className="mb-5 flex flex-wrap gap-2" role="radiogroup" aria-label={`Status da ${s.label}`}>
            {STATUSES.map((x) => (
              <button key={x.v} type="button" role="radio" aria-checked={status === x.v} onClick={() => onStatus(s.key, x.v)}
                className={cn("rounded-full border px-3 py-1 text-xs transition-colors", status === x.v ? cn(x.cls, "border-transparent font-medium") : "text-muted-foreground hover:bg-muted")}>
                {x.icon} {x.label}
              </button>
            ))}
          </div>
        )}
        {s.notes.length > 0 && s.key === "final" && <p className="mb-4 text-sm text-muted-foreground">{s.notes.join(" ")}</p>}
        <div className="grid gap-5 sm:grid-cols-2">
          {staticSections.map((sec) => (
            <div key={sec.title}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{sec.title}</p>
              <ul className="space-y-2">
                {sec.items.map((i) => (
                  <li key={i.key}>
                    <label className="flex cursor-pointer items-start gap-2 text-sm">
                      <Checkbox className="mt-0.5" checked={done.has(i.key)} onCheckedChange={(v) => onToggle(i.key, v === true)} />
                      <span className={cn(done.has(i.key) && "text-muted-foreground line-through")}>{i.text}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <GrammarBlock
            stageKey={s.key}
            studentId={studentId}
            studentLevel={studentLevel}
            editable={editable}
            items={grammar}
            reviews={reviews}
            done={done}
            onToggle={onToggle}
          />
        </div>
        {(s.why || (s.notes.length > 0 && s.key !== "final")) && (
          <div className="mt-5 rounded-lg bg-terracotta-soft/50 p-4 text-sm">
            <button type="button" className="flex w-full items-center justify-between gap-2 font-medium" onClick={() => setShowWhy((v) => !v)} aria-expanded={showWhy}>
              {s.why?.q ?? "Nota da professora"} <ChevronDown className={cn("size-4 shrink-0 transition-transform", showWhy && "rotate-180")} />
            </button>
            {showWhy && (
              <div className="mt-2 space-y-1 whitespace-pre-line text-muted-foreground">
                {[...(s.why?.a ?? []), ...(s.key !== "final" ? s.notes : [])].map((t, i) => <p key={i}>{t.replace(/\u000b/g, "\n")}</p>)}
              </div>
            )}
          </div>
        )}
      </AccordionContent>
    </AccordionItem>
  );
}
