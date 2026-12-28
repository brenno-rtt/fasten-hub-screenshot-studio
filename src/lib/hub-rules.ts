// Pure business rules for FastEN Hub (tested in src/test/hub-rules.test.ts).

export type LessonStatus = "agendada" | "dada" | "falta" | "remarcada";
export type ScheduleSlot = { weekday: number; time: string }; // weekday 0=Sunday

export const LEVELS = ["A1", "A2", "B1", "B2", "C1"] as const;
export const MILESTONES = [1, 10, 25, 50, 100] as const;

export function toISODate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function parseISODate(s: string): Date {
  const [y, m, d] = s.split("-").map(Number);
  return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}

/** Monday of the week containing d. */
export function startOfWeek(d: Date): Date {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const diff = (r.getDay() + 6) % 7;
  r.setDate(r.getDate() - diff);
  return r;
}

/** Dates (inclusive range) that match the fixed schedule. */
export function generateLessonDates(
  schedule: ScheduleSlot[],
  from: Date,
  to: Date,
): { date: string; time: string }[] {
  const out: { date: string; time: string }[] = [];
  const cur = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const end = new Date(to.getFullYear(), to.getMonth(), to.getDate());
  while (cur <= end) {
    for (const s of schedule) {
      if (s.weekday === cur.getDay()) out.push({ date: toISODate(cur), time: s.time });
    }
    cur.setDate(cur.getDate() + 1);
  }
  return out;
}

/**
 * Streak = consecutive weeks, counting back from the latest week with a past lesson,
 * where the student had at least one lesson given and no absence ("falta").
 */
export function weeklyStreak(
  lessons: { lesson_date: string; status: LessonStatus }[],
  today: Date,
): number {
  const byWeek = new Map<string, LessonStatus[]>();
  for (const l of lessons) {
    const d = parseISODate(l.lesson_date);
    if (d > today) continue;
    const k = toISODate(startOfWeek(d));
    const arr = byWeek.get(k) ?? [];
    arr.push(l.status);
    byWeek.set(k, arr);
  }
  let week = startOfWeek(today);
  // If the current week has nothing resolved yet, start from last week.
  const cur = byWeek.get(toISODate(week));
  if (!cur || !cur.some((s) => s === "dada" || s === "falta")) week.setDate(week.getDate() - 7);
  let streak = 0;
  for (;;) {
    const st = byWeek.get(toISODate(week));
    if (!st || st.includes("falta") || !st.includes("dada")) break;
    streak++;
    week = new Date(week.getFullYear(), week.getMonth(), week.getDate() - 7);
  }
  return streak;
}

export function reachedMilestones(given: number): number[] {
  return MILESTONES.filter((m) => given >= m);
}

export function nextMilestone(given: number): number | null {
  return MILESTONES.find((m) => given < m) ?? null;
}

export function isHomeworkOverdue(h: { done: boolean; due_date: string }, today: Date): boolean {
  return !h.done && parseISODate(h.due_date) < new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

export type PaymentDisplayStatus = "pago" | "pendente" | "atrasado";
export function paymentStatus(
  p: { status: "pago" | "pendente"; due_date: string },
  today: Date,
): PaymentDisplayStatus {
  if (p.status === "pago") return "pago";
  return parseISODate(p.due_date) < new Date(today.getFullYear(), today.getMonth(), today.getDate())
    ? "atrasado"
    : "pendente";
}

/** Flashcard weight: words missed more often (and not yet mastered) come back more. */
export function flashcardWeight(p?: { known_count: number; unknown_count: number; streak: number }): number {
  if (!p) return 3;
  return Math.max(1, 1 + p.unknown_count * 2 - p.streak);
}

/** Build a review deck where each word appears `weight` times, then shuffle with the given rng. */
export function buildDeck<T extends { id: string }>(
  words: T[],
  progress: Map<string, { known_count: number; unknown_count: number; streak: number }>,
  rng: () => number = Math.random,
  maxSize = 20,
): T[] {
  const pool: T[] = [];
  for (const w of words) {
    const n = Math.min(4, flashcardWeight(progress.get(w.id)));
    for (let i = 0; i < n; i++) pool.push(w);
  }
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j]!, pool[i]!];
  }
  // avoid immediate repeats
  const deck: T[] = [];
  for (const w of pool) {
    if (deck.length >= maxSize) break;
    if (deck[deck.length - 1]?.id === w.id) continue;
    deck.push(w);
  }
  return deck;
}

export const WEEKDAYS_PT = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
export const WEEKDAYS_SHORT = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];
export const MONTHS_PT = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const MONTHS_FULL_PT = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];

export function formatDateBR(iso: string): string {
  const d = parseISODate(iso);
  return `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}/${d.getFullYear()}`;
}

export function formatBRL(v: number): string {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

export type RoadmapStatus = "not_started" | "in_progress" | "completed" | "review";
/** Roadmap progress: share of stages marked "completed", rounded to whole percent. */
export function roadmapPercent(completed: number, total: number): number {
  return total > 0 ? Math.round((Math.min(completed, total) / total) * 100) : 0;
}


export type GrammarItemRule = {
  item_key: string;
  stage_key: string;
  text: string;
  grammar_review_id: string | null;
  position: number;
};
export type GrammarOverrideRule = {
  item_key: string;
  text: string;
  grammar_review_id: string | null;
};
export type GrammarDisplayItem = {
  key: string;
  stageKey: string;
  text: string;
  grammarReviewId: string | null;
  position: number;
  customized: boolean;
};

/** A student's override replaces text/link, never the stable item key used by progress. */
export function mergeGrammarItems(items: GrammarItemRule[], overrides: GrammarOverrideRule[]): GrammarDisplayItem[] {
  const byKey = new Map(overrides.map((o) => [o.item_key, o]));
  return items.map((item) => {
    const override = byKey.get(item.item_key);
    return {
      key: item.item_key,
      stageKey: item.stage_key,
      text: override?.text ?? item.text,
      grammarReviewId: override ? override.grammar_review_id : item.grammar_review_id,
      position: item.position,
      customized: Boolean(override),
    };
  });
}

export function homeworkMonthKey(h: { sent_date: string }): string {
  return h.sent_date.slice(0, 7);
}

export function homeworkMonthRows<T extends { sent_date: string }>(rows: T[], year: number, month: number): T[] {
  const prefix = `${year}-${String(month).padStart(2, "0")}`;
  return rows.filter((row) => homeworkMonthKey(row) === prefix);
}
