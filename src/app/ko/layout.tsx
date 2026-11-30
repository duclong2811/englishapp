import type { Metadata } from "next";
import { Noto_Sans_KR } from "next/font/google";
import { appName } from "@/lib/langs";

// Hangul glyphs load in unicode-range slices, only on Korean pages.
const notoKr = Noto_Sans_KR({
  variable: "--font-noto-kr",
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  preload: false,
});

export const metadata: Metadata = {
  title: { default: appName("ko"), template: `%s · ${appName("ko")}` },
  description: "Học tiếng Hàn cho người Việt: bảng chữ Hangul, từ vựng và ngữ pháp TOPIK.",
};

export default function KoreanLayout({ children }: LayoutProps<"/ko">) {
  return <div className={`${notoKr.variable} ko-page`}>{children}</div>;
}
