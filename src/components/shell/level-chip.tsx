"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import { useLevel, setLevel } from "@/lib/level-store";
import { LANG_CODES, LANGS, langFromPath } from "@/lib/langs";
import { LEVEL_LABELS, LEVELS } from "@/lib/levels";

const chevron = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 text-ink-soft transition-transform group-open:rotate-180">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

/**
 * Language and level in one chip ("Tiếng Anh · A2"). The level is shared by every page.
 * A disclosure, so it works before hydration and closes on navigation.
 */
export function LevelChip({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const lang = langFromPath(pathname);
  const level = useLevel();
  const ref = useRef<HTMLDetailsElement>(null);
  const showLevel = lang === "en";

  return (
    <details ref={ref} key={pathname} className="group relative">
      <summary
        className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 rounded-full border border-line bg-sheet px-3 text-sm font-semibold transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden"
      >
        <span className="sr-only">Ngôn ngữ và trình độ: </span>
        {compact ? (
          <span translate="no">{showLevel ? (level ?? "Cấp độ") : LANGS[lang].native}</span>
        ) : (
          <span className="whitespace-nowrap">
            {LANGS[lang].name}
            {showLevel && level ? <span translate="no"> · {level}</span> : null}
          </span>
        )}
        {chevron}
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-72 rounded-2xl border border-line bg-sheet p-2 shadow-lg">
        {showLevel ? (
          <>
            <p className="px-2 pb-1 pt-1 text-sm font-semibold">Trình độ</p>
            <div role="group" aria-label="Trình độ" className="grid grid-cols-3 gap-1">
              {LEVELS.map((l) => (
                <button
                  key={l}
                  type="button"
                  aria-pressed={l === level}
                  onClick={() => {
                    setLevel(l);
                    if (ref.current) ref.current.open = false;
                  }}
                  className={`flex min-h-12 flex-col items-center justify-center rounded-xl text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent ${
                    l === level ? "bg-accent text-accent-ink" : "hover:bg-accent/10"
                  }`}
                >
                  <span translate="no">{l}</span>
                  <span className={`text-[11px] font-normal ${l === level ? "" : "text-ink-soft"}`}>{LEVEL_LABELS[l]}</span>
                </button>
              ))}
            </div>
            <Link href="/foundation" className="mt-1 flex min-h-11 items-center rounded-xl px-2 text-sm text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-accent">
              Mất gốc? Bắt đầu từ số 0
            </Link>
            <hr className="my-1.5 border-line" />
          </>
        ) : null}
        <p className="px-2 pb-1 pt-1 text-sm font-semibold">Ngôn ngữ</p>
        <ul className="flex flex-col gap-0.5">
          {LANG_CODES.map((code) => {
            const l = LANGS[code];
            const active = code === lang;
            return (
              <li key={code}>
                <Link
                  href={l.home}
                  aria-current={active ? "true" : undefined}
                  className={`flex min-h-11 items-center justify-between gap-3 rounded-xl px-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                    active ? "font-semibold text-accent" : "hover:bg-accent/10"
                  }`}
                >
                  <span className="whitespace-nowrap">
                    {l.name} <span lang={code} className="font-normal text-ink-soft">· {l.native}</span>
                  </span>
                  {l.status === "building" ? <span className="whitespace-nowrap rounded-full bg-highlight/60 px-2 py-0.5 text-xs text-ink">Đang làm</span> : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </details>
  );
}
