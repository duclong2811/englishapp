import Link from "next/link";
import type { Phrase } from "@/lib/phrases/schema";

/** Phrases as links: Vietnamese on top, the English answer under it. */
export function PhraseList({ phrases, columns = true }: { phrases: Pick<Phrase, "id" | "vi" | "en">[]; columns?: boolean }) {
  return (
    <ul className={`grid gap-2 ${columns ? "md:grid-cols-2 xl:grid-cols-3" : ""}`}>
      {phrases.map((p) => (
        <li key={p.id}>
          <Link
            href={`/cau/${p.id}`}
            className="flex h-full min-h-14 flex-col justify-center rounded-xl border border-line bg-sheet px-4 py-2 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="font-medium text-pretty">{p.vi}</span>
            <span className="en text-lg text-pretty" lang="en">
              {p.en}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
