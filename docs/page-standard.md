# Chuẩn trang sách

Mỗi trang nội dung của Vở tiếng Anh là **một trang giáo trình**: người học hiểu ngay, học được, luyện được; Google và các công cụ tìm kiếm AI đọc và trích dẫn được. Hai mục tiêu này không mâu thuẫn: Google nói rõ không có cách tối ưu riêng cho AI Overviews ngoài nội dung hữu ích, thu thập được và đủ điều kiện hiện đoạn trích; nghiên cứu GEO (Aggarwal và cộng sự, KDD 2024) cho thấy trang có câu trả lời rõ, số liệu, trích dẫn nguồn được AI dẫn lại nhiều hơn, còn nhồi từ khóa làm kết quả tệ hơn.

Áp dụng cho: bài ngữ pháp (`src/content/grammar/**`, `src/content/ko/grammar/**`), cẩm nang (`src/content/guides/**`), và sau này mẫu câu giao tiếp. Trang từ vựng dùng khung chung (câu hỏi thường gặp sinh từ dữ liệu từ), không viết tay từng trang.

Mẫu đã làm theo chuẩn: `src/content/grammar/a2/present-perfect-experience.json` và `src/content/guides/since-vs-for.json`. **Đọc hai file này trước khi viết.**

## Khung một trang

| Phần | Trường dữ liệu | Quy tắc |
|---|---|---|
| Tiêu đề | `title` | Là câu người học tìm hoặc hỏi: «Since hay for?», «Hiện tại hoàn thành: ever, never». Không nhồi từ khóa. |
| Tóm tắt | `summary` | 1 câu tiếng Việt nói trang giúp làm được gì. Dùng làm mô tả trên Google. |
| **Ghi nhớ nhanh** | `book.quick` | 1–3 câu, mỗi câu ≤ 220 ký tự, **trả lời luôn câu hỏi của trang** kèm một ví dụ ngắn. Đây là đoạn Google và AI hay trích. Đọc riêng vẫn đủ ý. |
| Các mục | `sections` | Mỗi mục một ý: công thức, cách dùng, dấu hiệu, so sánh. Tiêu đề mục rõ nghĩa. |
| **Sơ đồ** | `sections[].diagram` | Thêm khi hình giúp hiểu nhanh hơn chữ, nhất là các thì: dòng thời gian (`timeline`) với 1–4 sự kiện `point` (một lúc), `span` (một khoảng), `repeat` (lặp lại nhiều lần). Vị trí: −1 quá khứ xa, 0 bây giờ, 1 tương lai. `caption` là 1 câu nói hình thể hiện gì. Không vẽ cho có. |
| Ví dụ | `examples` | Tự viết, đời thường của người Việt, có bản dịch tự nhiên, có `why` khi cần. |
| Lỗi người Việt hay mắc | `mistakes` | Lỗi thật (dịch từng chữ, thiếu -s, thừa *not*…), mỗi lỗi kèm lý do. |
| Bài tập | `exercises` / `quiz` | Như brief hiện có. |
| **Câu hỏi thường gặp** | `book.faq` | 3–6 câu hỏi **người học thật sự hỏi** (Google «Mọi người cũng hỏi», nhóm học tiếng Anh, Reddit; chỉ lấy ý, không chép). Trả lời 1–3 câu, đi thẳng vào ý, có ví dụ. Không lặp nguyên văn phần trên. |
| **Nguồn tham khảo** | `book.sources` | 1–5 tài liệu đã đối chiếu: Cambridge Dictionary, Oxford Learner's Dictionaries, British Council LearnEnglish, Merriam-Webster… Có `url` tới đúng trang. Chỉ ghi nguồn đã thật sự đối chiếu. |
| **Ngày cập nhật** | `book.updated` | `YYYY-MM-DD`, ngày viết hoặc duyệt lại gần nhất. |

Trang tự hiện: ô **Ghi nhớ nhanh** dưới tóm tắt, sơ đồ trong mục, cuối trang mục **Câu hỏi thường gặp** (kèm dữ liệu có cấu trúc FAQPage), dòng **Biên soạn: Ban biên soạn Vở tiếng Anh · Cập nhật …** và **Tham khảo**. Bài ngữ pháp còn có «Đọc toàn bộ bài trên một trang».

## Văn phong

- Viết cho người Việt học tiếng Anh: câu ngắn, ví dụ quen thuộc, so sánh với tiếng Việt khi giúp hiểu nhanh.
- Trả lời trước, giải thích sau. Mỗi đoạn một ý.
- Cụ thể hơn chung chung: «dùng *since* với mốc như *since May*» tốt hơn «since dùng với thời gian».
- **Tự viết toàn bộ.** Không chép câu, bảng, ví dụ hay danh sách của sách, trang web, bài đăng. Nguồn tham khảo là để đối chiếu đúng sai, không phải để chép.
- Không viết nội dung chỉ để lấy từ khóa; không lặp từ khóa không tự nhiên. Không viết hàng loạt bài mỏng.

## Bảng chấm một trang (đạt khi đủ 8/8)

1. Tiêu đề là câu người học tìm.
2. Ghi nhớ nhanh trả lời được câu hỏi của trang khi đọc riêng.
3. Có ít nhất một ví dụ có bản dịch trong mỗi mục.
4. Có lỗi người Việt hay mắc (bài ngữ pháp) hoặc mẹo (cẩm nang).
5. Có sơ đồ khi chủ đề là thì hoặc trật tự thời gian.
6. Có 3–6 câu hỏi thường gặp, câu trả lời ngắn, không lặp nguyên văn.
7. Có 1–5 nguồn tham khảo thật, có đường dẫn.
8. Có ngày cập nhật.

## Kỹ thuật (đã làm, chỉ để biết)

- Tiêu đề, mô tả, link chuẩn, ảnh chia sẻ, dữ liệu có cấu trúc (WebSite, Article, LearningResource, DefinedTerm, FAQPage), `sitemap.xml`, `robots.txt`, `llms.txt` tạo khi build (`tools/seo/sitemap.mjs`).
- Nội dung bài có trong HTML ngay khi tải trang (không ẩn sau thao tác), trang công cụ gắn `noindex`.
- Địa chỉ web ở `src/lib/seo/site.json`.
