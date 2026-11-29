"use client";

import Link from "next/link";
import { useState } from "react";
import { Illustration } from "@/components/illustration";
import type { GuideCategory } from "@/lib/guides/schema";
import { levelLabel } from "@/lib/guides/level";

type Item = { id: string; category: GuideCategory; title: string; summary: string; levels: string[]; band?: string; minutes: number };
type Category = { id: GuideCategory; title: string; description: string };

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const chip = (on: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
    on ? "border-accent bg-accent text-accent-ink" : "border-line bg-sheet hover:border-accent"
  }`;

/** Guides grouped by category, filtered by category and level. */
export function GuideList({ guides, categories }: { guides: Item[]; categories: Category[] }) {
  const [cat, setCat] = useState<GuideCategory | "all">("all");
  const [level, setLevel] = useState<string>("all");
  const shown = guides.filter((g) => (cat === "all" || g.category === cat) && (level === "all" || g.levels.includes(level)));
  const groups = categories.filter((c) => shown.some((g) => g.category === c.id));

  return (
    <div>
      <div className="flex flex-col gap-3">
        <div role="group" aria-label="Nhóm" className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={cat === "all"} onClick={() => setCat("all")} className={chip(cat === "all")}>
            Tất cả
          </button>
          {categories.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={chip(cat === c.id)}>
              {c.title}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Cấp độ" className="flex flex-wrap items-center gap-2">
          <span className="text-sm text-ink-soft">Cấp độ:</span>
          {["all", ...LEVELS].map((l) => (
            <button key={l} type="button" aria-pressed={level === l} onClick={() => setLevel(l)} className={`${chip(level === l)} min-h-10 px-3`}>
              {l === "all" ? "Mọi cấp" : l}
            </button>
          ))}
        </div>
      </div>

      {!shown.length ? <p className="mt-8 text-ink-soft">Chưa có bài nào cho lựa chọn này.</p> : null}
      {groups.map((c) => (
        <section key={c.id} aria-labelledby={`cat-${c.id}`} className="mt-10">
          <div className="flex items-center gap-3">
            <Illustration id={`guide-${c.id}`} size={40} />
            <div>
              <h2 id={`cat-${c.id}`} className="text-lg font-semibold">
                {c.title}
              </h2>
              <p className="text-sm text-ink-soft">{c.description}</p>
            </div>
          </div>
          <ul className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {shown
              .filter((g) => g.category === c.id)
              .map((g) => (
                <li key={g.id}>
                  <Link
                    href={`/guides/${g.id}`}
                    className="flex h-full flex-col gap-2 rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                  >
                    <span className="flex flex-wrap items-center gap-2 text-xs">
                      <span className="rounded-full bg-accent/10 px-2 py-0.5 font-semibold text-accent" translate="no">
                        {levelLabel(g.levels)}
                      </span>
                      {g.band ? <span className="rounded-full bg-line/60 px-2 py-0.5 font-semibold">IELTS {g.band}</span> : null}
                      <span className="text-ink-soft">{g.minutes} phút đọc</span>
                    </span>
                    <span className="font-semibold text-balance">{g.title}</span>
                    <span className="line-clamp-3 text-sm text-ink-soft text-pretty">{g.summary}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
