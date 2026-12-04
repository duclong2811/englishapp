import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import { Practice } from "@/components/vocab/practice";
import { getVocabData, toPracticeWord } from "@/lib/vocab/data";
import { wordImage } from "@/lib/vocab/word-images";

export const metadata: Metadata = { title: "Nhìn hình chọn từ", robots: NOINDEX };

export default async function PicturesPage() {
  const { getStudyWords } = await getVocabData();
  const words = getStudyWords()
    .filter((w) => wordImage(w.id))
    .map(toPracticeWord);
  return <Practice words={words} pictures />;
}
