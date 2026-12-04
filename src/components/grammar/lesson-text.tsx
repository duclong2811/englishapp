import { EasyBox, QuickBox } from "@/components/book/book-parts";
import { DiagramView } from "@/components/book/timeline";
import { Explain, Marked } from "@/components/grammar/rich-text";
import type { GrammarLesson } from "@/lib/grammar/schema";

/**
 * The whole lesson as plain reading text, rendered on the server under the
 * step-by-step view. It serves as a one-page review for learners and lets
 * search engines read every rule and example, not only the first step.
 */
export function LessonText({ lesson, lang = "en" }: { lesson: GrammarLesson; lang?: "en" | "ko" }) {
  const cls = lang === "ko" ? "ko" : "en";
  return (
    <details className="group mx-auto mt-10 max-w-[42rem] rounded-2xl border border-line bg-sheet">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold [&::-webkit-details-marker]:hidden">
        Đọc toàn bộ bài trên một trang
        <span aria-hidden="true" className="text-ink-soft transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      <div className="border-t border-line px-5 pb-6 leading-relaxed text-pretty">
        <h2 className="mt-5 text-xl font-semibold">{lesson.title}</h2>
        <p className="mt-2 text-ink-soft">{lesson.summary}</p>
        {lesson.book ? <QuickBox items={lesson.book.quick} /> : null}

        <h3 className="mt-6 font-semibold">Hội thoại mẫu</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {lesson.dialogue.map((d, i) => (
            <li key={i}>
              <span lang={lang} className={`${cls} block`}>
                {d.who}: <Marked text={d.en} />
              </span>
              <span className="block text-sm text-ink-soft">{d.vi}</span>
            </li>
          ))}
        </ul>

        {lesson.sections.map((s, i) => (
          <section key={i} className="mt-6">
            <h3 className="font-semibold">{s.heading}</h3>
            {s.rule ? (
              <p className="mt-2">
                <Explain text={s.rule} />
              </p>
            ) : null}
            {s.formula.length ? (
              <ul className="mt-2 flex flex-col gap-1 font-medium">
                {s.formula.map((f, j) => (
                  <li key={j} lang={lang} className={cls}>
                    {f.label ? `${f.label}: ` : ""}
                    {f.text}
                  </li>
                ))}
              </ul>
            ) : null}
            {s.easy ? <EasyBox text={s.easy} /> : null}
            {s.diagram ? <DiagramView diagram={s.diagram} /> : null}
            {s.body.map((b, j) => (
              <p key={j} className="mt-2">
                <Explain text={b} />
              </p>
            ))}
            {s.table ? (
              <div className="mt-3 overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line text-left">
                      {s.table.head.map((h, j) => (
                        <th key={j} scope="col" className="py-1 pr-3 font-semibold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {s.table.rows.map((r, j) => (
                      <tr key={j} className="border-b border-line last:border-0">
                        {r.map((c, k) => (
                          <td key={k} className="py-1 pr-3">
                            <Explain text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}
            {s.examples.length ? (
              <ul className="mt-3 flex flex-col gap-2 border-l-2 border-accent pl-3">
                {s.examples.map((e, j) => (
                  <li key={j}>
                    <span lang={lang} className={`${cls} block`}>
                      <Marked text={e.en} />
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {e.vi}
                      {e.why ? ` · ${e.why}` : ""}
                    </span>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}

        <h3 className="mt-6 font-semibold">Lỗi thường gặp</h3>
        <ul className="mt-2 flex flex-col gap-2">
          {lesson.mistakes.map((m, i) => (
            <li key={i}>
              <span lang={lang} className={`${cls} block`}>
                <span className="text-mistake line-through decoration-1">{m.wrong}</span> → <span className="text-correct">{m.right}</span>
              </span>
              <span className="block text-sm text-ink-soft">{m.why}</span>
            </li>
          ))}
        </ul>
      </div>
    </details>
  );
}
