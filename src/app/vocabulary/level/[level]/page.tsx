import type { Metadata } from "next";
import { LevelList, toLevel } from "@/components/vocab/level-list";
import { LEVELS } from "@/lib/vocab/data";

export function generateStaticParams() {
  return LEVELS.map((level) => ({ level: level.toLowerCase() }));
}

export async function generateMetadata({ params }: PageProps<"/vocabulary/level/[level]">): Promise<Metadata> {
  const level = toLevel((await params).level);
  if (!level) return { title: "Từ vựng" };
  return {
    title: `Danh sách từ vựng tiếng Anh ${level} theo độ thông dụng`,
    description: `Toàn bộ từ vựng tiếng Anh cấp độ ${level} xếp theo độ thông dụng, có phiên âm và nghĩa tiếng Việt, mở từng từ để xem ví dụ và cách dùng.`,
    alternates: { canonical: `/vocabulary/level/${level.toLowerCase()}` },
  };
}

export default async function LevelPage({ params }: PageProps<"/vocabulary/level/[level]">) {
  return <LevelList levelParam={(await params).level} page={1} />;
}
