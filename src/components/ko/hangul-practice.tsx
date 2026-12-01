"use client";

import { recordActivity } from "@/lib/habit/activity";

import { getHangulLesson } from "@/content/ko/hangul";
import { buildHangulQuiz } from "@/lib/ko/hangul-quiz";
import { saveHangulScore } from "@/lib/ko/hangul-progress";
import { KoQuiz } from "./ko-quiz";

/** Practice at the end of a Hangul lesson: ten questions, best score saved. */
export function HangulPractice({ lessonId, next }: { lessonId: string; next: { href: string; title: string } | null }) {
  const lesson = getHangulLesson(lessonId)!;
  return (
    <KoQuiz
      build={(canListen) => buildHangulQuiz(lesson, canListen)}
      intro="10 câu ngắn để nhớ bài: nhìn chữ, chọn cách đọc, nghe và chọn chữ khi máy có giọng tiếng Hàn."
onFinish={(pct) => {
        saveHangulScore(lesson.id, pct);
        recordActivity("grammar");
      }}
      next={next}
    />
  );
}
