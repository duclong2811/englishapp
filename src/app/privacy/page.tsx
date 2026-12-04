import type { Metadata } from "next";
import Link from "next/link";
import { CONTACT_EMAIL, LegalPage } from "@/components/legal-page";
import { SITE_HOST } from "@/lib/seo/site";

export const metadata: Metadata = { title: "Chính sách quyền riêng tư", alternates: { canonical: "/privacy" } };

export default function PrivacyPage() {
  return (
    <LegalPage title="Chính sách quyền riêng tư">
      <p>
        Vở tiếng Anh ({SITE_HOST}) là trang web học tiếng Anh và tiếng Hàn. Trang này nói rõ app lưu dữ liệu gì, dùng để làm gì
        và bạn kiểm soát dữ liệu của mình thế nào.
      </p>

      <h2>Không cần tài khoản</h2>
      <p>
        Bạn có thể học mà không đăng nhập. Khi đó tiến độ học (từ đã học, điểm bài học, bộ thẻ, chuỗi ngày học) chỉ nằm trong trình duyệt
        của bạn (localStorage) và không được gửi lên máy chủ.
      </p>

      <h2>Khi bạn có tài khoản</h2>
      <ul>
        <li>
          <strong>Thông tin tài khoản:</strong> email, tên hiển thị, mật khẩu đã băm (không lưu mật khẩu gốc), ngày tạo và lần đăng nhập
          gần nhất.
        </li>
        <li>
          <strong>Đăng nhập bằng Google:</strong> app chỉ nhận tên, địa chỉ email đã xác minh và mã định danh tài khoản Google của bạn. App
          không đọc Gmail, danh bạ hay dữ liệu Google nào khác.
        </li>
        <li>
          <strong>Tiến độ học:</strong> dữ liệu học được đồng bộ để dùng trên nhiều thiết bị.
        </li>
        <li>
          <strong>Nhắc học và thông báo:</strong> giờ nhắc, múi giờ và thông tin đăng ký nhận thông báo của trình duyệt, nếu bạn bật.
        </li>
        <li>
          <strong>Bình luận và câu hỏi ở Tra câu:</strong> nội dung bạn viết, thời gian gửi và các lượt báo cáo. Bình luận được duyệt sẽ hiện
          công khai kèm tên hiển thị của bạn (không bao giờ hiện email). Bạn tự xóa được bình luận của mình bất cứ lúc nào.
        </li>
        <li>
          <strong>Sử dụng AI:</strong> số lượt dùng mỗi ngày để áp giới hạn miễn phí.
        </li>
        <li>
          <strong>Bảo mật:</strong> cookie phiên đăng nhập (bắt buộc để đăng nhập) và số lần đăng nhập sai theo địa chỉ IP để chống dò mật
          khẩu.
        </li>
      </ul>

      <h2>Dịch vụ bên thứ ba</h2>
      <ul>
        <li>
          <strong>Cloudflare:</strong> lưu trữ trang web và cơ sở dữ liệu, chuyển giọng nói thành chữ và đọc mẫu trong phần luyện nói.
        </li>
        <li>
          <strong>Anthropic (Claude):</strong> khi bạn dùng tính năng AI (trò chuyện, nhận xét, chấm bài viết hoặc bài nói), nội dung bạn
          gửi được chuyển tới mô hình AI để tạo câu trả lời.
        </li>
        <li>
          <strong>Google:</strong> xác thực khi bạn chọn đăng nhập bằng Google, và các dịch vụ thông báo của trình duyệt (Google, Apple,
          Mozilla, Microsoft) để chuyển thông báo nhắc học.
        </li>
      </ul>
      <p>App không bán dữ liệu, không dùng dữ liệu để quảng cáo và không cài công cụ theo dõi quảng cáo.</p>

      <h2>Quyền của bạn</h2>
      <ul>
        <li>Xem và sửa tên, mật khẩu, cài đặt nhắc học trong trang Tài khoản.</li>
        <li>Tắt thông báo bất cứ lúc nào trong trang Tài khoản hoặc cài đặt trình duyệt.</li>
        <li>
          Yêu cầu xuất hoặc <strong>xóa toàn bộ tài khoản và dữ liệu</strong> bằng cách gửi email từ địa chỉ đã đăng ký tới{" "}
          <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Yêu cầu được xử lý trong vòng 30 ngày.
        </li>
      </ul>

      <h2>Trẻ em</h2>
      <p>App dành cho người học từ 13 tuổi. Người dưới 13 tuổi chỉ nên tạo tài khoản khi có sự đồng ý của cha mẹ.</p>

      <h2>Thay đổi và liên hệ</h2>
      <p>
        Khi chính sách thay đổi, ngày cập nhật ở đầu trang sẽ đổi theo. Mọi câu hỏi xin gửi tới{" "}
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Xem thêm <Link href="/terms">Điều khoản sử dụng</Link>.
      </p>
    </LegalPage>
  );
}
