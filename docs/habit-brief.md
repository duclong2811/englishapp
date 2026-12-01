# Brief: chuỗi ngày học, nhắc học, thông báo đẩy và "Lướt từ"

Tài liệu này dành cho AI (Codex, GPT…) làm việc trên app **Vở tiếng Anh** (Next.js 16, React 19, Tailwind 4, OpenNext trên Cloudflare Workers, D1). Đọc hết trước khi code. Làm đúng phạm vi.

Đọc trước:
- `AGENTS.md`, và `node_modules/next/dist/docs/` khi dùng API Next.js bạn không chắc.
- `.claude/skills/englishapp-ux/SKILL.md`: hệ thống thiết kế "vở ô li". **Bắt buộc tuân theo.**
- `docs/accounts.md`: tài khoản, D1 (`src/lib/server/db.ts` tự tạo bảng), đồng bộ tiến độ (`src/lib/sync/merge.ts`, `/api/progress`).

## Mục tiêu

Kéo người học quay lại mỗi ngày như Duolingo, nhưng không làm phiền:
1. **Chuỗi ngày học** 🔥 và **mục tiêu mỗi ngày**.
2. **Màn "Lướt từ"**: mỗi màn một từ to, vuốt hoặc bấm để sang từ khác, dùng được trên mọi máy.
3. **Thông báo đẩy (Web Push)** nhắc học đúng giờ người dùng chọn. Trên Android/PC, thông báo "từ của bạn" có nút **Từ tiếp** và **Đã nhớ** ngay trên màn hình khóa.

Làm thành **hai PR**, theo thứ tự.

## PR 1 (nhánh `habit-1`): chuỗi ngày, mục tiêu, giờ nhắc, "Lướt từ"

### Chuỗi ngày và mục tiêu
- Một "ngày đã học" là ngày (theo giờ máy người dùng) có ít nhất **một hoạt động hoàn thành**: học xong một bộ từ, ôn ít nhất 10 thẻ, làm xong bài ngữ pháp, một ngày "Bắt đầu từ số 0", một bài kiểm tra, một bài luyện nói, hoặc 20 thẻ trong "Lướt từ". Ghi nhận ở một chỗ dùng chung, ví dụ `src/lib/habit/activity.ts` với `recordActivity(kind, amount)`, gọi từ các màn hình đó (không sửa logic chấm điểm của chúng).
- Lưu localStorage key `habit:v1` (dùng chung mọi ngôn ngữ đang học): `{ days: { [YYYY-MM-DD]: { xp: number } }, goal: number, at: string }`. Thêm vào `SHARED_KEYS` trong `src/lib/sync/merge.ts` với hàm gộp riêng: ngày lấy hợp, `xp` lấy lớn hơn; `goal` theo `at` mới hơn. Có test.
- Mục tiêu mỗi ngày: chọn 10 / 20 / 30 / 50 điểm (1 điểm ≈ 1 thẻ hoặc 1 câu đúng; một bài học trọn ≈ 10 điểm). Mặc định 20.
- Hiển thị: trên trang "Hôm nay" (`src/components/today/today-view.tsx`) một khối nhỏ: 🔥 số ngày liên tiếp, vòng tiến độ mục tiêu hôm nay, 7 ô của tuần này. Trên thanh bên PC và đầu trang điện thoại chỉ một chip nhỏ "🔥 7". Khi vừa đạt mục tiêu: một màn chúc mừng ngắn, không chặn thao tác.
- Chuỗi đứt khi bỏ trọn một ngày. **Không** có cơ chế mua/khôi phục chuỗi.

### Cài đặt nhắc học
- Trong trang Tài khoản: bật/tắt nhắc học, chọn giờ (mặc định 20:00), múi giờ lấy tự động từ trình duyệt (`Intl.DateTimeFormat().resolvedOptions().timeZone`). Chỉ người đã đăng nhập mới bật được (vì máy chủ cần biết gửi cho ai).
- Lưu trên máy chủ, bảng D1 mới trong `src/lib/server/db.ts`, ví dụ `reminders (user_id PRIMARY KEY, enabled, time 'HH:MM', tz, last_sent_day, last_active_day, updated_at)`. `last_active_day` cập nhật khi `/api/progress` nhận được `habit:v1` có ngày mới.
- API: `GET/PUT /api/reminders` (cần đăng nhập, kiểm tra cùng nguồn như các route khác trong `src/lib/server/api.ts`).

### Màn "Lướt từ"
- Trang `/swipe` (tiếng Anh) và `/ko/swipe` (tiếng Hàn). Lối vào: nút trên trang Từ vựng và trang Ôn tập.
- Toàn màn hình trên điện thoại: một từ rất to, phiên âm, nghĩa (ẩn, chạm để hiện), câu ví dụ, nút nghe. **Vuốt lên hoặc bấm "Từ tiếp"** sang từ khác; **vuốt phải hoặc bấm "Đã nhớ"**; **vuốt trái hoặc bấm "Chưa nhớ"**. Bàn phím trên PC: ↑/Space tiếp, → nhớ, ← chưa nhớ. Có nút thoát.
- Nguồn từ (chọn ở đầu màn, nhớ lựa chọn): thẻ đến hạn ôn, từ đã học gần đây, một bộ trong "Bộ thẻ của tôi", hoặc chủ đề đang học. "Đã nhớ"/"Chưa nhớ" ghi vào lịch ôn tập (`recordResults` của store SRS tương ứng) chỉ với từ đã có trong lịch; với từ mới thì không ghi.
- Mỗi 20 thẻ lướt tính một hoạt động cho chuỗi ngày.
- Tôn trọng `prefers-reduced-motion`. Vuốt bằng pointer events, không thêm thư viện.

