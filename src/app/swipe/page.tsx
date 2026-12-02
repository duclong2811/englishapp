import type { Metadata } from "next";
import { SwipeView } from "@/components/habit/swipe-view";
import { getVocabData } from "@/lib/vocab/data";

export const metadata: Metadata = { title: "Lướt từ" };

export default async function SwipePage() {
  const { getTopics, getStudyWords } = await getVocabData();
  const topics = getTopics().map(({ id, title, words, level }) => ({ id, title, words, file: level.toLowerCase() }));
  const inTopic = new Set(topics.flatMap((topic) => topic.words));
  const extraFiles = Object.fromEntries(getStudyWords().filter(({ id }) => !inTopic.has(id))
    .map(({ id, level }) => [id, level.toLowerCase()]));
  return <SwipeView lang="en" topics={topics} extraFiles={extraFiles} />;
}
