"use client";

// Korean audio uses the device's own Korean voice for now (iPhone, Android, Windows and
// macOS ship one). See docs/multilingual.md for the plan for an AI voice.

let cached: SpeechSynthesisVoice | null | undefined;

function findVoice(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices().filter((v) => v.lang.replace("_", "-").toLowerCase().startsWith("ko"));
  return voices.find((v) => v.localService) ?? voices[0] ?? null;
}

/** Subscribes to the voice list, which browsers fill in asynchronously. */
export function subscribeKoreanVoice(onChange: () => void) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return () => {};
  const handler = () => {
    cached = undefined;
    onChange();
  };
  window.speechSynthesis.addEventListener("voiceschanged", handler);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", handler);
}

/** True when this device can read Korean aloud. */
export function hasKoreanVoice(): boolean {
  if (cached === undefined) cached = findVoice();
  return cached !== null;
}

export function speakKorean(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const voice = cached ?? findVoice();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "ko-KR";
  if (voice) u.voice = voice;
  u.rate = 0.85;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}
