export type PushWord = { id: string; word: string; pronunciation?: string | null; meaning: string; example?: { text: string } | null };
export type PushMessage =
  | { kind: "reminder"; title: string; body: string; href: "/" | "/vocabulary/review" }
  | { kind: "words"; userId: number; words: PushWord[] };

export const DEFAULT_WORD_SETTINGS = { enabled: false, hours: 2, start: "08:00", end: "21:00" };
