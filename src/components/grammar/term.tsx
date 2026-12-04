"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

/** A grammar term with a tap-to-open explanation for complete beginners ({{key}} in content). */
export function Term({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const box = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <span ref={box} className="relative inline">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className="cursor-help underline decoration-accent decoration-dotted decoration-2 underline-offset-4 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {label}
      </button>
      <span
        id={id}
        role="note"
        hidden={!open}
        className="absolute left-0 top-full z-30 mt-1 w-[min(18rem,80vw)] rounded-xl border border-line bg-sheet p-3 text-left text-sm font-normal leading-relaxed text-ink shadow-lg"
      >
        <span className="block font-semibold">{title}</span>
        <span className="mt-1 block">{children}</span>
      </span>
    </span>
  );
}
