import baseData from "@/content/ko/vocab/base.json";
import hanjaData from "@/content/ko/vocab/hanja.json";
import extraData from "@/content/ko/vocab/hanviet-extra.json";
import { koVocabFiles } from "@/content/ko/vocab/vi";
import { koBatchSchema, type KoBaseEntry, type KoBatch, type KoEntry, type KoGrade } from "./vocab-schema";

export const koBase = baseData.entries as KoBaseEntry[];
export const koBaseById = new Map(koBase.map((e) => [e.id, e]));
export const hanjaReadings = (hanjaData as { chars: Record<string, { vi: string[]; ko: string[] }> }).chars;
export const hanVietExtra = (extraData as { chars: Record<string, string[]> }).chars;

export function koBatches(): KoBatch[] {
  return koVocabFiles.map((f) => koBatchSchema.parse(f));
}

export type KoWord = KoBaseEntry & KoEntry;

/** Written entries joined with the base list, in frequency order within each grade. */
export function koWords(grade?: KoGrade): KoWord[] {
  const out: KoWord[] = [];
  for (const batch of koBatches()) for (const e of batch.entries) out.push({ ...koBaseById.get(e.id)!, ...e });
  return out.filter((w) => !grade || w.grade === grade).sort((a, b) => a.grade.localeCompare(b.grade) || a.rank - b.rank);
}

export function koCounts() {
  const written = new Set(koWords().map((w) => w.id));
  return (["A", "B", "C"] as const).map((g) => ({
    grade: g,
    total: koBase.filter((e) => e.grade === g).length,
    written: koBase.filter((e) => e.grade === g && written.has(e.id)).length,
  }));
}
