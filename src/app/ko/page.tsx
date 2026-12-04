import type { Metadata } from "next";
import Link from "next/link";
import { PageHeading } from "@/components/empty-state";

export const metadata: Metadata = {
  title: { absolute: "Học tiếng Hàn cho người Việt" },
  description: "Học tiếng Hàn miễn phí: bảng chữ Hangul, 925 từ vựng sơ cấp có âm Hán Việt, 32 bài ngữ pháp TOPIK 1–2 giải thích bằng tiếng Việt.",
  alternates: { canonical: "/ko" },
};

/** Sino-Korean words read almost like their Hán Việt counterparts. */
const SINO = [
  { ko: "학생", hanja: "學生", vi: "học sinh" },
  { ko: "준비", hanja: "準備", vi: "chuẩn bị" },
  { ko: "문제", hanja: "問題", vi: "vấn đề" },
  { ko: "시간", hanja: "時間", vi: "thời gian" },
];

const STEPS = [
  { title: "Từ vựng sơ cấp", body: "925 từ kèm âm Hán Việt khi có, cách đọc thực tế và câu ví dụ, đang được soạn theo từng đợt. Sau đó có ôn tập ngắt quãng như phần tiếng Anh." },
  { title: "Nghe, nói và kiểm tra", body: "Câu mẫu có cách đọc thực tế, luyện nói, bài kiểm tra theo cấp và Cẩm nang cho người Việt." },
];

export default function KoreanHome() {
  return (
    <>
      <PageHeading
        title="Tiếng Hàn"
        intro="Bắt đầu với bảng chữ Hangul, rồi học ngữ pháp sơ cấp. Từ vựng đang được soạn. Tiến độ học tiếng Hàn được lưu riêng, không ảnh hưởng phần tiếng Anh."
      />

      <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <section aria-labelledby="sino-heading" className="oli rounded-2xl border border-line p-6 sm:p-7">
          <h2 id="sino-heading" className="text-sm font-medium text-ink-soft">
            Lợi thế của người Việt
          </h2>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">Nhiều từ tiếng Hàn đọc gần giống Hán Việt</p>
          <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {SINO.map((w) => (
              <li key={w.ko} className="rounded-xl border border-line bg-sheet px-3 py-3 text-center">
                <span lang="ko" className="ko block text-2xl font-medium">
                  {w.ko}
                </span>
                <span lang="zh-Hant" className="block text-sm text-ink-soft" translate="no">
                  {w.hanja}
                </span>
                <span className="mt-1 block font-medium">{w.vi}</span>
              </li>
            ))}
          </ul>
        </section>

        <aside className="flex flex-col gap-3">
          <Link
            href="/ko/hangul"
            className="flex flex-col gap-1 rounded-xl border-2 border-accent bg-sheet px-4 py-4 transition-colors hover:bg-accent/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="font-semibold text-accent">Bắt đầu: bảng chữ Hangul →</span>
            <span className="text-sm text-ink-soft">7 bài ngắn, học vài buổi là đọc được.</span>
          </Link>
          <Link
            href="/ko/grammar"
            className="flex flex-col gap-1 rounded-xl border border-line bg-sheet px-4 py-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="font-semibold">Ngữ pháp sơ cấp →</span>
            <span className="text-sm text-ink-soft">32 bài sơ cấp 1 và 2: trợ từ, đuôi câu, nối câu, kính ngữ.</span>
          </Link>
          <div className="rounded-xl border border-line bg-sheet px-4 py-3">
            <p className="text-sm font-semibold">Cấp độ</p>
            <p className="mt-1 text-sm text-ink-soft text-pretty">Theo TOPIK: cấp 1–2 (TOPIK I) cho người mới, cấp 3–6 (TOPIK II) cho trung cấp và cao cấp.</p>
          </div>
          <Link
            href="/"
            className="flex min-h-14 items-center justify-between gap-3 rounded-xl border border-line bg-sheet px-4 py-3 font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span>Tiếp tục học tiếng Anh</span>
            <span aria-hidden="true" className="text-accent">
              →
            </span>
          </Link>
        </aside>
      </div>

      <section aria-labelledby="steps-heading" className="mt-10 max-w-3xl">
        <h2 id="steps-heading" className="text-lg font-semibold">
          Sắp có
        </h2>
        <ol className="mt-4 flex flex-col gap-3">
          {STEPS.map((s, i) => (
            <li key={s.title} className="flex gap-4 rounded-xl border border-line bg-sheet p-4">
              <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/10 font-semibold text-accent tabular-nums">
                {i + 1}
              </span>
              <span>
                <span className="block font-semibold">{s.title}</span>
                <span className="mt-1 block text-ink-soft text-pretty">{s.body}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
