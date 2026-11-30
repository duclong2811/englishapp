"use client";

import { createContext, useContext, type ReactNode } from "react";
import { KoSpeakButton } from "@/components/ko/ko-speak";
import { SpeakButton } from "@/components/speak-button";
import { closest, isRight } from "@/lib/grammar/check";
import { koClosest, koIsRight } from "@/lib/ko/check";

/** The language being studied on a screen. Shared lesson and practice components read it. */
export type StudyLang = "en" | "ko";

const Ctx = createContext<StudyLang>("en");

export function StudyLangProvider({ lang, children }: { lang: StudyLang; children: ReactNode }) {
  return <Ctx.Provider value={lang}>{children}</Ctx.Provider>;
}

function KoSpeak({ text, compact, label }: { text: string; compact?: boolean; label?: string }) {
  return <KoSpeakButton text={text} compact={compact} label={label} />;
}

const SETTINGS = {
  en: {
    lang: "en",
    /** Class for study text in the language's typeface. */
    cls: "en",
    Speak: SpeakButton,
    isRight,
    closest,
    /** Choice questions with a gap ask the learner to type the word. */
    typeGaps: true,
    /** Speech input for translation answers. */
    mic: true,
    /** Where lesson pages live, and whether lessons have flashcard decks. */
    lessonsPath: "/lessons",
    cards: true,
  },
  ko: {
    lang: "ko",
    cls: "ko",
    Speak: KoSpeak,
    isRight: koIsRight,
    closest: koClosest,
    // Beginners often have no Korean keyboard yet: gaps are answered by picking an option.
    typeGaps: false,
    mic: false,
    lessonsPath: "/ko/grammar",
    cards: false,
  },
} as const;

export function useStudyLang() {
  return SETTINGS[useContext(Ctx)];
}
