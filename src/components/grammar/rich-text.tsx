import type { ReactNode } from "react";
import glossary from "@/content/glossary.json";
import { Term } from "./term";

const TERMS: Record<string, { term: string; short: string }> = glossary.terms;

/** Removes the [[…]] focus marks, for audio and plain display. */
export function plain(text: string) {
  return text.replace(/\[\[|\]\]/g, "");
}

/** English sentence with the grammar point ([[…]]) highlighted. */
export function Marked({ text }: { text: string }) {
  const parts = text.split(/(\[\[.*?\]\])/g).filter(Boolean);
  return (
    <>
      {parts.map((p, i) =>
        p.startsWith("[[") ? (
          <mark key={i} className="word">
            {p.slice(2, -2)}
          </mark>
        ) : (
          p
        ),
      )}
    </>
  );
}

/**
 * Vietnamese explanation: *English example* in the English face, **emphasis** in bold, `/ipa/` as a
 * transcription, and {{key}} or {{key|text}} as a grammar term from src/content/glossary.json that
 * opens a beginner-friendly explanation.
 */
export function Explain({ text }: { text: string }) {
  const parts = text.split(/(\{\{[^}]+\}\}|`[^`]+`|\*\*.*?\*\*|\*.*?\*)/g).filter(Boolean);
  const out: ReactNode[] = parts.map((p, i) => {
    if (p.startsWith("{{")) {
      const [key, label] = p.slice(2, -2).split("|");
      const entry = TERMS[key.trim()];
      if (!entry) return label ?? key;
      return (
        <Term key={i} label={(label ?? entry.term).trim()} title={entry.term}>
          <Explain text={entry.short} />
        </Term>
      );
    }
    if (p.startsWith("`"))
      return (
        <span key={i} className="whitespace-nowrap rounded bg-line/50 px-1 font-mono text-[0.92em]" translate="no">
          {p.slice(1, -1)}
        </span>
      );
    if (p.startsWith("**")) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith("*"))
      return (
        <span key={i} className="en text-[1.06em]" lang="en">
          {p.slice(1, -1)}
        </span>
      );
    return p;
  });
  return <>{out}</>;
}
