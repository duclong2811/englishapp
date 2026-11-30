import type { GrammarLesson } from "@/lib/grammar/schema";
import { UNIT_1 } from "./unit1";

/** Korean lessons already rewritten in the full lesson format; the others still use the short format. */
export const KO_FULL_LESSONS: GrammarLesson[] = [...UNIT_1];
export const getKoFullLesson = (id: string) => KO_FULL_LESSONS.find((l) => l.id === id);
