"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LANG_CODES, LANGS, langFromPath } from "@/lib/langs";

/** Picks the language to study. A disclosure, so it works before hydration and closes on navigation. */
export function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const pathname = usePathname();
  const current = langFromPath(pathname);
  return (
    <details key={pathname} className="group relative">
      <summary
        className={`flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg border border-line bg-sheet text-sm font-medium transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden ${
          compact ? "px-2 min-[360px]:px-3" : "w-full px-3"
        }`}
      >
        <span className="sr-only">Ngôn ngữ đang học: </span>
        {compact ? (
          <>
            <span className="hidden min-[360px]:inline">{LANGS[current].native}</span>
            <span className="min-[360px]:hidden" aria-label={LANGS[current].name}>{current.toUpperCase()}</span>
          </>
        ) : <span className="flex-1">{LANGS[current].name}</span>}
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180">
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <ul className={`absolute z-40 mt-2 flex w-max min-w-56 flex-col gap-1 rounded-xl border border-line bg-sheet p-1.5 shadow-lg ${compact ? "right-0" : "left-0"}`}>
        {LANG_CODES.map((code) => {
          const l = LANGS[code];
          const active = code === current;
          return (
            <li key={code}>
              <Link
                href={l.home}
                aria-current={active ? "true" : undefined}
                className={`flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-accent ${
                  active ? "bg-accent/10 font-semibold text-accent" : "hover:bg-line/50"
                }`}
              >
                <span className="whitespace-nowrap">
                  {l.name} <span lang={code} className="text-ink-soft">· {l.native}</span>
                </span>
                {l.status === "building" ? <span className="whitespace-nowrap rounded-full bg-highlight/50 px-2 py-0.5 text-xs text-ink">Đang làm</span> : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </details>
  );
}
