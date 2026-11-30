import { z } from "zod";
import topicsA from "@/content/ko/vocab/topics-a.json";
import type { KoGrade } from "./vocab-schema";

export const koTopicsFileSchema = z.object({
  about: z.string(),
  topics: z.array(
    z.object({
      id: z.string().regex(/^ko-[abc]-[a-z0-9-]+$/),
      title: z.string().min(1),
      description: z.string().min(1),
      words: z.array(z.string()).min(1),
    }),
  ),
});

export type KoTopic = z.infer<typeof koTopicsFileSchema>["topics"][number] & { grade: KoGrade; sets: string[][] };

/** About ten words per set, split as evenly as possible. */
export function splitKoSets(ids: string[], size = 10): string[][] {
  const n = Math.max(1, Math.ceil(ids.length / size));
  return Array.from({ length: n }, (_, i) => ids.slice(Math.floor((i * ids.length) / n), Math.floor(((i + 1) * ids.length) / n)));
}

const FILES: Partial<Record<KoGrade, unknown>> = { A: topicsA };

/** Topics of a grade, in learning order. Empty until the grade's topic file is written. */
export function koTopics(grade: KoGrade): KoTopic[] {
  const file = FILES[grade];
  if (!file) return [];
  return koTopicsFileSchema.parse(file).topics.map((t) => ({ ...t, grade, sets: splitKoSets(t.words) }));
}

/** Every topic of every grade that has topics. */
export function allKoTopics(): KoTopic[] {
  return (["A", "B", "C"] as const).flatMap((g) => koTopics(g));
}

export const getKoTopic = (id: string) => allKoTopics().find((t) => t.id === id);
