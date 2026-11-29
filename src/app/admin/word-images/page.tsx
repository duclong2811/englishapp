import type { Metadata } from "next";
import Link from "next/link";
import { WordImageReview } from "@/components/account/word-image-review";
import data from "@/content/vocab/word-images.json";
import { getVocabData } from "@/lib/vocab/data";

export const metadata: Metadata = { title: "Duyệt hình từ vựng", robots: { index: false } };

export default async function WordImagesPage() {
  const vocab = await getVocabData();
  const topicOf = new Map(vocab.getTopics().flatMap((t) => t.words.map((id) => [id, t] as const)));
  const rows = (data.images as { id: string; image: string }[]).map((e) => {
    const w = vocab.getStudyWord(e.id);
    const t = topicOf.get(e.id);
    return {
      id: e.id,
      image: e.image,
      headword: w?.headword ?? e.id,
      level: w?.level ?? "",
      meanings: w?.meanings.map((m) => `${m.pos}: ${m.vi}`) ?? [],
      topic: t ? `${t.level} · ${t.title}` : "",
    };
  });
  const skipped = (data.skipped as { id: string; reason: string }[]).map((s) => ({ ...s, headword: vocab.getStudyWord(s.id)?.headword ?? s.id }));
  return (
    <>
      <Link href="/admin" className="back-link">
        Quản trị
      </Link>
      <h1 className="mb-6 mt-3 text-3xl font-semibold tracking-tight">Duyệt hình từ vựng</h1>
      <WordImageReview rows={rows} skipped={skipped} />
    </>
  );
}
