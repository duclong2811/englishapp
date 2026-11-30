import { z } from "zod";

// Format of the Korean vocabulary that GPT writes (docs/ko-vocab-brief.md).
// The word list itself comes from src/content/ko/vocab/base.json.

export const KO_POS = ["noun", "verb", "adjective", "adverb", "pronoun", "numeral", "determiner", "interjection", "bound-noun", "auxiliary", "proper-noun", "contraction"] as const;
export type KoPos = (typeof KO_POS)[number];

export const KO_GRADES = { A: "Sơ cấp", B: "Trung cấp", C: "Cao cấp" } as const;
export type KoGrade = keyof typeof KO_GRADES;

/** Hangul syllables only (no spaces). */
export const HANGUL_WORD = /^[가-힣]+$/;
export const HAS_HANGUL = /[가-힣ㄱ-ㆎ]/;

const example = z
  .object({
    ko: z.string().min(2).max(80),
    vi: z.string().min(2).max(160),
  })
  .strict();

export const koEntrySchema = z
  .object({
    id: z.string().min(1),
    /** Most common sense first. */
    meanings: z
      .array(z.object({ pos: z.enum(KO_POS), vi: z.string().min(1).max(80) }).strict())
      .min(1)
      .max(3),
    /** Standard pronunciation, only when it differs from the spelling (음악 → 으막). */
    spoken: z.string().regex(HANGUL_WORD).optional(),
    /** Hán Việt reading of the Chinese characters given in base.json, one syllable per character. */
    hanViet: z.string().min(1).optional(),
    examples: z.array(example).min(1).max(2),
    /** Short usage note in Vietnamese (honorific form, register, common mistake). */
    note: z.string().min(5).max(200).optional(),
  })
  .strict();

export const koBatchSchema = z
  .object({
    grade: z.enum(["A", "B", "C"]),
    batch: z.number().int().min(1),
    entries: z.array(koEntrySchema).min(1).max(100),
  })
  .strict();

export type KoEntry = z.infer<typeof koEntrySchema>;
export type KoBatch = z.infer<typeof koBatchSchema>;

export type KoBaseEntry = {
  id: string;
  word: string;
  pos: KoPos[];
  hanja?: string;
  note?: string;
  grade: KoGrade;
  rank: number;
};
