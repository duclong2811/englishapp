import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import { Review, type ReviewCard } from "@/components/vocab/review";
import { SwipeLink } from "@/components/habit/swipe-link";
import { getVocabData, POS_VI } from "@/lib/vocab/data";

export const metadata: Metadata = { title: "Ôn từ vựng", robots: NOINDEX };

export default async function ReviewPage() {
  const { getStudyWords } = await getVocabData();
  const cards: ReviewCard[] = getStudyWords().map((w) => ({
    id: w.id,
    headword: w.headword,
    ipa: w.ipa,
    meanings: w.meanings.map((m) => ({ pos: POS_VI[m.pos] ?? m.pos, vi: m.vi })),
    note: w.note,
    example: w.examples[0],
  }));
  return <><SwipeLink /><Review cards={cards} /></>;
}
