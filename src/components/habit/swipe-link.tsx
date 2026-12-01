import Link from "next/link";
import type { LangCode } from "@/lib/langs";

export function SwipeLink({ lang = "en" }: { lang?: LangCode }) {
  return (
    <Link href={lang === "ko" ? "/ko/swipe" : "/swipe"}
      className="mb-4 inline-flex min-h-11 items-center justify-center rounded-full border border-accent bg-sheet px-5 font-semibold text-accent hover:bg-accent/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent">
      Lướt từ
    </Link>
  );
}
