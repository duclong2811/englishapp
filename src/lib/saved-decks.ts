import type { Flashcard } from "@/lib/flashcards";
import type { KoCard } from "@/lib/ko/vocab";

export const SAVED_KEY = "saved:v1";
export const DEFAULT_DECK = "default";
export const SAVED_LIMIT = 300_000;
export type SavedCard = Flashcard | (KoCard & { kind: "ko-word" });
export type SavedItem = { at: string; card: SavedCard; removed?: false } | { at: string; removed: true };
export type SavedDeck = { id: string; name: string; at: string; deleted?: boolean; items: Record<string, SavedItem> };
export type SavedState = { decks: Record<string, SavedDeck> };

export const cardKey = (card: SavedCard) => `${card.kind}:${card.id}`;
export const defaultDeck: SavedDeck = { id: DEFAULT_DECK, name: "Đã lưu", at: "", items: {} };
export const emptySaved: SavedState = { decks: { [DEFAULT_DECK]: defaultDeck } };

export function activeDecks(state: SavedState) {
  return [state.decks[DEFAULT_DECK] ?? defaultDeck, ...Object.values(state.decks).filter((deck) => deck.id !== DEFAULT_DECK && !deck.deleted)];
}

export function activeItems(deck: SavedDeck) {
  return Object.values(deck.items).filter((item) => !item.removed);
}

function newer<T extends { at: string }>(a: T, b: T) {
  if (a.at !== b.at) return a.at > b.at ? a : b;
  // Stable tie break keeps replicated state independent of which device sends first.
  const deleted = (item: T) => ("deleted" in item && item.deleted === true) || ("removed" in item && item.removed === true);
  if (deleted(a) !== deleted(b)) return deleted(a) ? a : b;
  return JSON.stringify(a) >= JSON.stringify(b) ? a : b;
}

function mergeRecords<T>(a: Record<string, T>, b: Record<string, T>, combine: (a: T, b: T) => T) {
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].sort().map((key) => [
    key,
    Object.hasOwn(a, key) && Object.hasOwn(b, key) ? combine(a[key], b[key]) : Object.hasOwn(a, key) ? a[key] : b[key],
  ]));
}

export function mergeSaved(a: SavedState, b: SavedState): SavedState {
  const decks = mergeRecords(a.decks, b.decks, (left, right) => {
    const { items: leftItems, ...leftMeta } = left;
    const { items: rightItems, ...rightMeta } = right;
    return { ...newer(leftMeta, rightMeta), items: mergeRecords(leftItems, rightItems, newer) };
  });
  decks[DEFAULT_DECK] = { ...(decks[DEFAULT_DECK] ?? defaultDeck), deleted: false };
  return { decks };
}

export function readSaved(raw: string | null | undefined): SavedState {
  try {
    const { decks } = JSON.parse(raw ?? "{}");
    if (!decks || typeof decks !== "object" || Array.isArray(decks)) return emptySaved;
    return mergeSaved(emptySaved, { decks: Object.fromEntries(Object.entries(decks).filter((entry): entry is [string, SavedDeck] => {
      const [id, value] = entry;
      const deck = value as SavedDeck | null;
      return !!deck && deck.id === id && typeof deck.name === "string" && typeof deck.at === "string"
        && deck.items && typeof deck.items === "object" && !Array.isArray(deck.items)
        && Object.values(deck.items).every((item) => item && typeof item.at === "string" && (item.removed === true || typeof item.card?.id === "string"));
    })) });
  } catch {
    return emptySaved;
  }
}