## PR 2 (nhánh `habit-2`): thông báo đẩy

### Phía trình duyệt
- Service worker tĩnh `public/sw.js` (đăng ký từ client, phạm vi `/`). Nhận `push`, hiện thông báo; xử lý `notificationclick` (mở hoặc focus đúng trang) và các **action**.
- Nút "Bật thông báo" trong cài đặt nhắc học: xin quyền, `pushManager.subscribe` với khóa công khai VAPID, gửi subscription lên `POST /api/push/subscribe`; tắt thì `DELETE`. Nút **"Gửi thử"**.
- iPhone: Web Push chỉ chạy khi trang được **thêm vào Màn hình chính** (iOS 16.4+). Phát hiện iOS Safari chưa ở chế độ standalone và hiện hướng dẫn từng bước (Chia sẻ → Thêm vào MH chính → mở từ biểu tượng → bật thông báo). Kiểm tra `src/app/manifest.ts` đủ cho chế độ standalone.

### Phía máy chủ
- Bảng `push_subscriptions (id, user_id, endpoint UNIQUE, p256dh, auth, created_at, last_ok_at)`. Xóa subscription khi máy chủ push trả 404/410.
- Gửi Web Push theo RFC 8291/8292 (VAPID, mã hóa aes128gcm) bằng **WebCrypto có sẵn trong Workers**. Nếu thật sự cần thư viện, chỉ dùng một gói nhỏ, không phụ thuộc Node, giải thích trong PR và kiểm tra kích thước bundle (giới hạn Worker 3 MB nén).
- Khóa VAPID: **không bao giờ commit khóa bí mật**. Đọc từ biến môi trường `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT` (chủ repo tự đặt trong Cloudflare dashboard). Ghi rõ trong PR các bước tạo khóa và đặt biến. Thiếu biến thì tính năng tự ẩn, không lỗi.
- **Lịch gửi**: Cron Trigger của Cloudflare mỗi 15 phút (`"triggers": { "crons": ["*/15 * * * *"] }` trong `wrangler.jsonc`). OpenNext tạo `worker.js`; thêm handler `scheduled` theo cách OpenNext hỗ trợ cho worker tùy biến (đọc tài liệu `@opennextjs/cloudflare` trong `node_modules`), không phá luồng `fetch`. Mỗi lần chạy: chọn người có `enabled`, giờ nhắc rơi vào 15 phút vừa qua theo múi giờ của họ, `last_sent_day` khác hôm nay, **và hôm nay chưa học** (`last_active_day`). Gửi tối đa 1 thông báo/ngày. Người bỏ học 3 ngày liền: chỉ nhắc 2 ngày một lần; 14 ngày: 1 tuần một lần.
- Nội dung nhắc: ngắn, tiếng Việt, đổi câu mỗi ngày, có số liệu khi có: "Bạn có 12 thẻ đến hạn ôn", "Giữ chuỗi 🔥 7 ngày nhé", "Còn 1 bộ là xong chủ đề Đồ ăn". Bấm mở `/` hoặc trang ôn tập.

### "Từ của bạn" trên màn hình khóa (Android, PC)
- Tùy chọn riêng, mặc định tắt: "Gửi từ vựng định kỳ" mỗi 1, 2 hoặc 3 giờ trong khung giờ người dùng chọn (mặc định 8:00–21:00).
- Thông báo: tiêu đề là từ và phiên âm, nội dung là nghĩa và câu ví dụ ngắn, `tag` cố định để thay thế thông báo cũ (không chất đống). Action **"Từ tiếp ▸"** và **"Đã nhớ ✓"**: service worker xử lý không cần mở trang. "Từ tiếp" hiện từ kế tiếp từ danh sách đã gửi kèm trong payload (gửi sẵn khoảng 10 từ trong một lần push để không cần gọi mạng); "Đã nhớ" ghi vào một hàng đợi trong IndexedDB, trang sẽ đưa vào lịch ôn tập lần mở sau.
- iPhone không hỗ trợ action: thông báo chỉ hiện từ, chạm vào mở `/swipe` đúng từ đó.

## Phạm vi và kiểm tra (cả hai PR)

- Không sửa nội dung trong `src/content/**`, không sửa test có sẵn (được thêm test mới). Thêm route thì chạy `npx next typegen`.
- Mọi API mới: cần đăng nhập, chặn request từ trang khác (theo `src/lib/server/api.ts`), giới hạn kích thước body.
- Tất cả phải xanh: `npm test`, `npm run lint`, `npm run build`. Đính kèm ảnh chụp iPhone và PC (sáng, tối) **trong mô tả PR**, không commit ảnh vào repo.
- Mở Pull Request vào `ccr-2f80a8be-hdts76`, ghi các điểm chưa chắc và các bước chủ repo phải làm tay (biến môi trường, cron). Không tự merge.
