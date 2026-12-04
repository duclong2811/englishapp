# Chuyển sang tên miền mới

Địa chỉ web nằm ở **một chỗ**: `src/lib/seo/site.json` (`"url"`). Canonical, sitemap, robots.txt, dữ liệu có cấu trúc, trang quyền riêng tư và đăng nhập Google đều đọc từ đây.

## Các bước

1. **Cloudflare:** thêm tên miền mới vào tài khoản, rồi Workers & Pages → englishapp → Settings → Domains & Routes → **Add custom domain**.
2. **Code:** sửa `src/lib/seo/site.json` thành địa chỉ mới (ví dụ `https://vo-tieng-anh.vn`), merge. Sitemap và robots.txt tự tạo lại khi build.
3. **Google Cloud (đăng nhập Google):** Clients → client web → thêm vào *Authorized JavaScript origins* địa chỉ mới, và vào *Authorized redirect URIs* `https://<tên miền mới>/api/auth/google/callback`. Branding: thêm tên miền mới vào *Authorized domains*, sửa link trang chủ, quyền riêng tư, điều khoản.
4. **Chuyển hướng 301 từ tên miền cũ:** Cloudflare → tên miền cũ → Rules → **Redirect Rules** → chuyển mọi đường dẫn sang tên miền mới, giữ nguyên đường dẫn và query, mã 301. Giữ ít nhất một năm để Google chuyển thứ hạng sang tên miền mới.
5. **Search Console:** thêm property cho tên miền mới, gửi sitemap mới, rồi ở property cũ dùng **Change of Address**.
6. **Thông báo đẩy:** đăng ký thông báo gắn với tên miền, nên người dùng phải bật lại thông báo trên tên miền mới. Khóa VAPID giữ nguyên.
7. **Tài khoản và tiến độ:** cookie đăng nhập theo tên miền, người dùng đăng nhập lại một lần. Tiến độ đã đồng bộ lên tài khoản vẫn còn; tiến độ chỉ lưu trong trình duyệt (khách) không tự chuyển sang tên miền mới.
