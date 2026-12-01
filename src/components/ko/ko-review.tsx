"use client";

import { recordActivity } from "@/lib/habit/activity";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Grade } from "ts-fsrs";
import { koSrs } from "@/lib/ko/srs";
import type { KoCard } from "@/lib/ko/vocab";
import { dueIds, GRADES, preview } from "@/lib/vocab/srs-store";
import { KoWordDetails, KoWordFront } from "./ko-word-card";

function formatInterval(from: Date, to: Date) {
  const minutes = Math.max(1, Math.round((+to - +from) / 60000));
  if (minutes < 60) return `${minutes} phút`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours} giờ`;
  const days = Math.round(hours / 24);
  if (days < 31) return `${days} ngày`;
  return `${Math.round(days / 30)} tháng`;
}

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Due Korean words, one card at a time: recall, reveal, rate. */
export function KoReview({ cards }: { cards: KoCard[] }) {
  const state = useSyncExternalStore(koSrs.subscribe, koSrs.getSnapshot, koSrs.getServerSnapshot);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [done, setDone] = useState(0);
  const revealRef = useRef<HTMLButtonElement>(null);

  // Fix the session queue once progress is available (first client render).
  if (queue === null && state) setQueue(dueIds(state, cards.map((c) => c.id), new Date()));

  const byId = new Map(cards.map((c) => [c.id, c]));
  const current = queue && queue.length ? byId.get(queue[0]) : undefined;
  const now = current ? new Date() : null;
  const options = current && state && now ? preview(state, current.id, now) : null;

  function rate(rating: Grade) {
    if (!current) return;
    koSrs.grade(current.id, rating, new Date());
    recordActivity("review", 1);
    setQueue((q) => (q ? q.slice(1) : q));
    setRevealed(false);
    setDone((d) => d + 1);
  }

  const rateRef = useRef(rate);
  const revealedRef = useRef(revealed);
  useEffect(() => {
    rateRef.current = rate;
    revealedRef.current = revealed;
  });
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.target instanceof HTMLElement && e.target.closest("dialog, button, input, textarea, select, a")) return;
      if (!revealedRef.current && (e.key === " " || e.key === "Enter")) {
        e.preventDefault();
        setRevealed(true);
      } else if (revealedRef.current) {
        const g = GRADES.find((x) => x.key === e.key);
        if (g) {
          e.preventDefault();
          rateRef.current(g.rating);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (queue === null) return <p className="mt-6 text-ink-soft">Đang tải…</p>;
  if (!current) {
    return (
      <section aria-live="polite" className="mt-6 rounded-2xl border border-line bg-sheet p-6">
        <p className="text-2xl font-semibold">{done ? `Xong ${done} thẻ.` : "Không có thẻ nào đến hạn."}</p>
        <p className="mt-2 text-ink-soft text-pretty">Từ đã học sẽ tự quay lại đúng lúc bạn sắp quên. Trong lúc chờ, học thêm một bộ từ mới nhé.</p>
        <Link href="/ko/vocabulary/a" className={`${primary} mt-5`}>
          Học từ mới
        </Link>
      </section>
    );
  }

  return (
    <section className="mt-6">
      <p className="text-sm text-ink-soft tabular-nums">Còn {queue!.length} thẻ</p>
      <div className="oli mt-2 rounded-2xl border border-line p-6 sm:p-8">
        <KoWordFront card={current} />
        {revealed ? (
          <div className="mt-5">
            <KoWordDetails card={current} />
          </div>
        ) : (
          <p className="mt-4 text-ink-soft">Nhớ lại nghĩa của từ này rồi lật thẻ.</p>
        )}
      </div>
      {revealed && options && now ? (
        <div className="mt-6 grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Bạn nhớ từ này thế nào?">
          {GRADES.map((g) => (
            <button
              key={g.label}
              type="button"
              onClick={() => rate(g.rating)}
              className="flex min-h-14 flex-col items-center justify-center rounded-xl border-2 border-line bg-sheet px-3 py-2 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span className="font-semibold">{g.label}</span>
              <span className="text-xs text-ink-soft tabular-nums">{formatInterval(now, options[g.rating].card.due)}</span>
            </button>
          ))}
        </div>
      ) : (
        <button ref={revealRef} type="button" onClick={() => setRevealed(true)} className={`${primary} mt-6 w-full sm:w-auto`}>
          Lật thẻ
        </button>
      )}
      <p className="mt-4 hidden text-center text-xs text-ink-soft [@media(pointer:fine)]:block">Phím tắt: Space để lật, 1–4 để chấm</p>
    </section>
  );
}
