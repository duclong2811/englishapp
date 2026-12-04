import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KoLearnSet } from "@/components/ko/ko-learn-set";
import { KoreanVoiceNote } from "@/components/ko/ko-speak";
import { allKoTopics, getKoTopic, koTopics } from "@/lib/ko/topics";
import { koWords, toKoCard } from "@/lib/ko/vocab";

export function generateStaticParams() {
  const params = allKoTopics().flatMap((t) => t.sets.map((_, i) => ({ id: t.id, set: String(i + 1) })));
  return params.length ? params : [{ id: "none", set: "1" }];
}

export async function generateMetadata({ params }: PageProps<"/ko/vocabulary/topic/[id]/[set]">): Promise<Metadata> {
  const { id, set } = await params;
  return { robots: NOINDEX, title: `Bộ ${set} · ${getKoTopic(id)?.title ?? "Chủ đề"}` };
}

export default async function KoTopicSetPage({ params }: PageProps<"/ko/vocabulary/topic/[id]/[set]">) {
  const { id, set } = await params;
  const topic = getKoTopic(id);
  const n = Number(set);
  const ids = topic?.sets[n - 1];
  if (!topic || !ids) notFound();
  const words = koWords(topic.grade);
  const byId = new Map(words.map((w) => [w.id, w]));
  const pool = words.map((w) => ({ id: w.id, word: w.word, meaning: w.meanings[0].vi }));

  const topics = koTopics(topic.grade);
  const after = topics[topics.findIndex((t) => t.id === topic.id) + 1];
  const next =
    n < topic.sets.length
      ? { href: `/ko/vocabulary/topic/${topic.id}/${n + 1}`, title: `Bộ ${n + 1}` }
      : after
        ? { href: `/ko/vocabulary/topic/${after.id}/1`, title: after.title }
        : null;

  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href={`/ko/vocabulary/topic/${topic.id}`} className="back-link">
        {topic.title}
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
        Bộ {n}/{topic.sets.length}
      </h1>
      <p className="mt-2 text-ink-soft">Xem từng từ, nghe cách đọc, rồi làm bài kiểm tra nhanh. Kết quả được đưa vào lịch ôn tập.</p>
      <div className="mt-4">
        <KoreanVoiceNote />
      </div>
      <KoLearnSet cards={ids.map((wid) => toKoCard(byId.get(wid)!))} pool={pool} next={next} />
    </div>
  );
}
