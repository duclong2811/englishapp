import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { ReviewSwitch } from "@/components/review-switch";
import { TestsOverview } from "@/components/tests/tests-overview";
import { GRAMMAR_LEVELS } from "@/content/grammar/syllabus";
import { TEST_LEVELS } from "@/lib/tests/build-bank";
import { getVocabData } from "@/lib/vocab/data";

export const metadata: Metadata = {
  title: "Bài kiểm tra tiếng Anh theo cấp độ",
  description: "Bài kiểm tra tiếng Anh từ A1 đến C2: từ vựng, ngữ pháp, nghe, viết và nói, chấm điểm ngay.",
  alternates: { canonical: "/tests" },
};

export default async function TestsPage() {
  const { getTopics } = await getVocabData();
  const levels = TEST_LEVELS.map((level) => ({
    level,
    units: GRAMMAR_LEVELS[level].units.map(({ id, title }) => ({ id, title })),
    topics: getTopics(level).map(({ id, title }) => ({ id, title })),
  }));
  return (
    <>
      <ReviewSwitch current="tests" />
      <PageHeading
        title="Kiểm tra"
        intro="Đề rút ngẫu nhiên từ kho câu hỏi của từng cấp, mỗi lần một đề mới. Làm xong biết ngay mình yếu phần nào."
      />
      <TestsOverview levels={levels} />
    </>
  );
}
