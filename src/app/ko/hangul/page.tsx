import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { KoreanVoiceNote } from "@/components/ko/ko-speak";
import { HangulOverview } from "@/components/ko/hangul-overview";
import { HANGUL_LESSONS } from "@/content/ko/hangul";

export const metadata: Metadata = {
  title: "Học bảng chữ Hangul tiếng Hàn",
  description: "Học bảng chữ Hangul từ đầu: nguyên âm, phụ âm, ghép âm tiết và patchim, có nghe mẫu và bài luyện.",
  alternates: { canonical: "/ko/hangul" },
};

export default function HangulPage() {
  const lessons = HANGUL_LESSONS.map((l) => ({
    id: l.id,
    title: l.title,
    summary: l.summary,
    preview: l.letters ? l.letters.slice(0, 6).map((x) => x.char).join(" ") : l.words.slice(0, 3).map((w) => w.ko).join(" "),
  }));
  return (
    <>
      <PageHeading
        title="Bảng chữ Hangul"
        intro="7 bài ngắn: nguyên âm, phụ âm, cách ghép chữ, phụ âm cuối và quy tắc đọc nối. Mỗi bài có bảng chữ để nghe và 10 câu luyện tập."
      />
      <div className="mb-6 max-w-3xl">
        <KoreanVoiceNote />
      </div>
      <HangulOverview lessons={lessons} />
    </>
  );
}
