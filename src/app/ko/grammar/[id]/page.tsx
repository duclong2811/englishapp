import type { Metadata } from "next";
import { clip } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookFooter } from "@/components/book/book-parts";
import { LessonText } from "@/components/grammar/lesson-text";
import { KoLessonView } from "@/components/ko/ko-lesson-view";
import { KoreanVoiceNote } from "@/components/ko/ko-speak";
import { getKoGrammarLesson, KO_GRAMMAR_LESSONS, koLevelOf } from "@/content/ko/grammar";

export function generateStaticParams() {
  return KO_GRAMMAR_LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/ko/grammar/[id]">): Promise<Metadata> {
  const l = getKoGrammarLesson((await params).id);
  if (!l) return { title: "Ngữ pháp" };
  return { title: `${l.title} – ngữ pháp tiếng Hàn sơ cấp`, description: clip(l.summary), alternates: { canonical: `/ko/grammar/${l.id}` } };
}

export default async function KoGrammarLessonPage({ params }: PageProps<"/ko/grammar/[id]">) {
  const lesson = getKoGrammarLesson((await params).id);
  if (!lesson) notFound();
  const i = KO_GRAMMAR_LESSONS.indexOf(lesson);
  const next = KO_GRAMMAR_LESSONS[i + 1];
  const level = koLevelOf(lesson.id) === 1 ? "Sơ cấp 1" : "Sơ cấp 2";

  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href="/ko/grammar" className="back-link">
        Ngữ pháp
      </Link>
      <div className="mt-3">
        <KoreanVoiceNote />
      </div>
      <KoLessonView lesson={lesson} kicker={`${level} · Bài ${i + 1}`} next={next ? { id: next.id, title: next.title } : null} />
      <LessonText lesson={lesson} lang="ko" />
      <BookFooter book={lesson.book} />
    </div>
  );
}
