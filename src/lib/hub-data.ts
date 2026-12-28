import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import type { ScheduleSlot } from "./hub-rules";

type T = Database["public"]["Tables"];
export type Student = Omit<T["students"]["Row"], "schedule"> & { schedule: ScheduleSlot[] };
export type Lesson = T["lessons"]["Row"];
export type LessonType = T["lesson_types"]["Row"];
export type Material = T["lesson_materials"]["Row"];
export type Homework = T["homework"]["Row"];
export type Word = T["words"]["Row"];
export type WordProgress = T["word_progress"]["Row"];
export type GrammarReview = T["grammar_reviews"]["Row"];
export type Payment = T["payments"]["Row"];
export type Contract = T["contracts"]["Row"];
export type RoadmapGrammarItem = T["roadmap_grammar_items"]["Row"];
export type RoadmapGrammarOverride = T["roadmap_grammar_overrides"]["Row"];

function must<D>(r: { data: D | null; error: { message: string } | null }): D {
  if (r.error) throw new Error(r.error.message);
  return r.data as D;
}

export const studentQuery = (id: string) =>
  queryOptions({
    queryKey: ["student", id],
    queryFn: async () => must(await supabase.from("students").select("*").eq("id", id).single()) as unknown as Student,
  });

export const studentsQuery = () =>
  queryOptions({
    queryKey: ["students"],
    queryFn: async () =>
      must(await supabase.from("students").select("*").order("full_name")) as unknown as Student[],
  });

export const lessonTypesQuery = () =>
  queryOptions({
    queryKey: ["lesson_types"],
    queryFn: async () => must(await supabase.from("lesson_types").select("*").order("position")),
  });

export const lessonsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["lessons", studentId],
    queryFn: async () =>
      must(await supabase.from("lessons").select("*").eq("student_id", studentId).order("lesson_date").order("start_time")),
  });

export const materialsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["materials", studentId],
    queryFn: async () => must(await supabase.from("lesson_materials").select("*").eq("student_id", studentId).order("created_at")),
  });

export const homeworkQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["homework", studentId],
    queryFn: async () => must(await supabase.from("homework").select("*").eq("student_id", studentId).order("sent_date", { ascending: false }).order("due_date", { ascending: false })),
  });

export const wordsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["words", studentId],
    queryFn: async () => must(await supabase.from("words").select("*").eq("student_id", studentId).order("lesson_date", { ascending: false }).order("word")),
  });

export const wordProgressQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["word_progress", studentId],
    queryFn: async () => must(await supabase.from("word_progress").select("*").eq("student_id", studentId)),
  });

export const grammarQuery = () =>
  queryOptions({
    queryKey: ["grammar"],
    queryFn: async () => must(await supabase.from("grammar_reviews").select("*").order("level").order("position")),
  });

export const grammarLevelsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["grammar_levels", studentId],
    queryFn: async () =>
      must(await supabase.from("student_grammar_levels").select("level").eq("student_id", studentId)).map((r) => r.level),
  });

export const roadmapGrammarQuery = () =>
  queryOptions({
    queryKey: ["roadmap_grammar"],
    queryFn: async () => must(await supabase.from("roadmap_grammar_items").select("*").order("stage_key").order("position")),
  });

export const roadmapGrammarOverridesQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["roadmap_grammar_overrides", studentId],
    queryFn: async () => must(await supabase.from("roadmap_grammar_overrides").select("*").eq("student_id", studentId)),
  });

export const paymentsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["payments", studentId],
    queryFn: async () => must(await supabase.from("payments").select("*").eq("student_id", studentId).order("ref_month", { ascending: false })),
  });

export const contractsQuery = (studentId: string) =>
  queryOptions({
    queryKey: ["contracts", studentId],
    queryFn: async () => must(await supabase.from("contracts").select("*").eq("student_id", studentId).order("signed_at", { ascending: false })),
  });

export async function openFile(path: string) {
  const w = window.open("", "_blank");
  const { data, error } = await supabase.storage.from("files").createSignedUrl(path, 300);
  if (error || !data) {
    w?.close();
    throw new Error("Não foi possível abrir o arquivo.");
  }
  if (w) w.location.href = data.signedUrl;
  else window.location.href = data.signedUrl;
}

export async function uploadFile(folder: string, file: File): Promise<string> {
  const safe = file.name.replace(/[^\w.\-]+/g, "_");
  const path = `${folder}/${crypto.randomUUID()}-${safe}`;
  const { error } = await supabase.storage.from("files").upload(path, file);
  if (error) throw new Error("Falha no envio do arquivo.");
  return path;
}
