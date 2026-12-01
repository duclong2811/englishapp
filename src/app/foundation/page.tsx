import type { Metadata } from "next";
import { FoundationOverview } from "@/components/foundation/overview";
import { foundationDays, FOUNDATION_LENGTH } from "@/lib/foundation/days";

export const metadata: Metadata = { title: "Bắt đầu từ số 0" };

export default function FoundationPage() {
  return <FoundationOverview days={foundationDays.map(({ day, title }) => ({ day, title }))} total={FOUNDATION_LENGTH} />;
}
