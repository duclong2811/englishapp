import type { Metadata } from "next";
import { LevelList, pageCount, toLevel } from "@/components/vocab/level-list";
import { getVocabData, LEVELS } from "@/lib/vocab/data";

export async function generateStaticParams() {
  const { getWordsByLevel } = await getVocabData();
  return LEVELS.flatMap((level) =>
    Array.from({ length: pageCount(getWordsByLevel(level).length) - 1 }, (_, i) => ({ level: level.toLowerCase(), page: String(i + 2) })),
  );
}

export async function generateMetadata({ params }: PageProps<"/vocabulary/level/[level]/[page]">): Promise<Metadata> {
  const { level, page } = await params;
  const l = toLevel(level);
  if (!l) return { title: "Từ vựng" };
  return {
    title: `Danh sách từ vựng tiếng Anh ${l}, trang ${page}`,
    description: `Từ vựng tiếng Anh cấp độ ${l} (trang ${page}) xếp theo độ thông dụng, có phiên âm và nghĩa tiếng Việt.`,
    alternates: { canonical: `/vocabulary/level/${level}/${page}` },
  };
}

export default async function LevelPageN({ params }: PageProps<"/vocabulary/level/[level]/[page]">) {
  const { level, page } = await params;
  return <LevelList levelParam={level} page={Number(page)} />;
}
