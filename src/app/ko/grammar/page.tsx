import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { KoGrammarList } from "@/components/ko/ko-grammar-list";
import { KO_GRAMMAR_UNITS } from "@/content/ko/grammar/beginner";

export const metadata: Metadata = { title: "Ngữ pháp" };

export default function KoGrammarPage() {
  const units = KO_GRAMMAR_UNITS.map((u) => ({ id: u.id, title: u.title, lessons: u.lessons.map(({ id, title, summary }) => ({ id, title, summary })) }));
  return (
    <>
      <PageHeading
        title="Ngữ pháp sơ cấp"
        intro="16 bài cho người mới (TOPIK 1–2): trợ từ, đuôi câu lịch sự, thì quá khứ, phủ định, số đếm, muốn và có thể. Mỗi bài có ví dụ, lỗi người Việt hay mắc và bài luyện."
      />
      <KoGrammarList units={units} />
    </>
  );
}
