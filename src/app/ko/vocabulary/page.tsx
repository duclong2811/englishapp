import type { Metadata } from "next";
import Link from "next/link";
import { SavedDecks } from "@/components/saved-decks";
import { PageHeading } from "@/components/empty-state";
import { SwipeLink } from "@/components/habit/swipe-link";
import { KoReviewLink } from "@/components/ko/ko-review-link";
import { koCounts, koWords } from "@/lib/ko/vocab";
import { KO_GRADES } from "@/lib/ko/vocab-schema";

export const metadata: Metadata = {
  title: "Từ vựng tiếng Hàn theo cấp độ TOPIK",
  description: "Từ vựng tiếng Hàn theo danh sách của Viện Quốc ngữ Hàn Quốc: nghĩa tiếng Việt, âm Hán Việt, cách đọc và câu ví dụ.",
  alternates: { canonical: "/ko/vocabulary" },
};

const TOPIK: Record<string, string> = { A: "TOPIK 1–2", B: "TOPIK 3–4", C: "TOPIK 5–6" };

export default function KoVocabularyPage() {
  const nf = new Intl.NumberFormat("vi-VN");
  return (
    <>
      <PageHeading
        title="Từ vựng tiếng Hàn"
        intro="Danh sách từ cho người học của Viện Quốc ngữ Hàn Quốc, chia ba cấp. Mỗi từ có nghĩa tiếng Việt, âm Hán Việt khi có, cách đọc thực tế và câu ví dụ."
      />
      <SwipeLink lang="ko" />
      <SavedDecks lang="ko" />
      <div className="mb-4 max-w-xl">
        <KoReviewLink ids={koWords().map((w) => w.id)} />
      </div>
      <ul className="grid gap-3 sm:grid-cols-3">
        {koCounts().map((c) => {
          const pct = Math.round((c.written / c.total) * 100);
          return (
            <li key={c.grade}>
              <Link
                href={`/ko/vocabulary/${c.grade.toLowerCase()}`}
                className="flex h-full flex-col gap-2 rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="text-lg font-semibold">{KO_GRADES[c.grade]}</span>
                <span className="text-sm text-ink-soft">{TOPIK[c.grade]}</span>
                <span className="mt-2 flex items-center gap-3 text-xs text-ink-soft tabular-nums">
                  <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
                    <span className="block h-full rounded-full bg-accent" style={{ width: `${pct}%` }} />
                  </span>
                  Đã soạn {nf.format(c.written)}/{nf.format(c.total)}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      <p className="mt-8 max-w-3xl text-xs text-ink-soft text-pretty">
        Danh sách từ: 국립국어원 「한국어 학습용 어휘 목록」 (2003), giấy phép KOGL loại 1. Âm Hán Việt đối chiếu với cơ sở dữ liệu Unihan của
        Unicode. Nghĩa và câu ví dụ do app tự soạn.
      </p>
    </>
  );
}
