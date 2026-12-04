import Link from "next/link";

const SECTIONS = [
  { href: "/foundation", title: "Bắt đầu từ số 0", text: "Lộ trình 30 ngày cho người mất gốc: phát âm, phiên âm IPA và những câu đầu tiên." },
  { href: "/lessons", title: "Ngữ pháp A1–C2", text: "Hơn 130 bài ngữ pháp giải thích bằng tiếng Việt, có hội thoại mẫu và bài tập chấm điểm." },
  { href: "/vocabulary", title: "Từ vựng theo chủ đề", text: "Hơn 8.000 từ có phiên âm, nghĩa tiếng Việt, câu ví dụ và lịch ôn tập ngắt quãng." },
  { href: "/speaking", title: "Luyện nói với AI", text: "Đóng vai hội thoại theo chủ đề, nhận dạng giọng nói và nhận xét bằng tiếng Việt." },
  { href: "/guides", title: "Cẩm nang và IELTS", text: "Mẹo học, các cặp từ dễ nhầm và hướng dẫn từng kỹ năng IELTS cho người Việt." },
  { href: "/ko", title: "Học tiếng Hàn", text: "Bảng chữ Hangul, từ vựng sơ cấp có âm Hán Việt và ngữ pháp TOPIK 1–2." },
];

/** What the site offers, rendered on the server: a map for new visitors and links search engines can follow. */
export function SiteIntro() {
  return (
    <section aria-labelledby="site-intro" className="mt-12 border-t border-line pt-8">
      <h2 id="site-intro" className="text-lg font-semibold">
        Vở tiếng Anh có gì?
      </h2>
      <p className="mt-2 max-w-3xl text-ink-soft text-pretty">
        Trang học tiếng Anh miễn phí viết cho người Việt: mỗi ngày học một chút, giải thích bằng tiếng Việt, ví dụ có giọng đọc và bài tập
        chấm điểm ngay. Không cần tài khoản để bắt đầu.
      </p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {SECTIONS.map((s) => (
          <li key={s.href}>
            <Link
              href={s.href}
              className="flex h-full flex-col gap-1 rounded-xl border border-line bg-sheet p-4 transition-colors hover:border-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="font-semibold">{s.title}</span>
              <span className="text-sm text-ink-soft text-pretty">{s.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
