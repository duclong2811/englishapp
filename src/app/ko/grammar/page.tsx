import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { KoGrammarList } from "@/components/ko/ko-grammar-list";
import { KO_GRAMMAR_UNITS } from "@/content/ko/grammar/beginner";

export const metadata: Metadata = { title: "Ngữ pháp" };

export default function KoGrammarPage() {
  const units = KO_GRAMMAR_UNITS.map((u) => ({ id: u.id, title: u.title, level: u.level, lessons: u.lessons.map(({ id, title, summary }) => ({ id, title, summary })) }));
  return (
    <>
      <PageHeading
        title="Ngữ pháp sơ cấp"
        intro="32 bài cho người mới (TOPIK 1–2). Sơ cấp 1: trợ từ, đuôi câu lịch sự, quá khứ, phủ định, số đếm. Sơ cấp 2: nối câu, kế hoạch, đang làm, phải, nếu, so sánh, kính ngữ và cách nói thân mật."
      />
      <KoGrammarList units={units} />
    </>
  );
}
