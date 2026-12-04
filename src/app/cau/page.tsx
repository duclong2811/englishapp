import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/empty-state";
import { Illustration } from "@/components/illustration";
import { AnsweredQuestions } from "@/components/phrases/community";
import { PhraseFinder } from "@/components/phrases/phrase-finder";
import { getPhrases } from "@/lib/phrases";
import { PHRASE_TOPIC_IDS, PHRASE_TOPICS } from "@/lib/phrases/schema";
import { jsonLd, SITE_URL } from "@/lib/seo/site";

export const metadata: Metadata = {
  title: "Tra câu: câu tiếng Việt này nói tiếng Anh thế nào?",
  description:
    "Gõ câu tiếng Việt bạn muốn nói, xem cách nói tiếng Anh tự nhiên nhất, các cách nói khác, khi nào dùng, cách người ta đáp lại và đoạn hội thoại mẫu.",
  alternates: { canonical: "/cau" },
};

export default function PhrasesPage() {
  const phrases = getPhrases();
  const counts = new Map(PHRASE_TOPIC_IDS.map((t) => [t, phrases.filter((p) => p.topic === t).length]));
  const topics = PHRASE_TOPIC_IDS.filter((t) => counts.get(t));

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "WebSite",
          name: "Vở tiếng Anh",
          url: SITE_URL,
          potentialAction: { "@type": "SearchAction", target: `${SITE_URL}/cau?q={search_term_string}`, "query-input": "required name=search_term_string" },
        })}
      />
      <PageHeading
        title="Tra câu"
        intro="Muốn nói một câu tiếng Việt bằng tiếng Anh? Gõ vào đây. Mỗi câu có cách nói tự nhiên nhất, cách nói khác, khi nào dùng và cách người ta đáp lại."
      />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <PhraseFinder total={phrases.length} />
        </div>
        <aside className="rounded-2xl border border-line bg-sheet p-5 text-pretty">
          <h2 className="font-semibold">Cách dùng</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ink-soft">
            <li>Gõ ý bạn muốn nói, không cần đúng từng chữ.</li>
            <li>Bấm nút loa để nghe, rồi nói theo.</li>
            <li>Chưa có câu bạn cần? Bấm «Hỏi câu này», Ban biên soạn sẽ trả lời.</li>
          </ul>
        </aside>
      </div>

      <section aria-labelledby="topics" className="mt-10">
        <h2 id="topics" className="text-xl font-semibold">
          Theo chủ đề
        </h2>
        <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {topics.map((t) => (
            <li key={t}>
              <Link
                href={`/cau/chu-de/${t}`}
                className="flex h-full items-center gap-3 rounded-xl border border-line bg-sheet p-3 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:p-4"
              >
                <Illustration id={`phrase-${t}`} size={40} />
                <span className="min-w-0">
                  <span className="block font-semibold text-balance">{PHRASE_TOPICS[t].title}</span>
                  <span className="block text-sm text-ink-soft">{counts.get(t)} câu</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <AnsweredQuestions />
    </>
  );
}
