import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Explain, Marked, plain } from "@/components/grammar/rich-text";
import { KoGrammarPractice } from "@/components/ko/ko-grammar-practice";
import { KoreanVoiceNote, KoSpeakButton } from "@/components/ko/ko-speak";
import { getKoGrammarLesson, KO_GRAMMAR_LESSONS } from "@/content/ko/grammar/beginner";
import { getKoFullLesson } from "@/content/ko/grammar/full";
import { KoLessonView } from "@/components/ko/ko-lesson-view";

export function generateStaticParams() {
  return KO_GRAMMAR_LESSONS.map((l) => ({ id: l.id }));
}

export async function generateMetadata({ params }: PageProps<"/ko/grammar/[id]">): Promise<Metadata> {
  const l = getKoGrammarLesson((await params).id);
  return { title: l?.title ?? "Ngữ pháp", description: l?.summary };
}

export default async function KoGrammarLessonPage({ params }: PageProps<"/ko/grammar/[id]">) {
  const lesson = getKoGrammarLesson((await params).id);
  if (!lesson) notFound();
  const i = KO_GRAMMAR_LESSONS.indexOf(lesson);
  const nextLesson = KO_GRAMMAR_LESSONS[i + 1];
  const next = nextLesson ? { href: `/ko/grammar/${nextLesson.id}`, title: nextLesson.title } : null;

  const full = getKoFullLesson(lesson.id);
  if (full) {
    const level = i < 16 ? "Sơ cấp 1" : "Sơ cấp 2";
    return (
      <div className="mx-auto max-w-[42rem]">
        <Link href="/ko/grammar" className="back-link">
          Ngữ pháp
        </Link>
        <div className="mt-3">
          <KoreanVoiceNote />
        </div>
        <KoLessonView lesson={full} kicker={`${level} · Bài ${i + 1}`} next={nextLesson ? { id: nextLesson.id, title: nextLesson.title } : null} />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-[42rem]">
      <Link href="/ko/grammar" className="back-link">
        Ngữ pháp
      </Link>
      <header className="mt-3">
        <p className="text-sm font-medium text-ink-soft tabular-nums">
          Bài {i + 1}/{KO_GRAMMAR_LESSONS.length}
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{lesson.title}</h1>
        <p className="mt-3 text-lg text-ink-soft text-pretty">{lesson.summary}</p>
      </header>
      <div className="mt-6">
        <KoreanVoiceNote />
      </div>

      {lesson.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-xl font-semibold text-balance">{s.heading}</h2>
          {s.body.map((p) => (
            <p key={p} className="mt-3 leading-relaxed text-pretty">
              <Explain text={p} />
            </p>
          ))}
          {s.table ? (
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-sheet">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-paper text-left">
                    {s.table.head.map((h, j) => (
                      <th key={j} scope="col" className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.table.rows.map((r) => (
                    <tr key={r.join("|")} className="border-b border-line last:border-0 align-top">
                      {r.map((c, j) => (
                        <td key={j} className="px-3 py-2 text-base text-pretty">
                          <Explain text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          <ul className="mt-4 flex flex-col gap-3">
            {s.examples.map((e) => (
              <li key={e.ko} className="flex items-start gap-3 border-l-2 border-accent pl-3">
                <span className="min-w-0 flex-1">
                  <span lang="ko" className="ko block text-2xl text-pretty">
                    <Marked text={e.ko} />
                  </span>
                  <span className="block text-ink-soft text-pretty">{e.vi}</span>
                  {e.note ? <span className="mt-0.5 block text-sm text-pretty">{e.note}</span> : null}
                </span>
                <KoSpeakButton text={plain(e.ko)} />
              </li>
            ))}
          </ul>
        </section>
      ))}

      <section aria-labelledby="mistakes-heading" className="mt-10">
        <h2 id="mistakes-heading" className="text-xl font-semibold">
          Lỗi người Việt hay mắc
        </h2>
        <ul className="mt-4 flex flex-col gap-3">
          {lesson.mistakes.map((m) => (
            <li key={m.wrong} className="rounded-xl border border-line bg-sheet px-4 py-3">
              <p lang="ko" className="ko text-lg text-mistake line-through decoration-1">
                <span className="sr-only">Sai: </span>
                {m.wrong}
              </p>
              <p lang="ko" className="ko text-lg text-correct">
                <span className="sr-only">Đúng: </span>
                {m.right}
              </p>
              <p className="mt-1 text-sm text-pretty">{m.why}</p>
            </li>
          ))}
        </ul>
      </section>

      <KoGrammarPractice lessonId={lesson.id} exercises={lesson.exercises} next={next} />
    </article>
  );
}
