import type { Metadata } from "next";
import { jsonLd, SITE_URL } from "@/lib/seo/site";
import { SiteIntro } from "@/components/today/site-intro";
import { TodayView } from "@/components/today/today-view";
import { getLearningCatalog } from "@/lib/account/catalog";
import { getPhrases } from "@/lib/phrases";

export const metadata: Metadata = {
  title: { absolute: "Vở tiếng Anh: học tiếng Anh miễn phí cho người Việt" },
  alternates: { canonical: "/" },
};

export default async function TodayPage() {
  const catalog = await getLearningCatalog();
  // Short, everyday phrases for "Câu của ngày" (the card picks one by date in the browser).
  const phrases = getPhrases()
    .filter((p) => (p.level === "A1" || p.level === "A2") && p.en.length <= 48)
    .filter((_, i) => i % 7 === 0)
    .map(({ id, vi, en }) => ({ id, vi, en }));
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={jsonLd({
          "@type": "WebSite",
          name: "Vở tiếng Anh",
          url: SITE_URL,
          inLanguage: "vi",
          description: "Học tiếng Anh miễn phí cho người Việt: ngữ pháp, từ vựng, luyện nói với AI.",
        })}
      />
      <TodayView catalog={catalog} phrases={phrases} />
      <SiteIntro />
    </>
  );
}
