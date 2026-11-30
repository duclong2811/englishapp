"use client";

import { LessonView } from "@/components/grammar/lesson-view";
import { StudyLangProvider } from "@/components/study-lang";
import type { GrammarLesson } from "@/lib/grammar/schema";
import { koGrammarScores } from "@/lib/ko/grammar-progress";

/** A Korean grammar lesson in the same lesson screens as English. */
export function KoLessonView(props: { lesson: GrammarLesson; kicker: string; next: { id: string; title: string } | null }) {
  return (
    <StudyLangProvider lang="ko">
      <LessonView {...props} scores={koGrammarScores} />
    </StudyLangProvider>
  );
}
