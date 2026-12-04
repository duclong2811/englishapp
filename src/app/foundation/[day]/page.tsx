import type { Metadata } from "next";
import { clip, NOINDEX } from "@/lib/seo/site";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DayText } from "@/components/foundation/day-text";
import { FoundationDayView } from "@/components/foundation/day-view";
import { foundationDays, FOUNDATION_LENGTH } from "@/lib/foundation/days";
import { getVocabData, POS_VI, toPracticeWord } from "@/lib/vocab/data";

export function generateStaticParams() {
  return Array.from({ length: FOUNDATION_LENGTH }, (_, i) => ({ day: String(i + 1) }));
}

export async function generateMetadata({ params }: PageProps<"/foundation/[day]">): Promise<Metadata> {
  const { day } = await params;
  const content = foundationDays.find((item) => String(item.day) === day);
  if (!content) return { title: "Bắt đầu từ số 0", robots: NOINDEX };
  return {
    title: `${content.title}: học tiếng Anh cho người mất gốc, ngày ${day}`,
    description: clip(`${content.goal} Lộ trình 30 ngày cho người mất gốc, mỗi ngày 10–15 phút, giải thích bằng tiếng Việt.`),
    alternates: { canonical: `/foundation/${day}` },
  };
}

export default async function DayPage({ params }: PageProps<"/foundation/[day]">) {
  const { day } = await params;
  const n = Number(day);
  if (String(n) !== day || !Number.isInteger(n) || n < 1 || n > FOUNDATION_LENGTH) notFound();

  const content = foundationDays.find((item) => item.day === n);
  if (!content) {
    return (
      <section className="mx-auto max-w-[42rem] space-y-5">
        <h1 className="text-3xl font-semibold">Ngày {n} sắp có</h1>
        <p className="text-ink-soft">Bạn có thể học hoặc ôn các ngày đã mở trong lộ trình.</p>
        <Link href="/foundation" className="back-link">← Về lộ trình</Link>
      </section>
    );
  }

  const { getStudyWord } = await getVocabData();
  const ids = content.steps.find((step) => step.type === "words")!.ids;
  const words = ids.map((id) => {
    const word = getStudyWord(id)!;
    return {
      ...toPracticeWord(word),
      meanings: word.meanings.map(({ pos, vi }) => ({ pos: POS_VI[pos] ?? pos, vi })),
      note: word.note,
    };
  });

  return (
    <>
      <FoundationDayView key={day} day={content} words={words} last={n === FOUNDATION_LENGTH} />
      <DayText day={content} />
    </>
  );
}
