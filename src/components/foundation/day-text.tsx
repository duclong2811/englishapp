import { Explain } from "@/components/grammar/rich-text";
import type { FoundationDay } from "@/lib/foundation/schema";

/** The teaching steps of a day as one reading page, rendered on the server (review and search engines). */
export function DayText({ day }: { day: FoundationDay }) {
  return (
    <details className="group mx-auto mt-10 max-w-[42rem] rounded-2xl border border-line bg-sheet">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 font-semibold [&::-webkit-details-marker]:hidden">
        Đọc toàn bộ bài trên một trang
        <span aria-hidden="true" className="text-ink-soft transition-transform group-open:rotate-90">
          ›
        </span>
      </summary>
      <div className="border-t border-line px-5 pb-6 leading-relaxed text-pretty">
        <h2 className="mt-5 text-xl font-semibold">
          Ngày {day.day}: {day.title}
        </h2>
        <p className="mt-2 text-ink-soft">{day.goal}</p>
        {day.steps.map((step, i) => {
          if (step.type === "explain") {
            return (
              <section key={i} className="mt-6">
                <h3 className="font-semibold">{step.heading}</h3>
                {step.body.map((b, j) => (
                  <p key={j} className="mt-2">
                    <Explain text={b} />
                  </p>
                ))}
                {step.examples.length ? (
                  <ul className="mt-3 flex flex-col gap-2 border-l-2 border-accent pl-3">
                    {step.examples.map((e, j) => (
                      <li key={j}>
                        <span lang="en" className="en block">
                          {e.en}
                          {e.ipa ? <span className="ml-2 text-ink-soft">{e.ipa}</span> : null}
                        </span>
                        <span className="block text-sm text-ink-soft">{e.vi}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </section>
            );
          }
          if (step.type === "sound") {
            return (
              <section key={i} className="mt-6">
                <h3 className="font-semibold">Âm {step.symbol}</h3>
                <p className="mt-2">
                  <strong>Cách đọc:</strong> {step.howTo}
                </p>
                <p className="mt-2">
                  <strong>So với tiếng Việt:</strong> {step.likeVi}
                </p>
                <ul className="mt-3 flex flex-col gap-1 border-l-2 border-accent pl-3">
                  {step.words.map((w, j) => (
                    <li key={j}>
                      <span lang="en" className="en">
                        {w.en}
                      </span>{" "}
                      <span className="text-ink-soft">{w.ipa}</span> · {w.vi}
                    </li>
                  ))}
                </ul>
                {step.pairs?.length ? (
                  <p className="mt-2 text-sm text-ink-soft">Cặp dễ nhầm: {step.pairs.map((p) => p.join(" / ")).join(", ")}</p>
                ) : null}
              </section>
            );
          }
          return null;
        })}
      </div>
    </details>
  );
}
