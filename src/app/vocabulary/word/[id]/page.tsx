import type { Metadata } from "next";
import { BookFooter } from "@/components/book/book-parts";
import type { Book } from "@/lib/content/book";
import { clip, jsonLd, SITE_URL } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SaveButton } from "@/components/save-button";
import { wordCard } from "@/lib/flashcards";
import { SpeakButton } from "@/components/speak-button";
import { ExampleLine, Ipa, LevelBadge } from "@/components/vocab/word-parts";
import { getVocabData, POS_VI } from "@/lib/vocab/data";

export async function generateStaticParams() {
  const { getStudyWords } = await getVocabData();
  return getStudyWords().map((w) => ({ id: w.id }));
}

export async function generateMetadata({ params }: PageProps<"/vocabulary/word/[id]">): Promise<Metadata> {
  const { getStudyWord } = await getVocabData();
  const word = getStudyWord((await params).id);
  if (!word) return { title: "Từ vựng" };
  const meaning = word.meanings.map((m) => m.vi).join("; ");
  const example = word.examples[0];
  return {
    title: `${word.headword} nghĩa là gì? Phát âm, cách dùng và ví dụ`,
    description: clip(
      `${word.headword}${word.ipa ? ` /${word.ipa}/` : ""}: ${meaning}.${example ? ` Ví dụ: ${example.en} (${example.vi})` : ""} Từ vựng ${word.level} có phát âm và bài luyện.`,
    ),
    alternates: { canonical: `/vocabulary/word/${encodeURIComponent(word.id)}` },
  };
}

const FORM_VI: Record<string, string> = {
  past: "quá khứ",
  pastParticiple: "quá khứ phân từ",
  ing: "V-ing",
  thirdPerson: "ngôi thứ 3 số ít",
  plural: "số nhiều",
  comparative: "so sánh hơn",
  superlative: "so sánh nhất",
};

export default async function WordPage({ params }: PageProps<"/vocabulary/word/[id]">) {
  const { getStudyWord } = await getVocabData();
  const word = getStudyWord((await params).id);
  if (!word) notFound();
  const order = Object.keys(FORM_VI);
  const forms = Object.entries(word.forms).sort(([a], [b]) => order.indexOf(a) - order.indexOf(b));
  const usesTatoeba = word.examples.some((e) => e.source === "tatoeba");

  return (
    <article className="max-w-[42rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "DefinedTerm",
          name: word.headword,
          description: word.meanings.map((m) => m.vi).join("; "),
          inLanguage: "en",
          url: `${SITE_URL}/vocabulary/word/${encodeURIComponent(word.id)}`,
          inDefinedTermSet: { "@type": "DefinedTermSet", name: "Từ vựng tiếng Anh cho người Việt", url: `${SITE_URL}/vocabulary` },
        })}
      />
      <Link
        href="/vocabulary"
        className="inline-flex min-h-11 items-center text-ink-soft hover:text-accent focus-visible:outline-2 focus-visible:outline-accent"
      >
        ← Từ vựng
      </Link>

      <header className="oli mt-2 rounded-2xl border border-line p-6 sm:p-8">
        <div className="flex items-center gap-2">
          <LevelBadge level={word.level} />
          {word.status === "draft" ? (
            <span className="text-sm text-ink-soft">Bản nháp, chưa duyệt</span>
          ) : null}
        </div>
        <h1 lang="en" className="en mt-4 text-5xl leading-tight sm:text-6xl">
          {word.headword}
        </h1>
        <div className="mt-3 flex flex-wrap items-center gap-4 text-lg">
          <Ipa ipa={word.ipa} />
          <SpeakButton text={word.headword} />
          <SaveButton card={wordCard(word)} />
        </div>
      </header>

      <section aria-labelledby="meaning-heading" className="mt-8">
        <h2 id="meaning-heading" className="sr-only">
          Nghĩa
        </h2>
        <dl className="flex flex-col gap-3">
          {word.meanings.map((m) => (
            <div key={m.pos}>
              <dt className="text-sm text-ink-soft">{POS_VI[m.pos] ?? m.pos}</dt>
              <dd className="text-xl font-medium text-pretty">{m.vi}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="note-heading" className="mt-8 rounded-xl border-l-4 border-accent bg-sheet p-4">
        <h2 id="note-heading" className="font-semibold">
          Ghi nhớ
        </h2>
        <p className="mt-1 text-pretty">{word.note}</p>
      </section>

      <section aria-labelledby="examples-heading" className="mt-8">
        <h2 id="examples-heading" className="text-lg font-semibold">
          Câu ví dụ
        </h2>
        <ul className="mt-4 flex flex-col gap-5">
          {word.examples.map((ex) => (
            <ExampleLine key={ex.en} example={ex} />
          ))}
        </ul>
      </section>

      {forms.length > 0 ? (
        <section aria-labelledby="forms-heading" className="mt-8">
          <h2 id="forms-heading" className="text-lg font-semibold">
            Các dạng của từ
          </h2>
          <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3">
            {forms.map(([k, v]) => (
              <div key={k}>
                <dt className="text-sm text-ink-soft">{FORM_VI[k] ?? k}</dt>
                <dd lang="en" className="en text-lg">
                  {v}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {usesTatoeba ? (
        <p className="mt-10 text-sm text-ink-soft text-pretty">
          Câu ví dụ lấy từ Tatoeba (tatoeba.org, giấy phép CC BY 2.0 FR); một số bản dịch đã được chỉnh sửa.
        </p>
      ) : null}
      <BookFooter
        book={wordBook(word)}
        sources={[
          { title: "CEFR-J Wordlist 1.5 (cấp độ từ)", url: "https://www.cefr-j.org/" },
          { title: "CMU Pronouncing Dictionary (phát âm)", url: "http://www.speech.cs.cmu.edu/cgi-bin/cmudict" },
          ...(usesTatoeba ? [{ title: "Tatoeba, CC BY 2.0 FR (một số câu ví dụ)", url: "https://tatoeba.org" }] : []),
        ]}
        credit="Nghĩa tiếng Việt và ghi chú do ban biên soạn viết cho người Việt."
      />
    </article>
  );
}

/** Questions people ask about a word, answered from its entry (meaning, pronunciation, use). */
function wordBook(word: { headword: string; ipa: string | null; meanings: { pos: string; vi: string }[]; note: string; examples: { en: string; vi: string }[] }): Book {
  const ex = word.examples[0];
  const faq = [
    { q: `${word.headword} nghĩa là gì?`, a: word.meanings.map((m) => `${POS_VI[m.pos] ?? m.pos}: ${m.vi}`).join("; ") + "." },
    ...(word.ipa
      ? [{ q: `${word.headword} phát âm thế nào?`, a: `Phiên âm Anh–Mỹ của ${word.headword} là /${word.ipa}/. Bấm nút nghe ở đầu trang để nghe mẫu và đọc theo.` }]
      : []),
    {
      q: `Cách dùng ${word.headword} trong câu?`,
      a: `${word.note}${ex ? ` Ví dụ: *${ex.en}* (${ex.vi})` : ""}`.trim(),
    },
  ].filter((f) => f.a.length >= 20);
  return { quick: [], faq, sources: [], updated: "" };
}
