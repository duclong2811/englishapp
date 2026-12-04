import type { Metadata } from "next";
import { clip } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Explain } from "@/components/grammar/rich-text";
import { HangulPractice } from "@/components/ko/hangul-practice";
import { KoreanVoiceNote, KoSpeakButton } from "@/components/ko/ko-speak";
import { getHangulLesson, HANGUL_LESSONS } from "@/content/ko/hangul";

export function generateStaticParams() {
  return HANGUL_LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/ko/hangul/[id]">): Promise<Metadata> {
  const l = getHangulLesson((await params).id);
  if (!l) return { title: "Bảng chữ Hangul" };
  return { title: `${l.title} – học bảng chữ Hangul`, description: clip(l.summary), alternates: { canonical: `/ko/hangul/${l.id}` } };
}

export default async function HangulLessonPage({ params }: PageProps<"/ko/hangul/[id]">) {
  const lesson = getHangulLesson((await params).id);
  if (!lesson) notFound();
  const i = HANGUL_LESSONS.indexOf(lesson);
  const nextLesson = HANGUL_LESSONS[i + 1];
  const next = nextLesson ? { href: `/ko/hangul/${nextLesson.id}`, title: nextLesson.title } : null;

  return (
    <article className="mx-auto max-w-[42rem]">
      <Link href="/ko/hangul" className="back-link">
        Bảng chữ Hangul
      </Link>
      <header className="mt-3">
        <p className="text-sm font-medium text-ink-soft tabular-nums">
          Bài {i + 1}/{HANGUL_LESSONS.length}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{lesson.title}</h1>
        {lesson.intro.map((p) => (
          <p key={p} className="mt-3 text-lg leading-relaxed text-pretty">
            <Explain text={p} />
          </p>
        ))}
      </header>

      <div className="mt-6">
        <KoreanVoiceNote />
      </div>

      {lesson.letters ? (
        <section aria-labelledby="letters-heading" className="mt-8">
          <h2 id="letters-heading" className="text-xl font-semibold">
            Bảng chữ
          </h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {lesson.letters.map((l) => (
              <li key={l.char} className="flex items-start gap-4 rounded-xl border border-line bg-sheet p-4">
                <span lang="ko" className="ko w-14 shrink-0 text-center text-5xl leading-none">
                  {l.char}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className="text-lg font-semibold" translate="no">
                      {l.roman}
                    </span>
                    {l.name ? (
                      <span lang="ko" className="ko text-sm text-ink-soft">
                        {l.name}
                      </span>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-sm text-pretty">{l.hint}</span>
                </span>
                <KoSpeakButton text={l.say} label={`Nghe ${l.char}`} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {lesson.table ? (
        <div className="mt-8 overflow-x-auto rounded-xl border border-line bg-sheet">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line bg-paper text-left">
                {lesson.table.head.map((h) => (
                  <th key={h} scope="col" className="px-3 py-2 font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lesson.table.rows.map((r) => (
                <tr key={r.join("|")} className="border-b border-line last:border-0 align-top">
                  {r.map((c, j) => (
                    <td key={j} className="px-3 py-2 text-base text-pretty">
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {lesson.rules?.map((rule, n) => (
        <section key={rule.title} className="mt-8">
          <h2 className="text-xl font-semibold">
            {n + 1}. {rule.title}
          </h2>
          <p className="mt-2 leading-relaxed text-pretty">
            <Explain text={rule.body} />
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {rule.examples.map((e) => (
              <li key={e.ko} className="flex items-center gap-3 border-l-2 border-accent pl-3">
                <span className="min-w-0 flex-1">
                  <span lang="ko" className="ko text-2xl">
                    {e.ko}
                  </span>
                  <span className="mx-2 text-ink-soft" aria-hidden="true">
                    →
                  </span>
                  <span lang="ko" className="ko text-2xl text-accent">
                    [{e.spoken}]
                  </span>
                  <span className="block text-ink-soft">{e.vi}</span>
                </span>
                <KoSpeakButton text={e.ko} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="words-heading" className="mt-8">
        <h2 id="words-heading" className="text-xl font-semibold">
          Từ để tập đọc
        </h2>
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {lesson.words.map((w) => (
            <li key={w.ko} className="flex items-center gap-3 rounded-xl border border-line bg-sheet px-4 py-3">
              <span className="min-w-0 flex-1">
                <span lang="ko" className="ko text-2xl">
                  {w.ko}
                </span>
                {w.spoken ? (
                  <span lang="ko" className="ko ml-2 text-ink-soft">
                    [{w.spoken}]
                  </span>
                ) : null}
                <span className="block">{w.vi}</span>
                {w.hanja ? (
                  <span className="block text-sm text-ink-soft">
                    <span lang="zh-Hant" translate="no">
                      {w.hanja}
                    </span>{" "}
                    · Hán Việt: {w.hanViet}
                  </span>
                ) : null}
              </span>
              <KoSpeakButton text={w.ko} />
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-6 rounded-xl bg-highlight/40 px-4 py-3 text-pretty">
        <span className="font-semibold">Mẹo: </span>
        {lesson.tip}
      </p>

      <HangulPractice lessonId={lesson.id} next={next} />
    </article>
  );
}
