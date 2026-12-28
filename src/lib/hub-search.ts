import { z } from "zod";

export const homeworkSearchSchema = z.object({
  ano: z.number().int().default(0).catch(0),
  mes: z.number().int().default(0).catch(0),
  filtro: z.string().default("pendentes").catch("pendentes"),
});

export type HomeworkSearch = z.infer<typeof homeworkSearchSchema>;
