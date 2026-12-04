import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { KoSyllabus } from "@/components/ko/ko-syllabus";
import { KO_GRAMMAR_UNITS } from "@/content/ko/grammar";

export const metadata: Metadata = {
  title: "Ngữ pháp tiếng Hàn sơ cấp (TOPIK 1–2)",
  description: "32 bài ngữ pháp tiếng Hàn sơ cấp cho người Việt: hội thoại mẫu, quy tắc trợ từ, lỗi thường gặp và bài tập có chấm điểm.",
  alternates: { canonical: "/ko/grammar" },
};

export default function KoGrammarPage() {
  let n = 0;
  const units = KO_GRAMMAR_UNITS.map((u) => ({
    id: u.id,
    title: u.title,
    level: u.level,
    items: u.lessons.map(({ id, title, summary }) => ({ id, title, summary, number: ++n })),
  }));
  return (
    <>
      <PageHeading title="Ngữ pháp" intro="Học ngữ pháp tiếng Hàn qua hội thoại mẫu, giải thích bằng tiếng Việt và bài tập có chấm điểm." />
      <KoSyllabus units={units} />
    </>
  );
}
