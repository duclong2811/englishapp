import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, LegalPage } from "@/components/legal-page";
import { SITE_HOST } from "@/lib/seo/site";

export const metadata: Metadata = { title: "Điều khoản sử dụng", alternates: { canonical: "/terms" } };

export default function TermsPage() {
  return (
    <LegalPage title="Điều khoản sử dụng">
      <p>Khi dùng Vở tiếng Anh ({SITE_HOST}), bạn đồng ý với các điều khoản dưới đây.</p>

      <h2>Dịch vụ</h2>
      <p>
        App cung cấp bài học, từ vựng, bài kiểm tra và luyện nói để tự học tiếng Anh và tiếng Hàn. Nội dung có thể thay đổi, thêm hoặc bớt
        mà không báo trước. Các tính năng AI có giới hạn lượt dùng mỗi ngày.
      </p>

      <h2>Tài khoản</h2>
      <ul>
        <li>Bạn chịu trách nhiệm giữ an toàn mật khẩu và mọi hoạt động trên tài khoản của mình.</li>
        <li>Mỗi người dùng một tài khoản; không chia sẻ tài khoản để vượt giới hạn sử dụng.</li>
        <li>App có thể khóa tài khoản lạm dụng, gian lận giới hạn hoặc gây hại cho hệ thống và người khác.</li>
      </ul>

      <h2>Sử dụng hợp lệ</h2>
      <p>
        Không dùng app (kể cả tính năng AI) để tạo nội dung trái pháp luật, quấy rối hay gây hại, không cố truy cập trái phép, dò quét
        hoặc làm quá tải hệ thống.
      </p>

      <h2>Bình luận và câu hỏi</h2>
      <p>
        Khi bình luận, hỏi hay góp câu ở Tra câu, bạn chịu trách nhiệm về nội dung mình viết. Không đăng quảng cáo, đường link, thông tin cá
        nhân của người khác, nội dung thô tục, xúc phạm hay trái pháp luật. Ban biên soạn có thể duyệt, ẩn hoặc xóa bất kỳ bình luận nào, và
        khóa tài khoản vi phạm. Bạn cho phép app hiển thị nội dung bạn gửi và dùng ý trong đó để biên soạn thêm câu mẫu.
      </p>

      <h2>Nội dung</h2>
      <p>
        Bài học và giải thích do app tự soạn. Danh sách từ tiếng Hàn dựa trên danh sách của Viện Quốc ngữ Hàn Quốc (giấy phép KOGL loại 1);
        hình minh họa dùng Fluent Emoji (giấy phép MIT). Bạn được dùng nội dung để học cá nhân, không sao chép hàng loạt để phát hành lại.
      </p>

      <h2>Giới hạn trách nhiệm</h2>
      <p>
        App được cung cấp “nguyên trạng” và miễn phí. Nhận xét, chấm điểm của AI chỉ mang tính tham khảo và có thể sai. App không bảo đảm kết
        quả thi cử và không chịu trách nhiệm cho thiệt hại phát sinh từ việc dùng app.
      </p>

      <h2>Quyền riêng tư và liên hệ</h2>
      <p>
        Cách app xử lý dữ liệu được nói rõ trong <Link href="/privacy">Chính sách quyền riêng tư</Link>. Mọi câu hỏi xin gửi tới{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </LegalPage>
  );
}
