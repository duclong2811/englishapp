import { wordImage } from "@/lib/vocab/word-images";

/** The picture of a concrete word, if it has one. Decorative: the word itself is always shown too. */
export function WordImage({ id, size = 96, className = "" }: { id: string; size?: number; className?: string }) {
  const name = wordImage(id);
  if (!name) return null;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- Static SVG, no image optimizer needed.
    <img src={`/word-images/${name}.svg`} alt="" width={size} height={size} loading="lazy" decoding="async" className={`shrink-0 ${className}`} />
  );
}
