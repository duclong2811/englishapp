import { phraseBatches } from "@/content/phrases/vi";
import { PHRASE_TOPIC_IDS, phraseBatchSchema, type Phrase, type PhraseTopic } from "./schema";

const LEVEL_ORDER = ["A1", "A2", "B1", "B2", "C1", "C2"];

let cache: Phrase[] | undefined;

/** Every phrase, by topic, then from the lowest level up, in the order written. */
export function getPhrases(): Phrase[] {
  cache ??= phraseBatches
    .flatMap((b) => phraseBatchSchema.parse(b).phrases)
    .map((p, i) => ({ p, i }))
    .sort(
      (a, b) =>
        PHRASE_TOPIC_IDS.indexOf(a.p.topic) - PHRASE_TOPIC_IDS.indexOf(b.p.topic) ||
        LEVEL_ORDER.indexOf(a.p.level) - LEVEL_ORDER.indexOf(b.p.level) ||
        a.i - b.i,
    )
    .map(({ p }) => p);
  return cache;
}

export function getPhrase(id: string) {
  return getPhrases().find((p) => p.id === id);
}

export function phrasesOfTopic(topic: PhraseTopic) {
  return getPhrases().filter((p) => p.topic === topic);
}

/** Up to `n` other phrases of the same topic, nearest in the list first. */
export function relatedPhrases(phrase: Phrase, n = 6) {
  const list = phrasesOfTopic(phrase.topic);
  const at = list.findIndex((p) => p.id === phrase.id);
  return list
    .map((p, i) => ({ p, d: Math.abs(i - at) }))
    .filter(({ p }) => p.id !== phrase.id)
    .sort((a, b) => a.d - b.d)
    .slice(0, n)
    .map(({ p }) => p);
}
