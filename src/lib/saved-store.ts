"use client";

import { useSyncExternalStore } from "react";
import { storageKey, type LangCode } from "@/lib/langs";
import { activeDecks, activeItems, cardKey, DEFAULT_DECK, emptySaved, readSaved, SAVED_KEY, SAVED_LIMIT, type SavedCard, type SavedDeck, type SavedState } from "./saved-decks";

export function createSavedStore(key: string) {
  const listeners = new Set<() => void>();
  let snapshot = emptySaved;
  let lastRaw: string | null = null;
  let lastTime = 0;
  let recent = DEFAULT_DECK;
  const notify = () => listeners.forEach((listener) => listener());

  function getSnapshot() {
    try {
      const raw = localStorage.getItem(key);
      if (raw !== lastRaw) {
        lastRaw = raw;
        snapshot = readSaved(raw);
      }
    } catch {
      // Fall back to the last readable state.
    }
    return snapshot;
  }

  function onStorage(event: StorageEvent) {
    if (event.key === key || event.key === null) notify();
  }

  function subscribe(listener: () => void) {
    if (!listeners.size) window.addEventListener("storage", onStorage);
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (!listeners.size) window.removeEventListener("storage", onStorage);
    };
  }

  function save(next: SavedState, reducing = false) {
    const raw = JSON.stringify(next);
    if (!reducing && new TextEncoder().encode(raw).byteLength > SAVED_LIMIT) {
      return "Bộ thẻ đã đầy dung lượng. Hãy bỏ bớt thẻ rồi thử lại.";
    }
    try {
      localStorage.setItem(key, raw);
    } catch {
      return "Không lưu được trên thiết bị này. Hãy kiểm tra dung lượng trình duyệt.";
    }
    lastRaw = raw;
    snapshot = next;
    notify();
    window.dispatchEvent(new Event("saved-decks-change"));
    return null;
  }

  function timestamp(after = "") {
    lastTime = Math.max(Date.now(), lastTime + 1, (Date.parse(after) || 0) + 1);
    return new Date(lastTime).toISOString();
  }

  function update(state: SavedState, deck: SavedDeck, reducing = false) {
    return save({ decks: { ...state.decks, [deck.id]: deck } }, reducing);
  }

  function createDeck(name: string, card?: SavedCard) {
    const state = getSnapshot();
    name = name.trim();
    if (!name || name.length > 40) return { error: "Nhập tên bộ từ 1 đến 40 ký tự." };
    if (activeDecks(state).length >= 30) return { error: "Bạn có thể tạo tối đa 30 bộ thẻ." };
    const id = crypto.randomUUID();
    const at = timestamp();
    const error = update(state, { id, name, at, items: card ? { [cardKey(card)]: { at, card } } : {} });
    return error ? { error } : { id };
  }

  function renameDeck(id: string, name: string) {
    const state = getSnapshot();
    const deck = state.decks[id];
    name = name.trim();
    if (!deck || deck.deleted) return "Bộ thẻ này không còn.";
    if (!name || name.length > 40) return "Nhập tên bộ từ 1 đến 40 ký tự.";
    return update(state, { ...deck, name, at: timestamp(deck.at) });
  }

  function deleteDeck(id: string) {
    const state = getSnapshot();
    const deck = state.decks[id];
    if (!deck || deck.deleted || id === DEFAULT_DECK) return "Không thể xóa bộ thẻ này.";
    const at = timestamp(deck.at);
    const items = Object.fromEntries(Object.entries(deck.items).map(([key, item]) => [
      key, { at: timestamp(item.at), removed: true as const },
    ]));
    return update(state, { ...deck, at, items, deleted: true }, true);
  }

  function toggleItem(id: string, key: string, card: SavedCard) {
    const state = getSnapshot();
    const deck = state.decks[id];
    if (!deck || deck.deleted) return "Bộ thẻ này không còn.";
    const current = Object.hasOwn(deck.items, key) ? deck.items[key] : undefined;
    const removing = !!current && !current.removed;
    if (!removing && activeItems(deck).length >= 500) return "Bộ này đã có 500 thẻ. Hãy chọn bộ khác.";
    const at = timestamp(current?.at);
    return update(state, { ...deck, items: { ...deck.items, [key]: removing ? { at, removed: true } : { at, card } } }, removing);
  }

  function removeEverywhere(key: string) {
    const state = getSnapshot();
    const decks = { ...state.decks };
    for (const deck of activeDecks(state)) {
      const item = deck.items[key];
      if (item && !item.removed) decks[deck.id] = {
        ...deck, items: { ...deck.items, [key]: { at: timestamp(item.at), removed: true } },
      };
    }
    return save({ decks }, true);
  }

  function isSaved(key: string) {
    return activeDecks(getSnapshot()).some((deck) => deck.items[key] && !deck.items[key].removed);
  }

  return { subscribe, getSnapshot, getServerSnapshot: () => emptySaved, createDeck, renameDeck, deleteDeck, toggleItem, removeEverywhere, isSaved, recentDeck: (id?: string) => { if (id !== undefined) recent = id; return recent; } };
}

const stores = { en: createSavedStore(SAVED_KEY), ko: createSavedStore(storageKey("ko", SAVED_KEY)) };
export const savedStore = (lang: LangCode) => stores[lang];

export function useSaved(lang: LangCode) {
  const store = savedStore(lang);
  return useSyncExternalStore(store.subscribe, store.getSnapshot, store.getServerSnapshot);
}
