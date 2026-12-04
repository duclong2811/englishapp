import type { Metadata } from "next";
import { BookFooter, EasyBox, QuickBox } from "@/components/book/book-parts";
import { DiagramView } from "@/components/book/timeline";
import { clip, jsonLd, SITE_URL } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { GuideQuiz } from "@/components/guides/guide-quiz";
import { Explain } from "@/components/grammar/rich-text";
import { Illustration } from "@/components/illustration";
import { ILLUSTRATIONS } from "@/content/illustrations";
import { SpeakButton } from "@/components/speak-button";
import { getSyllabus } from "@/lib/grammar/lessons";
import { getGuide, getGuides } from "@/lib/guides";
import { levelLabel } from "@/lib/guides/level";
import { GUIDE_CATEGORIES } from "@/lib/guides/schema";
import { GRAMMAR_LEVELS, type GrammarLevel } from "@/content/grammar/syllabus";

export function generateStaticParams() {
  return getGuides().map((g) => ({ id: g.id }));
}

export async function generateMetadata({ params }: PageProps<"/guides/[id]">): Promise<Metadata> {
  const g = getGuide((await params).id);
  if (!g) return { title: "Cẩm nang" };
  return { title: g.title, description: clip(g.summary), alternates: { canonical: `/guides/${g.id}` } };
}

/** "Wrong → Right" examples: show the wrong one struck through and read only the right one aloud. */
function splitFix(en: string) {
  const i = en.lastIndexOf("→");
  return i < 0 ? { wrong: null, right: en } : { wrong: en.slice(0, i).trim(), right: en.slice(i + 1).trim() };
}

export default async function GuidePage({ params }: PageProps<"/guides/[id]">) {
  const g = getGuide((await params).id);
  if (!g) notFound();
  const titles = new Map(
    (await Promise.all((Object.keys(GRAMMAR_LEVELS) as GrammarLevel[]).map((l) => getSyllabus(l)))).flat().map((s) => [s.id, s]),
  );
  const related = g.related.map((id) => titles.get(id)).filter((s) => s?.ready);
  const art = ILLUSTRATIONS[`guide-${g.id}`] ? `guide-${g.id}` : `guide-${g.category}`;

  return (
    <article className="mx-auto max-w-[42rem]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "Article",
          headline: g.title,
          description: g.summary,
          inLanguage: "vi",
          url: `${SITE_URL}/guides/${g.id}`,
          image: `${SITE_URL}/og.png`,
          author: { "@type": "Organization", name: "Vở tiếng Anh", url: SITE_URL },
          publisher: { "@type": "Organization", name: "Vở tiếng Anh", url: SITE_URL },
        })}
      />
      <Link href="/guides" className="back-link">
        Cẩm nang
      </Link>
      <header className="mt-3">
        <div className="flex items-center gap-3">
          <Illustration id={art} size={48} />
          <p className="text-sm font-medium text-ink-soft">{GUIDE_CATEGORIES[g.category].title}</p>
        </div>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{g.title}</h1>
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm">
          <span className="rounded-full bg-accent/10 px-2.5 py-0.5 font-semibold text-accent" translate="no">
            Dành cho {levelLabel(g.levels)}
          </span>
          {g.band ? <span className="rounded-full bg-line/60 px-2.5 py-0.5 font-semibold">IELTS {g.band}</span> : null}
          <span className="text-ink-soft">{g.minutes} phút đọc</span>
        </p>
        <p className="mt-4 text-lg text-ink-soft text-pretty">{g.summary}</p>
        {g.book ? <QuickBox items={g.book.quick} /> : null}
        {g.category === "ielts" ? (
          <p className="mt-4 rounded-xl border border-line px-4 py-3 text-sm text-ink-soft text-pretty">
            Tài liệu tự soạn để luyện kỹ năng, không phải tài liệu chính thức của IELTS. Band ghi trên là mức bài này hướng tới, không phải
            cam kết điểm.
          </p>
        ) : null}
      </header>

      {g.sections.map((s) => (
        <section key={s.heading} className="mt-10">
          <h2 className="text-xl font-semibold text-balance">{s.heading}</h2>
          {s.easy ? <EasyBox text={s.easy} /> : null}
          {s.diagram ? <DiagramView diagram={s.diagram} /> : null}
          {s.body.map((p) => (
            <p key={p} className="mt-3 leading-relaxed text-pretty">
              <Explain text={p} />
            </p>
          ))}
          {s.points ? (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed">
              {s.points.map((p) => (
                <li key={p} className="text-pretty">
                  <Explain text={p} />
                </li>
              ))}
            </ul>
          ) : null}
          {s.table ? (
            <div className="mt-4 overflow-x-auto rounded-xl border border-line bg-sheet">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-line bg-paper text-left">
                    {s.table.head.map((h) => (
                      <th key={h} scope="col" className="px-3 py-2 font-semibold">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {s.table.rows.map((r) => (
                    <tr key={r.join("|")} className="border-b border-line last:border-0 align-top">
                      {r.map((c, i) => (
                        <td key={i} className="px-3 py-2 text-pretty">
                          <Explain text={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
          {s.examples ? (
            <ul className="mt-4 flex flex-col gap-3">
              {s.examples.map((e) => {
                const { wrong, right } = splitFix(e.en);
                return (
                  <li key={e.en} className="flex items-start gap-3 border-l-2 border-accent pl-3">
                    <span className="min-w-0 flex-1">
                      {wrong ? (
                        <span className="en block text-pretty text-mistake line-through decoration-1" lang="en">
                          <span className="sr-only">Sai: </span>
                          {wrong}
                        </span>
                      ) : null}
                      <span className="en block text-lg text-pretty" lang="en">
                        {wrong ? <span className="sr-only">Đúng: </span> : null}
                        {right}
                      </span>
                      <span className="block text-ink-soft text-pretty">{e.vi}</span>
                      {e.note ? (
                        <span className="mt-0.5 block text-sm text-pretty">
                          <Explain text={e.note} />
                        </span>
                      ) : null}
                    </span>
                    <SpeakButton text={right} compact />
                  </li>
                );
              })}
            </ul>
          ) : null}
          {s.tip ? (
            <p className="mt-4 rounded-xl bg-highlight/40 px-4 py-3 text-pretty">
              <span className="font-semibold">Mẹo: </span>
              <Explain text={s.tip} />
            </p>
          ) : null}
        </section>
      ))}

      <GuideQuiz questions={g.quiz} />

      {related.length ? (
        <section className="mt-8">
          <h2 className="font-semibold">Học tiếp trong app</h2>
          <ul className="mt-2 flex flex-col gap-2">
            {related.map((s) => (
              <li key={s!.id}>
                <Link
                  href={`/lessons/${s!.id}`}
                  className="flex min-h-12 items-center gap-3 rounded-xl border border-line bg-sheet px-4 py-2 transition-colors hover:border-accent"
                >
                  <Illustration id={s!.id} size={28} />
                  <span className="min-w-0 flex-1">{s!.title}</span>
                  <span aria-hidden="true" className="text-accent">
                    →
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      <BookFooter book={g.book} />
    </article>
  );
}
