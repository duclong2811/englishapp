import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KoreanVoiceNote, KoSpeakButton } from "@/components/ko/ko-speak";
import { KoSets } from "@/components/ko/ko-sets";
import { KoTopics } from "@/components/ko/ko-topics";
import { koTopics } from "@/lib/ko/topics";
import { KoWordPractice } from "@/components/ko/ko-word-practice";
import { koBase, koSets, koWords } from "@/lib/ko/vocab";
import { KO_GRADES, type KoGrade } from "@/lib/ko/vocab-schema";

const GRADES = ["a", "b", "c"] as const;

export function generateStaticParams() {
  return GRADES.map((grade) => ({ grade }));
}

export async function generateMetadata({
  params,
}: PageProps<"/ko/vocabulary/[grade]">): Promise<Metadata> {
  const g = (await params).grade.toUpperCase() as KoGrade;
  if (!KO_GRADES[g]) return { title: "Từ vựng" };
  return {
    title: `Từ vựng tiếng Hàn ${KO_GRADES[g].toLowerCase()} theo chủ đề`,
    description: `Từ vựng tiếng Hàn ${KO_GRADES[g].toLowerCase()} theo danh sách của Viện Quốc ngữ Hàn Quốc, chia theo chủ đề: nghĩa tiếng Việt, âm Hán Việt, cách đọc và câu ví dụ.`,
    alternates: { canonical: `/ko/vocabulary/${g.toLowerCase()}` },
  };
}

const POS_VI: Record<string, string> = {
  noun: "danh từ",
  verb: "động từ",
  adjective: "tính từ",
  adverb: "phó từ",
  pronoun: "đại từ",
  numeral: "số từ",
  determiner: "định từ",
  interjection: "thán từ",
  "bound-noun": "danh từ phụ thuộc",
  auxiliary: "trợ động từ",
  "proper-noun": "danh từ riêng",
  contraction: "dạng rút gọn",
};

export default async function KoGradePage({
  params,
}: PageProps<"/ko/vocabulary/[grade]">) {
  const slug = (await params).grade;
  if (!(GRADES as readonly string[]).includes(slug)) notFound();
  const grade = slug.toUpperCase() as KoGrade;
  const words = koWords(grade);
  const total = koBase.filter((e) => e.grade === grade).length;
  const topics = koTopics(grade);

  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href="/ko/vocabulary" className="back-link">
        Từ vựng
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">
        Từ vựng {KO_GRADES[grade].toLowerCase()}
      </h1>
      <p className="mt-2 text-ink-soft tabular-nums">
        Đã soạn {words.length}/{total} từ.
      </p>

      {words.length === 0 ? (
        <p className="mt-8 rounded-xl border border-line bg-sheet px-4 py-6 text-ink-soft text-pretty">
          Từ vựng cấp này đang được soạn. Trong lúc chờ, bạn học trước{" "}
          <Link
            href="/ko/hangul"
            className="font-medium text-accent hover:underline"
          >
            bảng chữ Hangul
          </Link>
          .
        </p>
      ) : (
        <>
          <div className="mt-6">
            <KoreanVoiceNote />
          </div>
          {topics.length ? (
            <KoTopics
              topics={topics.map(({ id, title, description, sets }) => ({
                id,
                title,
                description,
                sets,
              }))}
            />
          ) : (
            <KoSets
              grade={slug}
              sets={koSets(grade).map((set) => ({
                first: set[0].word,
                last: set.at(-1)!.word,
                ids: set.map((w) => w.id),
              }))}
            />
          )}
          <h2 className="mt-12 text-lg font-semibold">Tất cả từ đã soạn</h2>
          <KoWordPractice
            words={words.map((w) => ({
              id: w.id,
              word: w.word,
              meaning: w.meanings[0].vi,
              spoken: w.spoken,
            }))}
          />
          <details className="group/all mt-8">
            <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 rounded-xl border border-line bg-sheet px-4 font-medium transition-colors hover:border-accent [&::-webkit-details-marker]:hidden">
              <span className="tabular-nums">
                Danh sách {words.length} từ, xếp theo độ thông dụng
              </span>
              <span
                aria-hidden="true"
                className="text-ink-soft transition-transform group-open/all:rotate-90"
              >
                ›
              </span>
            </summary>
            <ul className="mt-3 flex flex-col gap-2">
              {words.map((w) => (
                <li
                  key={w.id}
                  className="rounded-xl border border-line bg-sheet"
                >
                  <details className="group">
                    <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 px-4 py-2 [&::-webkit-details-marker]:hidden">
                      <span className="min-w-0 flex-1">
                        <span lang="ko" className="ko text-2xl">
                          {w.word}
                        </span>
                        {w.spoken ? (
                          <span lang="ko" className="ko ml-2 text-ink-soft">
                            [{w.spoken}]
                          </span>
                        ) : null}
                        <span className="ml-3">{w.meanings[0].vi}</span>
                        {w.hanViet ? (
                          <span className="ml-2 text-sm text-ink-soft">
                            · {w.hanViet}
                          </span>
                        ) : null}
                      </span>
                      <span
                        aria-hidden="true"
                        className="text-ink-soft transition-transform group-open:rotate-90"
                      >
                        ›
                      </span>
                    </summary>
                    <div className="border-t border-line px-4 py-3">
                      <ul className="text-sm">
                        {w.meanings.map((m) => (
                          <li key={m.pos + m.vi}>
                            <span className="text-ink-soft">
                              {POS_VI[m.pos]}:
                            </span>{" "}
                            {m.vi}
                          </li>
                        ))}
                      </ul>
                      {w.hanja ? (
                        <p className="mt-1 text-sm text-ink-soft">
                          Hán tự{" "}
                          <span lang="zh-Hant" translate="no">
                            {w.hanja}
                          </span>{" "}
                          · Hán Việt: {w.hanViet}
                        </p>
                      ) : null}
                      {w.note ? (
                        <p className="mt-2 text-sm text-pretty">{w.note}</p>
                      ) : null}
                      <ul className="mt-3 flex flex-col gap-2">
                        {w.examples.map((e) => (
                          <li
                            key={e.ko}
                            className="flex items-start gap-3 border-l-2 border-accent pl-3"
                          >
                            <span className="min-w-0 flex-1">
                              <span lang="ko" className="ko block text-lg">
                                {e.ko}
                              </span>
                              <span className="block text-ink-soft">
                                {e.vi}
                              </span>
                            </span>
                            <KoSpeakButton text={e.ko} />
                          </li>
                        ))}
                      </ul>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </details>
        </>
      )}
    </div>
  );
}
