import data from "@/content/vocab/word-images.json";

/** Word id → picture file name in /public/word-images (Fluent Emoji Flat, MIT). */
const byId = new Map((data.images as { id: string; image: string }[]).map((e) => [e.id, e.image]));

export function wordImage(id: string): string | undefined {
  return byId.get(id);
}
