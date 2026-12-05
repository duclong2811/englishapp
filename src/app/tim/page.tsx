import type { Metadata } from "next";
import { SiteSearch } from "@/components/search/site-search";

export const metadata: Metadata = {
  title: "Tìm kiếm",
  description: "Tìm câu, từ vựng, bài ngữ pháp và bài cẩm nang trên Vở tiếng Anh.",
  alternates: { canonical: "/tim" },
  robots: { index: false, follow: true },
};

export default function SearchPage() {
  return <SiteSearch />;
}
