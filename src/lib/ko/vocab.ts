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

export const KO_SET_SIZE = 10;

/** Written words of a grade in groups of ten, in frequency order. Sets stay stable as batches of 100 are added. */
export function koSets(grade: KoGrade): KoWord[][] {
  const words = koWords(grade);
  const sets: KoWord[][] = [];
  for (let i = 0; i < words.length; i += KO_SET_SIZE) sets.push(words.slice(i, i + KO_SET_SIZE));
  return sets;
}

/** What the learning and review screens need of a word. */
export type KoCard = {
  id: string;
  word: string;
  spoken?: string;
  hanja?: string;
  hanViet?: string;
  meanings: { pos: string; vi: string }[];
  example: { ko: string; vi: string };
  note?: string;
};

export function toKoCard(w: KoWord): KoCard {
  return { id: w.id, word: w.word, spoken: w.spoken, hanja: w.hanja, hanViet: w.hanViet, meanings: w.meanings, example: w.examples[0], note: w.note };
}
