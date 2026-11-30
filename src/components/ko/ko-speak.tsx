"use client";

import { useSyncExternalStore } from "react";
import { hasKoreanVoice, speakKorean, subscribeKoreanVoice } from "@/lib/ko/speech";

/** Whether the device has a Korean voice (false on the server). */
export function useKoreanVoice() {
  return useSyncExternalStore(subscribeKoreanVoice, hasKoreanVoice, () => false);
}

/** Plays Korean text with the device voice. Hidden when the device has no Korean voice. */
export function KoSpeakButton({ text, label = "Nghe", compact = true }: { text: string; label?: string; compact?: boolean }) {
  const available = useKoreanVoice();
  if (!available) return null;
  return (
    <button
      type="button"
      onClick={() => speakKorean(text)}
      aria-label={`${label}: ${text}`}
      className={`inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-sheet font-medium text-ink transition-colors hover:border-accent hover:text-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        compact ? "min-w-11 px-0" : "px-4"
      }`}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M4 9v6h4l5 4V5L8 9z" />
        <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
      </svg>
      {compact ? null : label}
    </button>
  );
}

/** A note shown when the device cannot read Korean aloud. */
export function KoreanVoiceNote() {
  const available = useKoreanVoice();
  if (available) return null;
  return (
    <p className="rounded-xl border border-line bg-sheet px-4 py-3 text-sm text-ink-soft text-pretty">
      Máy bạn chưa có giọng đọc tiếng Hàn nên chưa nghe được. Trên iPhone: Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → thêm
      tiếng Hàn. Trên Windows: Cài đặt → Thời gian và ngôn ngữ → Giọng nói → thêm giọng tiếng Hàn.
    </p>
  );
}
