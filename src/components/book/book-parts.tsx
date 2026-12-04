import { Explain } from "@/components/grammar/rich-text";
import { viDate, type Book } from "@/lib/content/book";
import { jsonLd, plainText } from "@/lib/seo/site";

/** The editors' byline shown on every content page. */
export const EDITOR = "Ban biên soạn Vở tiếng Anh";

/** "Nói dễ hiểu": the rule in plain words for complete beginners and children. */
export function EasyBox({ text }: { text: string }) {
  return (
    <p className="mt-4 rounded-xl bg-highlight/40 px-4 py-3 leading-relaxed text-pretty">
      <span className="font-semibold">Nói dễ hiểu: </span>
      <Explain text={text} />
    </p>
  );
}

/** "Ghi nhớ nhanh": the answer in 1–3 sentences, at the top of the page. */
export function QuickBox({ items }: { items: string[] }) {
  return (
    <aside aria-label="Ghi nhớ nhanh" className="mt-5 rounded-2xl border-l-4 border-accent bg-accent/5 px-5 py-4">
      <p className="text-sm font-semibold text-accent">Ghi nhớ nhanh</p>
      <ul className="mt-2 flex flex-col gap-1.5 leading-relaxed text-pretty">
        {items.map((t) => (
          <li key={t}>
            <Explain text={t} />
          </li>
        ))}
      </ul>
    </aside>
  );
}

/**
 * Bottom of a content page: questions learners ask (with FAQPage data),
 * sources, editors and review date. Without `book`, only the byline shows.
 */
export function BookFooter({
  book,
  sources = [],
  credit = "Ví dụ và giải thích do ban biên soạn tự viết cho người Việt.",
}: {
  book?: Book;
  sources?: { title: string; url?: string }[];
  credit?: string;
}) {
  const all = [...(book?.sources ?? []), ...sources];
  return (
    <div className="mx-auto mt-10 max-w-[42rem]">
      {book ? (
        <section aria-labelledby="faq-heading">
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={jsonLd({
              "@type": "FAQPage",
              mainEntity: book.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: plainText(f.a) } })),
            })}
          />
          <h2 id="faq-heading" className="text-xl font-semibold">
            Câu hỏi thường gặp
          </h2>
          <dl className="mt-4 flex flex-col gap-4">
            {book.faq.map((f) => (
              <div key={f.q} className="rounded-xl border border-line bg-sheet px-4 py-3">
                <dt className="font-semibold text-pretty">{f.q}</dt>
                <dd className="mt-1 leading-relaxed text-pretty">
                  <Explain text={f.a} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}
      <footer className="mt-8 border-t border-line pt-4 text-sm text-ink-soft text-pretty">
        <p>
          Biên soạn: <span className="font-medium text-ink">{EDITOR}</span>
          {book?.updated ? <> · Cập nhật {viDate(book.updated)}</> : null}. {credit}
        </p>
        {all.length ? (
          <p className="mt-1">
            Tham khảo:{" "}
            {all.map((s, i) => (
              <span key={s.title}>
                {i ? "; " : ""}
                {s.url ? (
                  <a href={s.url} rel="noopener" target="_blank" className="underline hover:text-accent">
                    {s.title}
                  </a>
                ) : (
                  s.title
                )}
              </span>
            ))}
            .
          </p>
        ) : null}
      </footer>
    </div>
  );
}
