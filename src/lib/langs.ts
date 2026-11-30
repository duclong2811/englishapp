// The languages the app teaches. English is the default and keeps its URLs at the
// site root; every other language lives under /<code>/ and stores its progress
// under keys prefixed with "<code>:". See docs/multilingual.md.

export type LangStatus = "ready" | "building";

export type LangInfo = {
  code: string;
  /** Vietnamese name, used in the UI ("Tiếng Anh"). */
  name: string;
  /** The language's own name ("English", "한국어"). */
  native: string;
  /** Path of the language's home page. */
  home: string;
  /** Level scale shown to learners. */
  levelSystem: "CEFR" | "TOPIK";
  levels: readonly string[];
  /** How pronunciation is written: IPA for English, the spoken form in Hangul for Korean. */
  pronunciation: "ipa" | "hangul";
  /** BCP 47 tag for speech synthesis and recognition. */
  speech: string;
  status: LangStatus;
};

export const LANGS = {
  en: {
    code: "en",
    name: "Tiếng Anh",
    native: "English",
    home: "/",
    levelSystem: "CEFR",
    levels: ["A1", "A2", "B1", "B2", "C1", "C2"],
    pronunciation: "ipa",
    speech: "en-US",
    status: "ready",
  },
  ko: {
    code: "ko",
    name: "Tiếng Hàn",
    native: "한국어",
    home: "/ko",
    levelSystem: "TOPIK",
    levels: ["1", "2", "3", "4", "5", "6"],
    pronunciation: "hangul",
    speech: "ko-KR",
    status: "building",
  },
} as const satisfies Record<string, LangInfo>;

export type LangCode = keyof typeof LANGS;
export const DEFAULT_LANG: LangCode = "en";
export const LANG_CODES = Object.keys(LANGS) as LangCode[];

/** The language a page belongs to, from its path ("/ko/hangul" → "ko", "/vocabulary" → "en"). */
export function langFromPath(pathname: string): LangCode {
  const first = pathname.split("/")[1] ?? "";
  return (LANG_CODES as string[]).includes(first) && first !== DEFAULT_LANG ? (first as LangCode) : DEFAULT_LANG;
}

/** localStorage / sync key of a learning store for a language. English keeps its original keys. */
export function storageKey(lang: LangCode, base: string): string {
  return lang === DEFAULT_LANG ? base : `${lang}:${base}`;
}

/** App name shown for a language: "Vở tiếng Anh", "Vở tiếng Hàn". Change the brand here. */
export function appName(lang: LangCode): string {
  const name = LANGS[lang].name;
  return `Vở ${name[0].toLowerCase()}${name.slice(1)}`;
}
