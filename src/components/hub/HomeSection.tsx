import { useSuspenseQuery } from "@tanstack/react-query";
import { CalendarClock, ClipboardList, Flame, Sparkles } from "lucide-react";
import { homeworkQuery, lessonsQuery, lessonTypesQuery, studentQuery, wordsQuery } from "@/lib/hub-data";
import { formatDateBR, isHomeworkOverdue, parseISODate, startOfWeek, toISODate, weeklyStreak, WEEKDAYS_PT } from "@/lib/hub-rules";
import { useHub } from "./context";
import { ProgressBar } from "./ui";
import { SpeakButton } from "./WordBank";

export function HomeSection() {
  const { studentId } = useHub();
  const { data: student } = useSuspenseQuery(studentQuery(studentId));
  const { data: lessons } = useSuspenseQuery(lessonsQuery(studentId));
  const { data: types } = useSuspenseQuery(lessonTypesQuery());
  const { data: hw } = useSuspenseQuery(homeworkQuery(studentId));
  const { data: words } = useSuspenseQuery(wordsQuery(studentId));
  const today = new Date();
  const todayKey = toISODate(today);
  const next = lessons.find((l) => l.status === "agendada" && l.lesson_date >= todayKey);
  const ws = startOfWeek(today);
  const we = new Date(ws); we.setDate(ws.getDate() + 6);
  const week = lessons.filter((l) => l.lesson_date >= toISODate(ws) && l.lesson_date <= toISODate(we) && l.status !== "remarcada");
  const weekDone = week.filter((l) => l.status === "dada").length;
  const pending = hw.filter((h) => !h.done);
  const lastDate = words[0]?.lesson_date;
  const lastWords = words.filter((w) => w.lesson_date === lastDate).slice(0, 8);
  const streak = weeklyStreak(lessons, today);
  const first = student.full_name.split(" ")[0];
  const hour = today.getHours();
  const hello = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:flex sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.2em] text-terracotta">{hello}</p>
          <h1 className="text-4xl sm:text-5xl">Olá, {first}!</h1>
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full border bg-card px-4 py-1.5 text-sm">Nível <strong className="font-display text-lg text-primary">{student.level}</strong></span>
          <span className="flex items-center gap-1.5 rounded-full border bg-card px-4 py-1.5 text-sm"><Flame className="size-4 text-terracotta" /> {streak} {streak === 1 ? "semana" : "semanas"}</span>
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <div className="card-soft relative overflow-hidden p-6">
          <div aria-hidden className="absolute -right-6 -top-6 size-28 rounded-full bg-terracotta-soft" />
          <p className="relative flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><CalendarClock className="size-4" /> Próxima aula</p>
          {next ? (
            <div className="relative mt-4">
              <p className="font-display text-3xl">{WEEKDAYS_PT[parseISODate(next.lesson_date).getDay()]}, {formatDateBR(next.lesson_date).slice(0, 5)}</p>
              <p className="mt-1 text-muted-foreground">{next.start_time.slice(0, 5)} · {types.find((t) => t.id === next.lesson_type_id)?.name ?? "Aula"}</p>
            </div>
          ) : <p className="relative mt-4 text-muted-foreground">Nenhuma aula agendada.</p>}
        </div>
        <div className="card-soft p-6">
          <p className="text-xs uppercase tracking-wider text-muted-foreground">Progresso da semana</p>
          <p className="mt-4 font-display text-3xl">{weekDone} <span className="text-lg text-muted-foreground">de {week.length} aulas</span></p>
          <ProgressBar className="mt-4" value={weekDone} max={week.length} />
        </div>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card-soft p-6">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><ClipboardList className="size-4" /> Homework pendente</p>
          {pending.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Tudo em dia!</p> : (
            <ul className="mt-4 space-y-3">
              {pending.slice(0, 4).map((h) => (
                <li key={h.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  {h.doc_url ? <a href={h.doc_url} target="_blank" rel="noopener noreferrer" className="truncate text-sm font-medium hover:underline">{h.title}</a> : <span className="truncate text-sm font-medium">{h.title}</span>}
                  <span className={isHomeworkOverdue(h, today) ? "text-xs font-medium text-primary" : "text-xs text-muted-foreground"}>{isHomeworkOverdue(h, today) ? "Atrasado" : `até ${formatDateBR(h.due_date).slice(0, 5)}`}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="card-soft p-6">
          <p className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground"><Sparkles className="size-4" /> Palavras da última aula {lastDate && `· ${formatDateBR(lastDate).slice(0, 5)}`}</p>
          {lastWords.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Nenhuma palavra ainda.</p> : (
            <ul className="mt-3 grid gap-x-4 sm:grid-cols-2">
              {lastWords.map((w) => (
                <li key={w.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center border-b border-dashed py-1">
                  <span className="min-w-0 truncate text-sm"><span className="font-medium">{w.word}</span> <span className="text-muted-foreground">· {w.translation}</span></span>
                  <SpeakButton text={w.word} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
