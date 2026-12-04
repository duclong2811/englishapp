import type { Metadata } from "next";
import { FoundationOverview } from "@/components/foundation/overview";
import { foundationDays, FOUNDATION_LENGTH } from "@/lib/foundation/days";

export const metadata: Metadata = {
  title: "Học tiếng Anh cho người mất gốc trong 30 ngày",
  description: "Lộ trình 30 ngày cho người mất gốc: phát âm, phiên âm IPA, câu đầu tiên và ngữ pháp nền, mỗi ngày 10–15 phút, giải thích bằng tiếng Việt.",
  alternates: { canonical: "/foundation" },
};

export default function FoundationPage() {
  return <FoundationOverview days={foundationDays.map(({ day, title }) => ({ day, title }))} total={FOUNDATION_LENGTH} />;
}
