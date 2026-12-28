import { describe, expect, it } from "vitest";
import {
  buildDeck,
  flashcardWeight,
  generateLessonDates,
  isHomeworkOverdue,
  paymentStatus,
  reachedMilestones,
  weeklyStreak,
  homeworkMonthRows,
  mergeGrammarItems,
  roadmapPercent,
} from "@/lib/hub-rules";

const today = new Date(2026, 10, 25); // Wed 25 Nov 2026

describe("generateLessonDates", () => {
  it("creates one lesson per matching weekday", () => {
    const r = generateLessonDates([{ weekday: 1, time: "18:00" }, { weekday: 3, time: "18:00" }], new Date(2026, 10, 23), new Date(2026, 10, 29));
    expect(r.map((x) => x.date)).toEqual(["2026-11-23", "2026-11-25"]);
  });
});

describe("weeklyStreak", () => {
  it("counts consecutive weeks without absences", () => {
    const l = [
      { lesson_date: "2026-11-23", status: "dada" as const },
      { lesson_date: "2026-11-16", status: "dada" as const },
      { lesson_date: "2026-11-09", status: "dada" as const },
      { lesson_date: "2026-11-02", status: "falta" as const },
    ];
    expect(weeklyStreak(l, today)).toBe(3);
  });
  it("an absence in the latest week resets the streak", () => {
    expect(weeklyStreak([{ lesson_date: "2026-11-23", status: "falta" }, { lesson_date: "2026-11-16", status: "dada" }], today)).toBe(0);
  });
});

describe("milestones", () => {
  it("unlocks 1 and 10 at 12 lessons", () => expect(reachedMilestones(12)).toEqual([1, 10]));
});

describe("overdue rules", () => {
  it("pending homework past the due date is overdue", () => {
    expect(isHomeworkOverdue({ done: false, due_date: "2026-11-24" }, today)).toBe(true);
    expect(isHomeworkOverdue({ done: true, due_date: "2026-11-24" }, today)).toBe(false);
    expect(isHomeworkOverdue({ done: false, due_date: "2026-11-25" }, today)).toBe(false);
  });
  it("unpaid fee past due shows as atrasado", () => {
    expect(paymentStatus({ status: "pendente", due_date: "2026-11-10" }, today)).toBe("atrasado");
    expect(paymentStatus({ status: "pendente", due_date: "2026-12-10" }, today)).toBe("pendente");
    expect(paymentStatus({ status: "pago", due_date: "2026-11-10" }, today)).toBe("pago");
  });
});

describe("flashcards", () => {
  it("missed words weigh more than known words", () => {
    expect(flashcardWeight({ known_count: 0, unknown_count: 3, streak: 0 })).toBeGreaterThan(flashcardWeight({ known_count: 5, unknown_count: 0, streak: 5 }));
  });
  it("deck includes missed words more often", () => {
    const words = [{ id: "a" }, { id: "b" }];
    const p = new Map([["a", { known_count: 0, unknown_count: 3, streak: 0 }], ["b", { known_count: 4, unknown_count: 0, streak: 4 }]]);
    let s = 1;
    const deck = buildDeck(words, p, () => ((s = (s * 9301 + 49297) % 233280) / 233280), 50);
    expect(deck.filter((w) => w.id === "a").length).toBeGreaterThan(deck.filter((w) => w.id === "b").length);
  });
});

describe("Grammar da trilha", () => {
  it("usa a personalização sem alterar o padrão nem a chave do progresso", () => {
    const items = [{ item_key: "s1.g0", stage_key: "s1", text: "Present Simple", grammar_review_id: "review-a", position: 0 }];
    const personalized = mergeGrammarItems(items, [{ item_key: "s1.g0", text: "Present Simple — revisão", grammar_review_id: "review-b" }]);
    expect(personalized[0]).toMatchObject({ key: "s1.g0", text: "Present Simple — revisão", grammarReviewId: "review-b", customized: true });
    expect(mergeGrammarItems(items, [])[0]).toMatchObject({ key: "s1.g0", text: "Present Simple", grammarReviewId: "review-a", customized: false });
  });
});

describe("Homework por mês", () => {
  it("agrupa pela data de envio, não pela data da aula", () => {
    const rows = [
      { id: "a", sent_date: "2027-02-03", lesson_date: "2027-01-20", done: false },
      { id: "b", sent_date: "2027-01-28", lesson_date: "2027-02-01", done: false },
    ];
    expect(homeworkMonthRows(rows, 2027, 2).map((row) => row.id)).toEqual(["a"]);
  });
});

describe("roadmapPercent", () => {
  it("counts completed stages out of all stages", () => {
    expect(roadmapPercent(3, 11)).toBe(27);
    expect(roadmapPercent(0, 0)).toBe(0);
  });
});
