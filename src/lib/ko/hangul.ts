// Hangul syllable blocks: compose from letters (jamo) and split back, with Unicode arithmetic.

export const INITIALS = ["ㄱ", "ㄲ", "ㄴ", "ㄷ", "ㄸ", "ㄹ", "ㅁ", "ㅂ", "ㅃ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅉ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"] as const;
export const MEDIALS = ["ㅏ", "ㅐ", "ㅑ", "ㅒ", "ㅓ", "ㅔ", "ㅕ", "ㅖ", "ㅗ", "ㅘ", "ㅙ", "ㅚ", "ㅛ", "ㅜ", "ㅝ", "ㅞ", "ㅟ", "ㅠ", "ㅡ", "ㅢ", "ㅣ"] as const;
export const FINALS = ["", "ㄱ", "ㄲ", "ㄳ", "ㄴ", "ㄵ", "ㄶ", "ㄷ", "ㄹ", "ㄺ", "ㄻ", "ㄼ", "ㄽ", "ㄾ", "ㄿ", "ㅀ", "ㅁ", "ㅂ", "ㅄ", "ㅅ", "ㅆ", "ㅇ", "ㅈ", "ㅊ", "ㅋ", "ㅌ", "ㅍ", "ㅎ"] as const;

const BASE = 0xac00;
const LAST = 0xd7a3;

/** ㄱ + ㅏ → 가, ㅎ + ㅏ + ㄴ → 한. Throws on letters that cannot take that place. */
export function compose(initial: string, medial: string, final = ""): string {
  const i = INITIALS.indexOf(initial as (typeof INITIALS)[number]);
  const m = MEDIALS.indexOf(medial as (typeof MEDIALS)[number]);
  const f = FINALS.indexOf(final as (typeof FINALS)[number]);
  if (i < 0 || m < 0 || f < 0) throw new Error(`Cannot compose ${initial}+${medial}+${final}`);
  return String.fromCharCode(BASE + (i * 21 + m) * 28 + f);
}

/** 한 → { initial: ㅎ, medial: ㅏ, final: ㄴ }; null for anything that is not a syllable block. */
export function decompose(syllable: string) {
  const code = syllable.charCodeAt(0);
  if (syllable.length !== 1 || code < BASE || code > LAST) return null;
  const n = code - BASE;
  return { initial: INITIALS[Math.floor(n / 588)], medial: MEDIALS[Math.floor((n % 588) / 28)], final: FINALS[n % 28] };
}

export const isSyllable = (s: string) => decompose(s) !== null;
