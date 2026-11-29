import { useSuspenseQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Award, CalendarPlus, ChevronLeft, ChevronRight, FileText, Flame, Link2, Paperclip, Trash2, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import {
  lessonsQuery, lessonTypesQuery, materialsQuery, openFile, studentQuery, uploadFile,
  type Lesson, type Material,
} from "@/lib/hub-data";
import {
  generateLessonDates, MILESTONES, MONTHS_FULL_PT, MONTHS_PT, nextMilestone, parseISODate,
  reachedMilestones, startOfWeek, toISODate, weeklyStreak, WEEKDAYS_SHORT, type LessonStatus,
} from "@/lib/hub-rules";
import { useHub } from "./context";
import { check, useAction } from "./actions";
import { PageHeader, ProgressBar, StatusPill } from "./ui";
import { Roadmap } from "./Roadmap";

type View = "semana" | "mes" | "ano";

export function Journey() {
  const { studentId, editable } = useHub();
  const { data: lessons } = useSuspenseQuery(lessonsQuery(studentId));
  const { data: types } = useSuspenseQuery(lessonTypesQuery());
  const { data: materials } = useSuspenseQuery(materialsQuery(studentId));
  const [view, setView] = useState<View>("semana");
  const [anchor, setAnchor] = useState(() => new Date());
  const [editing, setEditing] = useState<Lesson | null>(null);
  const [genOpen, setGenOpen] = useState(false);
  const today = new Date();
  const typeName = (id: string | null) => types.find((t) => t.id === id)?.name ?? "Aula";
  const matsBy = useMemo(() => {
    const m = new Map<string, Material[]>();
    materials.forEach((x) => m.set(x.lesson_id, [...(m.get(x.lesson_id) ?? []), x]));
    return m;
  }, [materials]);

  const given = lessons.filter((l) => l.status === "dada").length;
  const streak = weeklyStreak(lessons, today);

  function shift(dir: number) {
    const d = new Date(anchor);
    if (view === "semana") d.setDate(d.getDate() + 7 * dir);
    else if (view === "mes") d.setMonth(d.getMonth() + dir);
    else d.setFullYear(d.getFullYear() + dir);
    setAnchor(d);
  }

  const ws = startOfWeek(anchor);
  const we = new Date(ws); we.setDate(ws.getDate() + 6);
  const label =
    view === "semana"
      ? `${ws.getDate()} ${MONTHS_PT[ws.getMonth()]} – ${we.getDate()} ${MONTHS_PT[we.getMonth()]}`
      : view === "mes" ? `${MONTHS_FULL_PT[anchor.getMonth()]} ${anchor.getFullYear()}` : String(anchor.getFullYear());

  return (
    <div>
      <PageHeader eyebrow="Sua trilha" title="My Journey">
        {editable && (
          <Button variant="outline" onClick={() => setGenOpen(true)}><CalendarPlus className="size-4" /> Gerar aulas</Button>
        )}
      </PageHeader>

      <Rewards given={given} streak={streak} celebrate={!editable} studentId={studentId} />

      <div className="mt-8 grid grid-cols-1 gap-3 sm:flex sm:items-center sm:justify-between">
        <Tabs value={view} onValueChange={(v) => setView(v as View)}>
          <TabsList>
            <TabsTrigger value="semana">Semana</TabsTrigger>
            <TabsTrigger value="mes">Mês</TabsTrigger>
            <TabsTrigger value="ano">Ano</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="flex items-center gap-2">
          <Button size="icon" variant="ghost" onClick={() => shift(-1)} aria-label="Anterior"><ChevronLeft className="size-4" /></Button>
          <span className="min-w-40 text-center text-sm font-medium">{label}</span>
          <Button size="icon" variant="ghost" onClick={() => shift(1)} aria-label="Próximo"><ChevronRight className="size-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setAnchor(new Date())}>Hoje</Button>
        </div>
      </div>

      <div className="mt-6">
        {view === "semana" && <WeekView start={ws} lessons={lessons} typeName={typeName} matsBy={matsBy} onEdit={editable ? setEditing : undefined} />}
        {view === "mes" && <MonthView anchor={anchor} lessons={lessons} typeName={typeName} onEdit={editable ? setEditing : undefined} />}
        {view === "ano" && <YearView year={anchor.getFullYear()} lessons={lessons} />}
      </div>

      <Roadmap />

      {editable && editing && <LessonEditor lesson={editing} materials={matsBy.get(editing.id) ?? []} onClose={() => setEditing(null)} />}
      {editable && genOpen && <GenerateDialog onClose={() => setGenOpen(false)} />}
    </div>
  );
}

function Rewards({ given, streak, celebrate, studentId }: { given: number; streak: number; celebrate: boolean; studentId: string }) {
  const reached = reachedMilestones(given);
  const next = nextMilestone(given);
  const prev = reached[reached.length - 1] ?? 0;
  const [party, setParty] = useState<number | null>(null);
  const [dismissing, setDismissing] = useState(false);

  // Fade the celebration out smoothly, then remove it from the screen.
  useEffect(() => {
    if (party === null || !dismissing) return;
    const t = setTimeout(() => {
      setParty(null);
      setDismissing(false);
    }, 450);
    return () => clearTimeout(t);
  }, [party, dismissing]);

  // Auto-dismiss 5s after the badge appears. The timer lives in its own effect
  // keyed on the badge itself, so it survives re-renders of the page data.
  useEffect(() => {
    if (party === null || dismissing) return;
    localStorage.setItem(`fasten-milestone-${studentId}`, String(party));
    const t = setTimeout(() => setDismissing(true), 5000);
    return () => clearTimeout(t);
  }, [party, studentId, dismissing]);

  useEffect(() => {
    if (!celebrate || reached.length === 0) return;
    const key = `fasten-milestone-${studentId}`;
    const seen = Number(localStorage.getItem(key) ?? "0");
    const top = reached[reached.length - 1]!;
    if (top > seen) {
      setDismissing(false);
      setParty(top);
    }
    return undefined;
  }, [celebrate, reached.length, studentId]);

  function dismiss() {
    if (party !== null && !dismissing) setDismissing(true);
  }

  return (
    <div className="grid gap-4 md:grid-cols-[1fr_1fr_1.4fr]">
      <div className="card-soft p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Aulas concluídas</p>
        <p className="mt-2 font-display text-4xl">{given}</p>
        {next && (
          <>
            <ProgressBar className="mt-4" value={given - prev} max={next - prev} />
            <p className="mt-2 text-xs text-muted-foreground">Faltam {next - given} para o selo de {next} aulas</p>
          </>
        )}
      </div>
      <div className="card-soft p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Sequência</p>
        <p className="mt-2 flex items-center gap-2 font-display text-4xl">
          <Flame className={cn("size-7", streak > 0 ? "text-terracotta" : "text-muted-foreground/40")} />
          {streak}
        </p>
        <p className="mt-2 text-xs text-muted-foreground">{streak === 1 ? "semana" : "semanas"} seguidas sem falta</p>
      </div>
      <div className="card-soft p-5">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">Selos</p>
        <div className="mt-3 flex flex-wrap gap-3">
          {MILESTONES.map((m) => {
            const on = given >= m;
            return (
              <div key={m} className={cn("flex size-14 flex-col items-center justify-center rounded-full border-2 text-center transition-all", on ? "border-terracotta bg-terracotta-soft text-accent-foreground" : "border-dashed border-border text-muted-foreground/50")} title={m === 1 ? "1ª aula" : `${m} aulas`}>
                <Award className="size-4" />
                <span className="text-xs font-semibold">{m === 1 ? "1ª" : m}</span>
              </div>
            );
          })}
        </div>
      </div>
      {party !== null && (
        <div
          className={cn("fixed inset-0 z-50 flex items-center justify-center bg-background/40", dismissing && "animate-fade-out")}
          role="status"
          aria-live="polite"
          onClick={dismiss}
        >
          <div className="pointer-events-none absolute inset-x-0 top-1/4 flex justify-center gap-6">
            {Array.from({ length: 14 }).map((_, i) => (
              <span key={i} className={cn("animate-confetti block size-2 rounded-sm", i % 2 ? "bg-primary" : "bg-terracotta")} style={{ animationDelay: `${(i % 7) * 0.08}s` }} />
            ))}
          </div>
          <div className={cn("animate-pop card-soft relative px-10 py-8 text-center", dismissing && "animate-fade-out")}>
            <button
              type="button"
              onClick={(e) => { e.stopPropagation(); dismiss(); }}
              aria-label="Fechar comemoração"
              className="absolute right-2 top-2 rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
            <Award className="mx-auto size-10 text-terracotta" />
            <p className="mt-3 font-display text-2xl">{party === 1 ? "Primeira aula!" : `${party} aulas!`}</p>
            <p className="mt-1 text-sm text-muted-foreground">Novo selo conquistado. Keep going!</p>
          </div>
        </div>
      )}
    </div>
  );
}

function MaterialLinks({ items }: { items: Material[] }) {
  if (!items.length) return null;
  return (
    <ul className="mt-3 space-y-1">
      {items.map((m) => (
        <li key={m.id}>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              if (m.file_path) void openFile(m.file_path);
              else if (m.url) window.open(m.url, "_blank", "noopener");
            }}
            className="flex w-full min-w-0 items-center gap-1.5 text-left text-xs text-accent-foreground hover:underline"
          >
            {m.file_path ? <Paperclip className="size-3 shrink-0" /> : <Link2 className="size-3 shrink-0" />}
            <span className="truncate">{m.title}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}

function WeekView({ start, lessons, typeName, matsBy, onEdit }: { start: Date; lessons: Lesson[]; typeName: (id: string | null) => string; matsBy: Map<string, Material[]>; onEdit?: ((l: Lesson) => void) | undefined }) {
  const days = Array.from({ length: 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); return d; });
  const keys = new Set(days.map(toISODate));
  const wl = lessons.filter((l) => keys.has(l.lesson_date));
  const done = wl.filter((l) => l.status === "dada").length;
  const counted = wl.filter((l) => l.status !== "remarcada").length;
  const todayKey = toISODate(new Date());
  return (
    <div>
      <div className="card-soft mb-5 p-5">
        <div className="flex items-baseline justify-between text-sm">
          <span className="font-medium">{done} de {counted} aulas da semana</span>
          <span className="text-muted-foreground">{counted ? Math.round((done / counted) * 100) : 0}%</span>
        </div>
        <ProgressBar className="mt-3" value={done} max={counted} />
      </div>
      <div className="grid gap-3 md:grid-cols-7">
        {days.map((d) => {
          const k = toISODate(d);
          const dl = wl.filter((l) => l.lesson_date === k);
          return (
            <div key={k} className={cn("rounded-xl p-2", k === todayKey && "bg-terracotta-soft/50")}>
              <p className="mb-2 px-1 text-xs text-muted-foreground">
                <span className="font-medium text-foreground">{WEEKDAYS_SHORT[d.getDay()]}</span> {d.getDate()}
              </p>
              <div className="space-y-2">
                {dl.map((l) => (
                  <div
                    key={l.id}
                    onClick={onEdit ? () => onEdit(l) : undefined}
                    className={cn("card-soft p-3 transition-transform hover:-translate-y-0.5", onEdit && "cursor-pointer")}
                  >
                    <p className="text-xs text-muted-foreground">{l.start_time.slice(0, 5)}</p>
                    <p className="mt-0.5 text-sm font-medium">{typeName(l.lesson_type_id)}</p>
                    <div className="mt-2"><StatusPill status={l.status} /></div>
                    <MaterialLinks items={matsBy.get(l.id) ?? []} />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

const dot: Record<LessonStatus, string> = { agendada: "bg-muted-foreground/40", dada: "bg-success", falta: "bg-primary", remarcada: "bg-terracotta" };

function MonthView({ anchor, lessons, typeName, onEdit }: { anchor: Date; lessons: Lesson[]; typeName: (id: string | null) => string; onEdit?: ((l: Lesson) => void) | undefined }) {
  const y = anchor.getFullYear(), m = anchor.getMonth();
  const first = new Date(y, m, 1);
  const gridStart = startOfWeek(first);
  const cells = Array.from({ length: 42 }, (_, i) => { const d = new Date(gridStart); d.setDate(gridStart.getDate() + i); return d; });
  const prefix = `${y}-${String(m + 1).padStart(2, "0")}`;
  const ml = lessons.filter((l) => l.lesson_date.startsWith(prefix));
  const done = ml.filter((l) => l.status === "dada").length;
  const counted = ml.filter((l) => l.status !== "remarcada").length;
  return (
    <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
      <div className="card-soft p-5">
        <div className="mb-4">
          <div className="flex justify-between text-sm"><span className="font-medium">{done} de {counted} aulas no mês</span></div>
          <ProgressBar className="mt-3" value={done} max={counted} />
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-xs text-muted-foreground">
          {[1, 2, 3, 4, 5, 6, 0].map((w) => <div key={w} className="py-1">{WEEKDAYS_SHORT[w]}</div>)}
          {cells.map((d) => {
            const k = toISODate(d);
            const dl = lessons.filter((l) => l.lesson_date === k);
            return (
              <div key={k} className={cn("flex aspect-square flex-col items-center justify-center rounded-lg text-sm", d.getMonth() !== m && "opacity-30", dl.length && "bg-muted/60")}>
                <span className="text-foreground">{d.getDate()}</span>
                <span className="mt-1 flex gap-0.5">{dl.map((l) => <span key={l.id} className={cn("size-1.5 rounded-full", dot[l.status])} />)}</span>
              </div>
            );
          })}
        </div>
        <div className="mt-4 flex flex-wrap gap-4 text-xs text-muted-foreground">
          {(Object.keys(dot) as LessonStatus[]).map((s) => <span key={s} className="flex items-center gap-1.5"><span className={cn("size-2 rounded-full", dot[s])} />{s[0]!.toUpperCase() + s.slice(1)}</span>)}
        </div>
      </div>
      <div className="space-y-2">
        {ml.length === 0 && <p className="text-sm text-muted-foreground">Nenhuma aula neste mês.</p>}
        {ml.map((l) => (
          <div key={l.id} onClick={onEdit ? () => onEdit(l) : undefined} className={cn("card-soft grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 p-3", onEdit && "cursor-pointer")}>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{typeName(l.lesson_type_id)}</p>
              <p className="text-xs text-muted-foreground">{WEEKDAYS_SHORT[parseISODate(l.lesson_date).getDay()]}, {parseISODate(l.lesson_date).getDate()} · {l.start_time.slice(0, 5)}</p>
            </div>
            <StatusPill status={l.status} />
          </div>
        ))}
      </div>
    </div>
  );
}

function YearView({ year, lessons }: { year: number; lessons: Lesson[] }) {
  const yl = lessons.filter((l) => l.lesson_date.startsWith(String(year)));
  const data = MONTHS_PT.map((name, i) => ({
    name,
    aulas: yl.filter((l) => l.status === "dada" && parseISODate(l.lesson_date).getMonth() === i).length,
  }));
  const done = yl.filter((l) => l.status === "dada").length;
  const missed = yl.filter((l) => l.status === "falta").length;
  const freq = done + missed ? Math.round((done / (done + missed)) * 100) : 0;
  const totalBefore = lessons.filter((l) => l.status === "dada" && l.lesson_date < `${year}-01-01`).length;
  const ms = MILESTONES.filter((m) => m > totalBefore && m <= totalBefore + done);
  return (
    <div className="grid gap-5 lg:grid-cols-[1.6fr_1fr]">
      <div className="card-soft p-5">
        <p className="mb-4 text-sm font-medium">Aulas dadas por mês</p>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid vertical={false} stroke="var(--border)" />
              <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} stroke="var(--muted-foreground)" />
              <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={24} stroke="var(--muted-foreground)" />
              <Tooltip cursor={{ fill: "var(--muted)" }} contentStyle={{ borderRadius: 12, border: "1px solid var(--border)" }} />
              <Bar dataKey="aulas" fill="var(--terracotta)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="grid gap-4">
        <div className="card-soft p-5"><p className="text-xs uppercase tracking-wider text-muted-foreground">Total no ano</p><p className="mt-2 font-display text-4xl">{done}</p></div>
        <div className="card-soft p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Frequência</p>
          <p className="mt-2 font-display text-4xl">{freq}%</p>
          <ProgressBar className="mt-3" value={freq} max={100} />
        </div>
        <div className="card-soft p-5">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Marcos alcançados</p>
          <p className="mt-2 text-sm">{ms.length ? ms.map((m) => (m === 1 ? "1ª aula" : `${m} aulas`)).join(" · ") : "Nenhum marco neste ano ainda."}</p>
        </div>
      </div>
    </div>
  );
}

function LessonEditor({ lesson, materials, onClose }: { lesson: Lesson; materials: Material[]; onClose: () => void }) {
  const { studentId } = useHub();
  const { data: types } = useSuspenseQuery(lessonTypesQuery());
  const [status, setStatus] = useState<LessonStatus>(lesson.status);
  const [typeId, setTypeId] = useState(lesson.lesson_type_id ?? "");
  const [date, setDate] = useState(lesson.lesson_date);
  const [time, setTime] = useState(lesson.start_time.slice(0, 5));
  const [mTitle, setMTitle] = useState("");
  const [mUrl, setMUrl] = useState("");
  const [mFile, setMFile] = useState<File | null>(null);
  const keys = [["lessons", studentId], ["materials", studentId]];

  const save = useAction(async () => {
    check(await supabase.from("lessons").update({ status, lesson_type_id: typeId || null, lesson_date: date, start_time: time }).eq("id", lesson.id));
    onClose();
  }, keys, "Aula atualizada");
  const remove = useAction(async () => {
    check(await supabase.from("lessons").delete().eq("id", lesson.id));
    onClose();
  }, keys, "Aula excluída");
  const addMat = useAction(async () => {
    if (!mTitle.trim() || (!mUrl.trim() && !mFile)) throw new Error("Informe um título e um link ou arquivo.");
    const file_path = mFile ? await uploadFile(studentId, mFile) : null;
    check(await supabase.from("lesson_materials").insert({ lesson_id: lesson.id, student_id: studentId, title: mTitle.trim(), url: mUrl.trim() || null, file_path }));
    setMTitle(""); setMUrl(""); setMFile(null);
  }, keys, "Material anexado");
  const delMat = useAction(async (id: string) => check(await supabase.from("lesson_materials").delete().eq("id", id)), keys);

  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader><DialogTitle>Editar aula</DialogTitle></DialogHeader>
        <div className="grid gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5"><Label>Data</Label><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></div>
            <div className="space-y-1.5"><Label>Horário</Label><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={status} onValueChange={(v) => setStatus(v as LessonStatus)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="agendada">Agendada</SelectItem>
                  <SelectItem value="dada">Dada</SelectItem>
                  <SelectItem value="falta">Falta</SelectItem>
                  <SelectItem value="remarcada">Remarcada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Tipo de aula</Label>
              <Select value={typeId} onValueChange={setTypeId}>
                <SelectTrigger><SelectValue placeholder="Escolha" /></SelectTrigger>
                <SelectContent>{types.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          </div>
          <div className="rounded-lg border p-3">
            <p className="mb-2 text-sm font-medium">Materiais</p>
            <ul className="mb-3 space-y-1">
              {materials.map((m) => (
                <li key={m.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm">
                  <span className="flex min-w-0 items-center gap-1.5"><FileText className="size-3.5 shrink-0" /><span className="truncate">{m.title}</span></span>
                  <Button size="icon" variant="ghost" onClick={() => delMat.mutate(m.id)} aria-label="Remover material"><Trash2 className="size-3.5" /></Button>
                </li>
              ))}
              {!materials.length && <li className="text-xs text-muted-foreground">Nenhum material ainda.</li>}
            </ul>
            <div className="grid gap-2">
              <Input placeholder="Título do material" value={mTitle} onChange={(e) => setMTitle(e.target.value)} />
              <Input placeholder="Link (opcional)" value={mUrl} onChange={(e) => setMUrl(e.target.value)} />
              <Input type="file" onChange={(e) => setMFile(e.target.files?.[0] ?? null)} />
              <Button variant="outline" size="sm" onClick={() => addMat.mutate(undefined)} disabled={addMat.isPending}>Anexar material</Button>
            </div>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:justify-between">
          <Button variant="ghost" className="text-primary" onClick={() => confirm("Excluir esta aula?") && remove.mutate(undefined)}>Excluir aula</Button>
          <Button onClick={() => save.mutate(undefined)} disabled={save.isPending}>Salvar</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function GenerateDialog({ onClose }: { onClose: () => void }) {
  const { studentId } = useHub();
  const { data: student } = useSuspenseQuery(studentQuery(studentId));
  const now = new Date();
  const [from, setFrom] = useState(toISODate(now));
  const [to, setTo] = useState(toISODate(new Date(now.getFullYear(), now.getMonth() + 2, 0)));
  const gen = useAction(async () => {
    const dates = generateLessonDates(student.schedule, parseISODate(from), parseISODate(to));
    if (!dates.length) throw new Error("Nenhum dia de aula no período. Confira os dias fixos do aluno.");
    check(await supabase.from("lessons").upsert(
      dates.map((d) => ({ student_id: studentId, lesson_date: d.date, start_time: d.time })),
      { onConflict: "student_id,lesson_date,start_time", ignoreDuplicates: true },
    ));
    onClose();
  }, [["lessons", studentId]], "Aulas geradas");
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent>
        <DialogHeader><DialogTitle>Gerar aulas agendadas</DialogTitle></DialogHeader>
        <p className="text-sm text-muted-foreground">
          Dias fixos: {student.schedule.length ? student.schedule.map((s) => `${WEEKDAYS_SHORT[s.weekday]} ${s.time}`).join(", ") : "nenhum definido"}. Aulas que já existem não são duplicadas.
        </p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5"><Label>De</Label><Input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /></div>
          <div className="space-y-1.5"><Label>Até</Label><Input type="date" value={to} onChange={(e) => setTo(e.target.value)} /></div>
        </div>
        <DialogFooter><Button onClick={() => gen.mutate(undefined)} disabled={gen.isPending}>Gerar</Button></DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
