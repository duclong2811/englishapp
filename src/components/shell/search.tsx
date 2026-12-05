"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const glass = (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true" className="shrink-0">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M20 20l-4.2-4.2" />
  </svg>
);

/** Site-wide search (/tim). A plain form, so it works before hydration. */
export function SearchForm({ id }: { id: string }) {
  return (
    <form action="/tim" role="search" className="flex min-h-11 w-full items-center gap-2 rounded-xl border border-line bg-sheet px-3 text-ink-soft transition-colors focus-within:border-accent">
      {glass}
      <label htmlFor={id} className="sr-only">
        Tìm câu, từ, bài học
      </label>
      <input
        id={id}
        name="q"
        type="search"
        autoComplete="off"
        enterKeyHint="search"
        placeholder="Tìm câu, từ, bài học…"
        className="min-w-0 flex-1 bg-transparent py-2 text-base text-ink outline-none placeholder:text-ink-soft"
      />
    </form>
  );
}

/** Phone top bar: one button that opens search and the reference pages (Tra câu, Cẩm nang). */
export function LookupMenu() {
  const pathname = usePathname();
  const active = pathname.startsWith("/cau") || pathname.startsWith("/guides") || pathname.startsWith("/tim");
  return (
    <details
      key={pathname}
      className="group"
      onToggle={(e) => {
        if (e.currentTarget.open) e.currentTarget.querySelector("input")?.focus();
      }}
    >
      <summary
        aria-label="Tra cứu"
        className={`inline-flex size-11 cursor-pointer list-none items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-accent [&::-webkit-details-marker]:hidden ${
          active ? "bg-accent/10 text-accent" : "text-ink-soft hover:text-ink"
        }`}
      >
        {glass}
      </summary>
      <div className="absolute inset-x-0 top-full z-40 border-b border-line bg-sheet px-4 pb-4 pt-3 shadow-lg">
        <SearchForm id="search-phone" />
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Link href="/cau" className="flex min-h-12 flex-col justify-center rounded-xl border border-line px-3 focus-visible:outline-2 focus-visible:outline-accent">
            <span className="font-semibold">Tra câu</span>
            <span className="text-xs text-ink-soft">Câu Việt → cách nói tiếng Anh</span>
          </Link>
          <Link href="/guides" className="flex min-h-12 flex-col justify-center rounded-xl border border-line px-3 focus-visible:outline-2 focus-visible:outline-accent">
            <span className="font-semibold">Cẩm nang</span>
            <span className="text-xs text-ink-soft">Mẹo, từ dễ nhầm, IELTS</span>
          </Link>
        </div>
      </div>
    </details>
  );
}
