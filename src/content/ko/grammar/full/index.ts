import type { GrammarLesson } from "@/lib/grammar/schema";
import { UNIT_1 } from "./unit1";
import { UNIT_2 } from "./unit2";
import { UNIT_3 } from "./unit3";
import { UNIT_4 } from "./unit4";
import { UNIT_5 } from "./unit5";
import { UNIT_6 } from "./unit6";
import { UNIT_7 } from "./unit7";
import { UNIT_8 } from "./unit8";

/** Korean lessons already rewritten in the full lesson format; the others still use the short format. */
export const KO_FULL_LESSONS: GrammarLesson[] = [...UNIT_1, ...UNIT_2, ...UNIT_3, ...UNIT_4, ...UNIT_5, ...UNIT_6, ...UNIT_7, ...UNIT_8];
export const getKoFullLesson = (id: string) => KO_FULL_LESSONS.find((l) => l.id === id);
