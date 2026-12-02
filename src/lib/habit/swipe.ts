import type { SavedCard } from "@/lib/saved-decks";

export type SwipeCard = {
  id: string;
  word: string;
  pronunciation?: string | null;
  meaning: string;
  example?: { text: string; vi: string } | null;
};
export type SwipeTopic = { id: string; title: string; words: string[]; file?: string };
export type SwipeAction = "next" | "known" | "unknown";

export function swipeAction(dx: number, dy: number): SwipeAction | undefined {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < 45) return;
  if (Math.abs(dx) > Math.abs(dy)) return dx > 0 ? "known" : "unknown";
  if (dy < 0) return "next";
}

export function toSwipeCard(card: SavedCard): SwipeCard | null {
  if (card.kind === "word") return {
    id: card.id, word: card.headword, pronunciation: card.ipa, meaning: card.meaning,
    example: card.example && { text: card.example.en, vi: card.example.vi },
  };
  if (card.kind === "ko-word") return {
    id: card.id, word: card.word, pronunciation: card.spoken, meaning: card.meanings[0]?.vi ?? "",
    example: card.example && { text: card.example.ko, vi: card.example.vi },
  };
  return null;
}
