"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";
import { dueIds, getServerSnapshot, getSnapshot, subscribe } from "@/lib/vocab/srs-store";

const primary =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-accent px-6 font-semibold text-accent-ink transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const secondary =
  "inline-flex min-h-12 items-center justify-center rounded-full border border-line bg-sheet px-6 font-semibold transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";
const tile =
  "card flex min-h-14 items-center justify-between gap-3 rounded-xl px-4 py-3 font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

/** Top of Ôn tập: the words due today first, then the other ways to review. */
export function ReviewHero() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const learned = state ? Object.keys(state.cards).length : 0;
  const due = state ? dueIds(state, Object.keys(state.cards), new Date()).length : 0;
  const nf = new Intl.NumberFormat("vi-VN");

  return (
    <div className="mb-10 grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] [&>*]:min-w-0">
      <section aria-labelledby="due-heading" aria-live="polite" className="card oli-fade flex flex-col items-start justify-center p-6 sm:p-7">
        <h2 id="due-heading" className="text-sm font-medium text-ink-soft">
          Ôn từ vựng hôm nay
        </h2>
        {state === null ? (
          <p className="mt-3 text-ink-soft">Đang tải tiến độ…</p>
        ) : due > 0 ? (
          <>
            <p className="mt-2 text-3xl font-semibold tracking-tight tabular-nums">{nf.format(due)} từ đến hạn</p>
            <p className="mt-2 text-ink-soft">Ôn đúng lúc sắp quên giúp nhớ lâu nhất. Mất khoảng {Math.max(1, Math.round(due / 6))} phút.</p>
            <Link href="/vocabulary/review" className={`mt-5 ${primary}`}>
              Ôn ngay
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-balance">
              {learned ? "Không có từ đến hạn. Bạn đã ôn đủ hôm nay." : "Chưa có từ nào để ôn"}
            </p>
            <p className="mt-2 text-ink-soft">
              {learned ? `Đã học ${nf.format(learned)} từ. Muốn luyện thêm thì làm bài luyện tập.` : "Học một bộ từ trong Từ vựng, từ sẽ quay lại đây đúng lúc cần ôn."}
            </p>
            <Link href={learned ? "/vocabulary/practice" : "/vocabulary"} className={`mt-5 ${secondary}`}>
              {learned ? "Luyện tập" : "Học từ mới"}
            </Link>
          </>
        )}
      </section>
      <div className="flex flex-col gap-3">
        <Link href="/swipe" className={tile}>
          <span>
            <span className="block">Lướt từ</span>
            <span className="block text-sm font-normal text-ink-soft">Vuốt qua từng từ, ôn nhẹ nhàng.</span>
          </span>
          <span aria-hidden="true" className="text-accent">→</span>
        </Link>
        <a href="#saved-decks" className={tile}>
          <span>
            <span className="block">Bộ thẻ của tôi</span>
            <span className="block text-sm font-normal text-ink-soft">Từ và quy tắc bạn đã bấm ★.</span>
          </span>
          <span aria-hidden="true" className="text-accent">↓</span>
        </a>
        <Link href="/tests" className={tile}>
          <span>
            <span className="block">Kiểm tra</span>
            <span className="block text-sm font-normal text-ink-soft">Đề ngẫu nhiên theo cấp, chấm điểm ngay.</span>
          </span>
          <span aria-hidden="true" className="text-accent">→</span>
        </Link>
      </div>
    </div>
  );
}
