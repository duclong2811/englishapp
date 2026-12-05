import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro, Literata } from "next/font/google";
import { Suspense } from "react";
import { SyncProvider } from "@/components/account/sync-provider";
import { CopyGuard } from "@/components/copy-guard";
import { AppNav, AppTopBar } from "@/components/app-nav";
import { HabitCelebration } from "@/components/habit/habit-panel";
import { PushQueue } from "@/components/account/push-queue";
import { SITE_URL } from "@/lib/seo/site";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

const literata = Literata({
  variable: "--font-literata",
  subsets: ["latin", "vietnamese"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "Vở tiếng Anh", template: "%s · Vở tiếng Anh" },
  description:
    "Học tiếng Anh miễn phí cho người Việt: ngữ pháp từ A1 đến C2, hơn 8.000 từ vựng có phát âm và ví dụ, luyện nói với AI và lộ trình cho người mất gốc.",
  applicationName: "Vở tiếng Anh",
  appleWebApp: { capable: true, title: "Vở tiếng Anh", statusBarStyle: "default" },
  // Pages set their own title and description; og:title and og:description fall back to them.
  openGraph: {
    type: "website",
    siteName: "Vở tiếng Anh",
    locale: "vi_VN",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Vở tiếng Anh: học tiếng Anh mỗi ngày" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f6fa" },
    { media: "(prefers-color-scheme: dark)", color: "#0f1324" },
  ],
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${literata.variable} h-full antialiased`}
    >
      <body className="min-h-full font-sans">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-sheet focus:px-4 focus:py-2 focus:outline-2 focus:outline-accent"
        >
          Bỏ qua đến nội dung chính
        </a>
        <div className="lg:grid lg:min-h-dvh lg:grid-cols-[240px_1fr]">
          {/* Holds the sidebar column while the nav loads, so the page does not jump. */}
          <Suspense fallback={<div aria-hidden="true" className="hidden border-r border-line bg-sheet lg:block" />}>
            <AppNav />
          </Suspense>
          <SyncProvider />
          <CopyGuard />
          <HabitCelebration />
          <PushQueue />
          <div className="min-w-0">
            <Suspense fallback={null}>
              <AppTopBar />
            </Suspense>
            <main
              id="main"
              className="pb-safe-tabbar mx-auto w-full max-w-6xl px-4 pt-6 max-lg:has-[[data-swipe]]:pb-[max(1rem,env(safe-area-inset-bottom))] max-lg:has-[[data-swipe]]:pt-[max(1rem,env(safe-area-inset-top))] sm:px-6 lg:px-10 lg:pb-12 lg:pt-8"
            >
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
