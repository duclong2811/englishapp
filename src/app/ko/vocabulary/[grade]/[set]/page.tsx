import type { Metadata } from "next";
import { NOINDEX } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KoreanVoiceNote } from "@/components/ko/ko-speak";
import { KoLearnSet } from "@/components/ko/ko-learn-set";
import { koSets, koWords, toKoCard } from "@/lib/ko/vocab";
import { KO_GRADES, type KoGrade } from "@/lib/ko/vocab-schema";

const GRADES = ["a", "b", "c"] as const;

export function generateStaticParams() {
  return GRADES.flatMap((grade) => koSets(grade.toUpperCase() as KoGrade).map((_, i) => ({ grade, set: String(i + 1) })));
}

export async function generateMetadata({ params }: PageProps<"/ko/vocabulary/[grade]/[set]">): Promise<Metadata> {
  const { grade, set } = await params;
  return { robots: NOINDEX, title: `Bộ ${set} · Từ vựng ${KO_GRADES[grade.toUpperCase() as KoGrade]?.toLowerCase() ?? ""}` };
}

export default async function KoSetPage({ params }: PageProps<"/ko/vocabulary/[grade]/[set]">) {
  const { grade: slug, set } = await params;
  if (!(GRADES as readonly string[]).includes(slug)) notFound();
  const grade = slug.toUpperCase() as KoGrade;
  const sets = koSets(grade);
  const n = Number(set);
  const words = sets[n - 1];
  if (!words) notFound();
  const pool = koWords(grade).map((w) => ({ id: w.id, word: w.word, meaning: w.meanings[0].vi }));
  const next = sets[n] ? { href: `/ko/vocabulary/${slug}/${n + 1}`, title: `Bộ ${n + 1}` } : null;

  return (
    <div className="mx-auto max-w-[42rem]">
      <Link href={`/ko/vocabulary/${slug}`} className="back-link">
        Từ vựng {KO_GRADES[grade].toLowerCase()}
      </Link>
      <h1 className="mt-3 text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
        Bộ {n}/{sets.length}
      </h1>
      <p className="mt-2 text-ink-soft">Xem từng từ, nghe cách đọc, rồi làm bài kiểm tra nhanh. Kết quả được đưa vào lịch ôn tập.</p>
      <div className="mt-4">
        <KoreanVoiceNote />
      </div>
      <KoLearnSet cards={words.map(toKoCard)} pool={pool} next={next} />
    </div>
  );
}
