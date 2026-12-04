import type { Metadata } from "next";
import { clip } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Illustration } from "@/components/illustration";
import { KoTopicSets } from "@/components/ko/ko-topics";
import { KoreanVoiceNote } from "@/components/ko/ko-speak";
import { allKoTopics, getKoTopic } from "@/lib/ko/topics";
import { koBaseById, koWords } from "@/lib/ko/vocab";
import { KO_GRADES } from "@/lib/ko/vocab-schema";

export function generateStaticParams() {
  const topics = allKoTopics();
  // A dynamic segment needs at least one param to build; it 404s until topics exist.
  return topics.length ? topics.map((t) => ({ id: t.id })) : [{ id: "none" }];
}

export async function generateMetadata({ params }: PageProps<"/ko/vocabulary/topic/[id]">): Promise<Metadata> {
  const t = getKoTopic((await params).id);
  if (!t) return { title: "Chủ đề" };
  return {
    title: `Từ vựng tiếng Hàn chủ đề ${t.title.toLowerCase()}`,
    description: clip(`${t.description} ${t.words.length} từ có nghĩa tiếng Việt, âm Hán Việt, cách đọc và câu ví dụ.`),
    alternates: { canonical: `/ko/vocabulary/topic/${t.id}` },
  };
}

export default async function KoTopicPage({ params }: PageProps<"/ko/vocabulary/topic/[id]">) {
  const topic = getKoTopic((await params).id);
  if (!topic) notFound();
  const meaning = new Map(koWords(topic.grade).map((w) => [w.id, w.meanings[0].vi]));
  const sets = topic.sets.map((ids) => ids.map((id) => ({ id, word: koBaseById.get(id)!.word, meaning: meaning.get(id) ?? "" })));
  const grade = topic.grade.toLowerCase();

  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href={`/ko/vocabulary/${grade}`} className="back-link">
        Từ vựng {KO_GRADES[topic.grade].toLowerCase()}
      </Link>
      <header className="mb-6 mt-3">
        <div className="flex items-start gap-3 sm:gap-4">
          <Illustration id={topic.id} size={64} />
          <div className="min-w-0">
            <p className="text-sm font-medium text-ink-soft tabular-nums">
              {KO_GRADES[topic.grade]} · {topic.words.length} từ
            </p>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{topic.title}</h1>
          </div>
        </div>
        <p className="mt-3 text-lg text-ink-soft text-pretty">{topic.description}</p>
      </header>
      <div className="mb-6">
        <KoreanVoiceNote />
      </div>
      <KoTopicSets topicId={topic.id} sets={sets} />
    </div>
  );
}
