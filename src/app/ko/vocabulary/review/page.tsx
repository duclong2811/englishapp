import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import Link from "next/link";
import { KoReview } from "@/components/ko/ko-review";
import { SwipeLink } from "@/components/habit/swipe-link";
import { koWords, toKoCard } from "@/lib/ko/vocab";

export const metadata: Metadata = { title: "Ôn tập từ vựng", robots: NOINDEX };

export default function KoReviewPage() {
  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href="/ko/vocabulary" className="back-link">
        Từ vựng
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Ôn tập từ vựng</h1>
      <p className="mt-2 text-ink-soft text-pretty">Nhìn từ, nhớ lại nghĩa, lật thẻ rồi tự chấm. App hẹn ngày ôn tiếp theo theo mức bạn nhớ.</p>
      <div className="mt-4"><SwipeLink lang="ko" /></div>
      <KoReview cards={koWords().map(toKoCard)} />
    </div>
  );
}
