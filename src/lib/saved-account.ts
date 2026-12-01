import { LANG_CODES, storageKey } from "@/lib/langs";
import { mergeSaved, readSaved, SAVED_KEY } from "./saved-decks";

const ownerKey = "saved:owner:v1";

export function isSavedOwner(userId: number) {
  try { return localStorage.getItem(ownerKey) === String(userId); } catch { return false; }
}

/** Keep the active keys compatible with progress sync while separating users on a shared browser. */
export function setSavedOwner(userId: number | null) {
  try {
    const owner = localStorage.getItem(ownerKey);
    const next = userId === null ? null : String(userId);
    if (owner === next) return;
    for (const lang of LANG_CODES) {
      const key = storageKey(lang, SAVED_KEY);
      const current = localStorage.getItem(key);
      if (owner !== null && current !== null) localStorage.setItem(`${key}:account:${owner}`, current);
      const previous = next === null ? null : localStorage.getItem(`${key}:account:${next}`);
      const value = owner === null && current !== null
        ? JSON.stringify(mergeSaved(readSaved(previous), readSaved(current)))
        : previous;
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
      window.dispatchEvent(new StorageEvent("storage", { key, newValue: value }));
    }
    if (next === null) localStorage.removeItem(ownerKey);
    else localStorage.setItem(ownerKey, next);
  } catch {
    // Storage blocked; the store reports write failures when the learner edits.
  }
}
