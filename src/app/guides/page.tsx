import type { Metadata } from "next";
import { PageHeading } from "@/components/empty-state";
import { GuideList } from "@/components/guides/guide-list";
import { getGuides } from "@/lib/guides";
import { GUIDE_CATEGORIES, type GuideCategory } from "@/lib/guides/schema";

export const metadata: Metadata = {
  title: "Cẩm nang học tiếng Anh và IELTS",
  description: "Mẹo học, so sánh các cặp ngữ pháp dễ nhầm và hướng dẫn kỹ năng IELTS, viết riêng cho người Việt, kèm ví dụ và câu hỏi tự kiểm tra.",
  alternates: { canonical: "/guides" },
};

export default function GuidesPage() {
  const guides = getGuides().map(({ id, category, title, summary, levels, band, minutes }) => ({ id, category, title, summary, levels, band, minutes }));
  const categories = (Object.keys(GUIDE_CATEGORIES) as GuideCategory[])
    .filter((id) => guides.some((g) => g.category === id))
    .map((id) => ({ id, ...GUIDE_CATEGORIES[id] }));
  return (
    <>
      <PageHeading
        title="Cẩm nang"
        intro="Bài đọc ngắn: phân biệt ngữ pháp và từ dễ nhầm, lỗi người Việt hay mắc, mẹo học và kỹ năng thi IELTS. Mỗi bài ghi rõ dành cho cấp độ nào."
      />
      <GuideList guides={guides} categories={categories} />
    </>
  );
}
