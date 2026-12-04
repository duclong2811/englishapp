import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Explain } from "@/components/grammar/rich-text";
import { PhraseCommunity } from "@/components/phrases/community";
import { PhraseList } from "@/components/phrases/phrase-list";
import { SpeakButton } from "@/components/speak-button";
import { getSyllabus } from "@/lib/grammar/lessons";
import { getPhrase, getPhrases, relatedPhrases } from "@/lib/phrases";
import { PHRASE_TOPICS, REGISTERS } from "@/lib/phrases/schema";
import { clip, jsonLd, plainText, SITE_URL } from "@/lib/seo/site";
import { GRAMMAR_LEVELS, type GrammarLevel } from "@/content/grammar/syllabus";

export function generateStaticParams() {
  return getPhrases().map((p) => ({ id: p.id }));
}

const question = (vi: string) => `«${vi.replace(/[.!?]+$/, "")}» tiếng Anh nói thế nào?`;

export async function generateMetadata({ params }: PageProps<"/cau/[id]">): Promise<Metadata> {
  const p = getPhrase((await params).id);
  if (!p) return { title: "Tra câu" };
  return {
    title: question(p.vi),
    description: clip(`${p.en} ${plainText(p.note)}`),
    alternates: { canonical: `/cau/${p.id}` },
  };
}

export default async function PhrasePage({ params }: PageProps<"/cau/[id]">) {
  const p = getPhrase((await params).id);
  if (!p) notFound();
  const lesson = p.lesson
    ? (await Promise.all((Object.keys(GRAMMAR_LEVELS) as GrammarLevel[]).map((l) => getSyllabus(l)))).flat().find((s) => s.id === p.lesson && s.ready)
    : undefined;
  const answer = [p.en, ...p.alts.map((a) => a.en)].join(" / ");

  return (
    <article className="mx-auto max-w-[42rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "FAQPage",
          inLanguage: "vi",
          url: `${SITE_URL}/cau/${p.id}`,
          mainEntity: [{ "@type": "Question", name: question(p.vi), acceptedAnswer: { "@type": "Answer", text: `${answer}. ${plainText(p.note)}` } }],
        })}
      />
      <Link href={`/cau/chu-de/${p.topic}`} className="back-link">
        {PHRASE_TOPICS[p.topic].title}
      </Link>
      <h1 className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">{question(p.vi)}</h1>

      <section aria-label="Cách nói tự nhiên nhất" className="oli mt-5 rounded-2xl border border-line p-5 sm:p-7">
        <div className="flex items-start gap-3">
          <p className="en min-w-0 flex-1 text-3xl text-pretty sm:text-4xl" lang="en">
            {p.en}
          </p>
          <SpeakButton text={p.en} />
        </div>
        <p className="mt-3 flex flex-wrap gap-2 text-sm">
          <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-semibold text-accent">{REGISTERS[p.register]}</span>
          <span className="rounded-full bg-line/60 px-2.5 py-0.5 font-semibold" translate="no">
            {p.level}
          </span>
        </p>
        <p className="mt-4 leading-relaxed text-pretty">
          <Explain text={p.note} />
        </p>
      </section>

      {p.alts.length ? (
        <section aria-labelledby="alts" className="mt-8">
          <h2 id="alts" className="text-xl font-semibold">
            Cách nói khác
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {p.alts.map((a) => (
              <li key={a.en} className="flex items-start gap-3 border-l-2 border-accent pl-3">
                <span className="min-w-0 flex-1">
                  <span className="en block text-lg text-pretty" lang="en">
                    {a.en}
                  </span>
                  {a.note ? <span className="block text-ink-soft text-pretty">{a.note}</span> : null}
                </span>
                <SpeakButton text={a.en} compact />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {p.reply ? (
        <section aria-labelledby="reply" className="mt-8">
          <h2 id="reply" className="text-xl font-semibold">
            Người ta thường đáp
          </h2>
          <div className="mt-3 flex items-start gap-3 border-l-2 border-line pl-3">
            <span className="min-w-0 flex-1">
              <span className="en block text-lg text-pretty" lang="en">
                {p.reply.en}
              </span>
              <span className="block text-ink-soft text-pretty">{p.reply.vi}</span>
            </span>
            <SpeakButton text={p.reply.en} compact />
          </div>
        </section>
      ) : null}

      {p.example ? (
        <section aria-labelledby="dialogue" className="mt-8">
          <h2 id="dialogue" className="text-xl font-semibold">
            Hội thoại mẫu
          </h2>
          <ol className="mt-3 flex flex-col gap-3">
            {p.example.map((line, i) => (
              <li key={i} className="flex items-start gap-3">
                <span aria-hidden="true" className="mt-1 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-line/60 text-sm font-semibold">
                  {line.who}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="en block text-lg text-pretty" lang="en">
                    {line.en}
                  </span>
                  <span className="block text-ink-soft text-pretty">{line.vi}</span>
                </span>
                <SpeakButton text={line.en} compact />
              </li>
            ))}
          </ol>
        </section>
      ) : null}

      {lesson ? (
        <p className="mt-8">
          <Link
            href={`/lessons/${lesson.id}`}
            className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-sheet px-4 py-2 transition-colors hover:border-accent"
          >
            <span className="min-w-0 flex-1">
              <span className="block text-sm text-ink-soft">Ngữ pháp trong câu này</span>
              <span className="block font-medium">{lesson.title}</span>
            </span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </Link>
        </p>
      ) : null}

      <PhraseCommunity phraseId={p.id} />

      <section aria-labelledby="related" className="mt-10">
        <h2 id="related" className="text-xl font-semibold">
          Câu cùng chủ đề
        </h2>
        <div className="mt-3">
          <PhraseList phrases={relatedPhrases(p)} columns={false} />
        </div>
      </section>
      <p className="mt-10 text-sm text-ink-soft">Câu và giải thích do Ban biên soạn Vở tiếng Anh tự viết cho người Việt.</p>
    </article>
  );
}
