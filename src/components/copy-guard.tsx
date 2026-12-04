"use client";

import { useEffect, useState } from "react";

const EDITABLE = "input, textarea, select, [contenteditable=''], [contenteditable='true']";

function inEditable(target: EventTarget | null) {
  return target instanceof Element && target.closest(EDITABLE) !== null;
}

/**
 * The owner's choice: lesson content cannot be selected, copied or dragged out. Form fields stay
 * usable (learners type answers). This stops casual copying only: the text is still in the page
 * for search engines and screen readers, and nothing in a browser can stop screenshots.
 */
export function CopyGuard() {
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    let timer: number | undefined;
    const block = (e: Event) => {
      if (inEditable(e.target)) return;
      e.preventDefault();
      if (e.type === "copy" || e.type === "cut") {
        setNotice(true);
        window.clearTimeout(timer);
        timer = window.setTimeout(() => setNotice(false), 2500);
      }
    };
    const events = ["copy", "cut", "contextmenu", "dragstart"] as const;
    for (const type of events) document.addEventListener(type, block);
    return () => {
      for (const type of events) document.removeEventListener(type, block);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <p
      role="status"
      aria-live="polite"
      className={`pointer-events-none fixed inset-x-4 bottom-24 z-50 mx-auto max-w-sm rounded-xl bg-ink px-4 py-3 text-center text-sm text-paper shadow-lg transition-opacity lg:bottom-8 ${notice ? "opacity-100" : "opacity-0"}`}
    >
      {notice ? "Nội dung của Vở tiếng Anh không sao chép được. Bạn cứ học thoải mái nhé!" : ""}
    </p>
  );
}
