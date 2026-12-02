# Brief: đăng nhập bằng Google

Tài liệu này dành cho AI (Codex, GPT…) làm việc trên app **Vở tiếng Anh** (Next.js 16, OpenNext trên Cloudflare Workers, D1). Đọc hết trước khi code. Làm đúng phạm vi.

Đọc trước: `AGENTS.md`, `docs/accounts.md`, `src/lib/server/auth.ts`, `src/lib/server/api.ts`, các route trong `src/app/api/auth/`, trang `src/app/login/`, và `.claude/skills/englishapp-ux/SKILL.md`.

## Mục tiêu

Nút **"Tiếp tục với Google"** trên trang đăng nhập và đăng ký. Bấm vào, chọn tài khoản Google, quay lại app đã đăng nhập. Không cần mật khẩu.

## Cấu hình

- Biến môi trường (chủ repo đặt trong Cloudflare, không commit): `GOOGLE_CLIENT_ID` (Text), `GOOGLE_CLIENT_SECRET` (Secret). Đọc bằng `serverVar` trong `src/lib/server/auth.ts`.
- Thiếu biến thì nút Google ẩn, các route trả 404, không lỗi.
- Redirect URI cố định: `https://english.longfx.trade/api/auth/google/callback`. Khi chạy cục bộ dùng origin của request (`http://localhost:3000/api/auth/google/callback`); chủ repo có thể thêm URI này vào Google Console để thử.

## Luồng (OAuth 2.0 Authorization Code + PKCE, OpenID Connect)

1. `GET /api/auth/google`: tạo `state` và `code_verifier` ngẫu nhiên (WebCrypto), lưu trong **cookie HttpOnly, Secure, SameSite=Lax, 10 phút**, kèm đường dẫn quay lại `next` (chỉ nhận đường dẫn nội bộ bắt đầu bằng `/`, không `//`). Chuyển hướng tới `https://accounts.google.com/o/oauth2/v2/auth` với `scope=openid email profile`, `response_type=code`, `code_challenge_method=S256`, `prompt=select_account`.
2. `GET /api/auth/google/callback`: kiểm tra `state` khớp cookie rồi xóa cookie. Đổi `code` lấy token tại `https://oauth2.googleapis.com/token` (gửi `code_verifier`, client secret). **Kiểm tra `id_token`**: chữ ký RS256 bằng khóa công khai của Google (`https://www.googleapis.com/oauth2/v3/certs`, cache theo `Cache-Control`), `iss` là `https://accounts.google.com` hoặc `accounts.google.com`, `aud` bằng client ID, `exp` còn hạn, `email_verified` là true. Không thêm thư viện npm; dùng WebCrypto.
3. Tìm tài khoản:
   - Đã có liên kết Google (`sub`) → đăng nhập tài khoản đó.
   - Chưa có liên kết nhưng email (đã chuẩn hóa bằng `normalizeEmail`) trùng tài khoản đang có → **liên kết vào tài khoản đó** và đăng nhập. Tiến độ giữ nguyên.
   - Chưa có tài khoản → tạo mới (tên lấy từ `name` của Google), không có mật khẩu.
   - Tài khoản bị khóa (`status` khác `active`) → không đăng nhập, báo lỗi như đăng nhập thường.
4. Tạo phiên bằng `startSession` có sẵn, cập nhật `last_login_at`, chuyển về `next` hoặc `/`. Lỗi → về `/login?error=google` với thông báo tiếng Việt dễ hiểu.

## Dữ liệu

- Bảng mới trong `src/lib/server/db.ts`: `user_identities (provider TEXT, subject TEXT, user_id INTEGER, email TEXT, created_at TEXT, PRIMARY KEY (provider, subject))`, index theo `user_id`.
- Người tạo bằng Google chưa có mật khẩu: không đổi cột hiện có của `users`. Lưu `password_hash`/`password_salt` là chuỗi rỗng và **đảm bảo đăng nhập bằng mật khẩu luôn thất bại với hash rỗng** (kiểm tra `verifyPassword` và route login). Trang Tài khoản cho phép **đặt mật khẩu** (không cần mật khẩu cũ khi chưa có) và hiện "Đã liên kết Google".
- Áp dụng giới hạn lượt thử (`attemptsThisHour`/`recordAttempt`) cho callback như đăng nhập thường.

## Giao diện

- Nút "Tiếp tục với Google" ở đầu form đăng nhập và đăng ký, có logo Google chuẩn (SVG nội tuyến nhỏ, đúng hướng dẫn thương hiệu của Google), dòng "hoặc" ngăn với form email. Cao ≥ 44px, sáng/tối.
- Giữ trang `next` khi người dùng bấm đăng nhập từ một trang cần tài khoản.

## Phạm vi và kiểm tra

- Không sửa nội dung `src/content/**`, không sửa test có sẵn (được thêm test mới), không thêm thư viện npm.
- Test mới: kiểm tra `id_token` (chữ ký sai, `aud` sai, hết hạn, email chưa xác minh), `state` sai, liên kết theo email, tạo mới, tài khoản bị khóa, hash rỗng không đăng nhập được bằng mật khẩu, `next` ngoài site bị chặn.
- `npm test`, `npm run lint`, `npm run build` xanh. Ảnh trong mô tả PR, không commit ảnh.
- Nhánh `google-login`, mở PR vào `ccr-2f80a8be-hdts76`, ghi các bước chủ repo cần làm trên Google Cloud và Cloudflare. Không tự merge.
