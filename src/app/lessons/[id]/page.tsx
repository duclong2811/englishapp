import type { Metadata } from "next";
import { clip, jsonLd, SITE_URL } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookFooter } from "@/components/book/book-parts";
import { LessonText } from "@/components/grammar/lesson-text";
import { LessonView } from "@/components/grammar/lesson-view";
import { getGrammarLesson, getGrammarLessons, getSyllabus, neighbours } from "@/lib/grammar/lessons";

export async function generateStaticParams() {
  return (await getGrammarLessons()).map((l) => ({ id: l.id }));
}

export const dynamicParams = false;

export async function generateMetadata({ params }: PageProps<"/lessons/[id]">): Promise<Metadata> {
  const { id } = await params;
  const lesson = await getGrammarLesson(id);
  if (!lesson) return { title: "Bài học" };
  return {
    title: `${lesson.title} (ngữ pháp ${lesson.level})`,
    description: clip(`${lesson.summary} Giải thích bằng tiếng Việt, ví dụ có phát âm, lỗi thường gặp và bài tập có chấm điểm.`),
    alternates: { canonical: `/lessons/${lesson.id}` },
  };
}

export default async function GrammarLessonPage({ params }: PageProps<"/lessons/[id]">) {
  const { id } = await params;
  const lesson = await getGrammarLesson(id);
  if (!lesson) notFound();
  const number = (await getSyllabus(lesson.level)).find((s) => s.id === id)?.number;
  const { next } = await neighbours(id);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "LearningResource",
          name: lesson.title,
          description: lesson.summary,
          inLanguage: "vi",
          educationalLevel: lesson.level,
          learningResourceType: "Bài học ngữ pháp",
          teaches: lesson.title,
          isAccessibleForFree: true,
          url: `${SITE_URL}/lessons/${lesson.id}`,
          provider: { "@type": "Organization", name: "Vở tiếng Anh", url: SITE_URL },
        })}
      />
      <Link href="/lessons" className="back-link">
        Bài học
      </Link>
      <LessonView lesson={lesson} kicker={`Ngữ pháp ${lesson.level} · Bài ${number}`} next={next ? { id: next.id, title: next.title } : null} />
      <LessonText lesson={lesson} />
      <BookFooter book={lesson.book} />
    </>
  );
}
