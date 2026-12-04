import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import { SwipeView } from "@/components/habit/swipe-view";
import { allKoTopics } from "@/lib/ko/topics";
import { koWords } from "@/lib/ko/vocab";

export const metadata: Metadata = { title: "Lướt từ", robots: NOINDEX };

export default function SwipePage() {
  const topics = allKoTopics().map(({ id, title, words }) => ({ id, title, words }));
  const words = koWords().map(({ id, word, spoken, meanings, examples }) => ({
    id, word, pronunciation: spoken, meaning: meanings[0].vi,
    example: { text: examples[0].ko, vi: examples[0].vi },
  }));
  return <SwipeView lang="ko" topics={topics} words={words} />;
}
