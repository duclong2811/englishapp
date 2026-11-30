// Korean beginner grammar (TOPIK 1–2), written for Vietnamese learners.
// Each unit's lessons use the shared lesson format (src/lib/grammar/schema.ts); the fields named
// `en` hold Korean text. How to write them: docs/ko-grammar-brief.md.

import type { GrammarLesson } from "@/lib/grammar/schema";
import { UNIT_1 } from "./full/unit1";
import { UNIT_2 } from "./full/unit2";
import { UNIT_3 } from "./full/unit3";
import { UNIT_4 } from "./full/unit4";
import { UNIT_5 } from "./full/unit5";
import { UNIT_6 } from "./full/unit6";
import { UNIT_7 } from "./full/unit7";
import { UNIT_8 } from "./full/unit8";

/** `level`: 1 = Sơ cấp 1 (TOPIK 1), 2 = Sơ cấp 2 (TOPIK 2). */
export type KoGrammarUnit = { id: string; title: string; level: 1 | 2; lessons: GrammarLesson[] };

export const KO_GRAMMAR_UNITS: KoGrammarUnit[] = [
  { id: "intro", title: "Giới thiệu bản thân", level: 1, lessons: UNIT_1 },
  { id: "basic", title: "Câu đơn giản", level: 1, lessons: UNIT_2 },
  { id: "time", title: "Thời gian, con số và phủ định", level: 1, lessons: UNIT_3 },
  { id: "wants", title: "Muốn, có thể, mời", level: 1, lessons: UNIT_4 },
  { id: "linking", title: "Nối câu", level: 2, lessons: UNIT_5 },
  { id: "plans", title: "Kế hoạch và đề nghị", level: 2, lessons: UNIT_6 },
  { id: "aspects", title: "Đang làm, đã thử, phải, nếu", level: 2, lessons: UNIT_7 },
  { id: "describe", title: "Mô tả, so sánh và xưng hô", level: 2, lessons: UNIT_8 },
];

export const KO_GRAMMAR_LESSONS: GrammarLesson[] = KO_GRAMMAR_UNITS.flatMap((u) => u.lessons);
export const getKoGrammarLesson = (id: string) => KO_GRAMMAR_LESSONS.find((l) => l.id === id);
export const koLevelOf = (id: string) => KO_GRAMMAR_UNITS.find((u) => u.lessons.some((l) => l.id === id))?.level ?? 1;
