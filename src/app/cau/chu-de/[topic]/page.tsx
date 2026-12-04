import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Illustration } from "@/components/illustration";
import { PhraseList } from "@/components/phrases/phrase-list";
import { phrasesOfTopic } from "@/lib/phrases";
import { PHRASE_TOPIC_IDS, PHRASE_TOPICS, type PhraseTopic } from "@/lib/phrases/schema";

const isTopic = (t: string): t is PhraseTopic => (PHRASE_TOPIC_IDS as string[]).includes(t);

export function generateStaticParams() {
  return PHRASE_TOPIC_IDS.filter((t) => phrasesOfTopic(t).length).map((topic) => ({ topic }));
}

export async function generateMetadata({ params }: PageProps<"/cau/chu-de/[topic]">): Promise<Metadata> {
  const t = (await params).topic;
  if (!isTopic(t)) return { title: "Tra câu" };
  const { title, description } = PHRASE_TOPICS[t];
  return {
    title: `Câu tiếng Anh giao tiếp: ${title}`,
    description: `${description} ${phrasesOfTopic(t).length} câu tiếng Anh thông dụng, có nghĩa tiếng Việt, cách dùng và phát âm.`,
    alternates: { canonical: `/cau/chu-de/${t}` },
  };
}

export default async function TopicPage({ params }: PageProps<"/cau/chu-de/[topic]">) {
  const t = (await params).topic;
  if (!isTopic(t)) notFound();
  const phrases = phrasesOfTopic(t);
  if (!phrases.length) notFound();
  return (
    <>
      <Link href="/cau" className="back-link">
        Tra câu
      </Link>
      <header className="mb-8 mt-3 flex items-start gap-4">
        <Illustration id={`phrase-${t}`} size={56} />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{PHRASE_TOPICS[t].title}</h1>
          <p className="mt-2 text-lg text-ink-soft text-pretty">
            {PHRASE_TOPICS[t].description} {phrases.length} câu.
          </p>
        </div>
      </header>
      <PhraseList phrases={phrases} />
    </>
  );
}
