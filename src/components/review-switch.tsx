import Link from "next/link";

/** Switch between the two halves of "Ôn tập": flashcards and tests. */
export function ReviewSwitch({ current }: { current: "flashcards" | "tests" }) {
  const items = [
    { key: "flashcards", href: "/flashcards", label: "Thẻ ghi nhớ" },
    { key: "tests", href: "/tests", label: "Kiểm tra" },
  ] as const;
  return (
    <nav aria-label="Ôn tập" className="mb-6 flex gap-6 border-b border-line">
      {items.map((it) => (
        <Link
          key={it.key}
          href={it.href}
          aria-current={current === it.key ? "page" : undefined}
          className={`-mb-px inline-flex min-h-11 items-center border-b-2 font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
            current === it.key ? "border-accent text-accent" : "border-transparent text-ink-soft hover:text-ink"
          }`}
        >
          {it.label}
        </Link>
      ))}
    </nav>
  );
}
