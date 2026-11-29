"use client";

import { useState } from "react";
import { AdminOnly } from "./admin-page";

type Row = { id: string; image: string; headword: string; level: string; meanings: string[]; topic: string };

/** Every word picture next to its word and meanings, grouped by topic, so wrong pairs are easy to spot. */
export function WordImageReview({ rows, skipped }: { rows: Row[]; skipped: { id: string; headword: string; reason: string }[] }) {
  return <AdminOnly>{() => <Review rows={rows} skipped={skipped} />}</AdminOnly>;
}

function Review({ rows, skipped }: { rows: Row[]; skipped: { id: string; headword: string; reason: string }[] }) {
  const [q, setQ] = useState("");
  const shown = rows.filter((r) => !q || r.headword.toLowerCase().includes(q.toLowerCase()) || r.topic.toLowerCase().includes(q.toLowerCase()));
  const topics = [...new Set(shown.map((r) => r.topic))].sort();
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-soft">
          {rows.length} từ có hình · {skipped.length} từ đã cân nhắc nhưng không gắn hình. Hình sai nghĩa thì báo Claude để gỡ.
        </p>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm từ hoặc chủ đề"
          className="min-h-11 rounded-xl border border-line bg-sheet px-4"
        />
      </div>
      {!rows.length ? <p className="text-ink-soft">Chưa có hình nào.</p> : null}
      {topics.map((t) => (
        <section key={t}>
          <h2 className="font-semibold">{t || "Không có chủ đề"}</h2>
          <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {shown
              .filter((r) => r.topic === t)
              .map((r) => (
                <li key={r.id} className="flex flex-col items-center gap-1 rounded-xl border border-line bg-sheet p-3 text-center">
                  {/* eslint-disable-next-line @next/next/no-img-element -- Static SVG preview. */}
                  <img src={`/word-images/${r.image}.svg`} alt="" width={64} height={64} />
                  <span className="en text-lg" lang="en">
                    {r.headword}
                  </span>
                  <span className="text-sm text-pretty">{r.meanings[0]}</span>
                  {r.meanings.length > 1 ? <span className="text-xs text-ink-soft">{r.meanings.slice(1).join(" · ")}</span> : null}
                  <span className="text-xs text-ink-soft" translate="no">
                    {r.image}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ))}
      {skipped.length ? (
        <section>
          <h2 className="font-semibold">Không gắn hình</h2>
          <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
            {skipped.map((s) => (
              <li key={s.id}>
                <span className="en font-medium" lang="en">
                  {s.headword}
                </span>
                <span className="text-ink-soft"> — {s.reason}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
