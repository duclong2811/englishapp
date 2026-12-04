import type { Metadata } from "next";
import { jsonLd, SITE_URL } from "@/lib/seo/site";
import { SiteIntro } from "@/components/today/site-intro";
import { TodayView } from "@/components/today/today-view";
import { getLearningCatalog } from "@/lib/account/catalog";

export const metadata: Metadata = {
  title: { absolute: "Vở tiếng Anh: học tiếng Anh miễn phí cho người Việt" },
  alternates: { canonical: "/" },
};

export default async function TodayPage() {
  const catalog = await getLearningCatalog();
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
      <TodayView catalog={catalog} />
      <SiteIntro />
    </>
  );
}
