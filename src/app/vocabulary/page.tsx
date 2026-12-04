import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { SwipeLink } from "@/components/habit/swipe-link";
import { VocabOverview } from "@/components/vocab/vocab-overview";
import { getVocabData } from "@/lib/vocab/data";

export const metadata: Metadata = {
  title: "Từ vựng tiếng Anh theo chủ đề",
  description: "Hơn 8.000 từ vựng tiếng Anh theo chủ đề và cấp độ CEFR, có nghĩa tiếng Việt, phiên âm, câu ví dụ, thẻ ghi nhớ và ôn tập ngắt quãng.",
  alternates: { canonical: "/vocabulary" },
};

export default async function VocabularyPage() {
  const { getLevelCounts, getTopics } = await getVocabData();
  const topics = getTopics().map(({ id, title, description, level, sets }) => ({ id, title, description, level, sets }));

  return (
    <>
      <PageHeading
        title="Từ vựng"
        intro="Học từ theo chủ đề, mỗi lần một bộ khoảng 10 từ, rồi ôn lại đúng lúc sắp quên."
      />

      <SwipeLink />
      <VocabOverview topics={topics} counts={getLevelCounts()} />
    </>
  );
}
