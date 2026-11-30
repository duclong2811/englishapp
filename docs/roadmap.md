# Ghi nhớ và lộ trình

Những gợi ý đã bàn với chủ repo, để nhắc lại khi tới lúc. Cập nhật file này khi có quyết định mới.

## Tên thương hiệu (chưa chốt)

- Đề xuất "Vở Ô Li": hợp giao diện vở ô li, không gắn với một ngôn ngữ, mỗi ngôn ngữ là một "cuốn vở" (Vở Ô Li · Tiếng Anh, · Tiếng Hàn…).
- Tránh "Mực Tím": trùng tên báo Mực Tím.
- Chủ repo đang nghĩ tới "mynobook" (my notebook). Lưu ý: viết liền dễ đọc thành "my no book". Nếu dùng, viết **MyNoBook** kèm dòng phụ "my notebook", hoặc dùng hẳn "mynotebook".
- Trước khi chốt: kiểm tra tên miền (.com, .app, .vn), App Store, tra cứu nhãn hiệu của Cục Sở hữu trí tuệ.
- Khi chốt: đổi logo chữ, tiêu đề trang, tên ứng dụng khi thêm vào màn hình chính (manifest), biểu tượng.

## Những chỗ đang dành riêng cho tiếng Anh

Phải tách hoặc làm lại cho mỗi ngôn ngữ mới:

- cấp độ CEFR (tiếng Hàn dùng TOPIK 1–6);
- phiên âm IPA (tiếng Hàn cần cách đọc thực tế [발음] và romanization chỉ để làm quen);
- giọng đọc tiếng Anh (Aura-2 chỉ có tiếng Anh; cần giọng đọc tiếng Hàn, dự phòng bằng giọng có sẵn trên máy);
- bộ chấm câu trả lời (`isRight`) xử lý viết tắt và chữ hoa kiểu tiếng Anh;
- font chữ (Be Vietnam Pro và Literata không có chữ Hàn);
- prompt và giới hạn AI (chấm viết, chấm nói, nói tự do) viết cho tiếng Anh;
- nội dung: từ vựng, ngữ pháp, chủ đề nói, đề kiểm tra, Cẩm nang, các brief cho GPT.

Dùng lại được gần như nguyên vẹn: tài khoản, đồng bộ tiến độ, ôn tập ngắt quãng, trang Hôm nay, khung kiểm tra, Cẩm nang, trang quản trị, kho hình (nếu gắn hình theo khái niệm thay vì theo từ tiếng Anh).

## Lộ trình đa ngôn ngữ

| Giai đoạn | Việc |
|---|---|
| 0. Khung (**xong**) | Chọn ngôn ngữ, tiếng Hàn ở `/ko`, tách tiến độ theo ngôn ngữ, font chữ Hàn. Tiếng Anh giữ nguyên đường dẫn. Chi tiết và nguồn dữ liệu: `docs/multilingual.md` |
| 1. Hangul (**xong**) | 7 bài ở `/ko/hangul`: nguyên âm, phụ âm, ghép chữ, phụ âm căng và bật hơi, nguyên âm ghép, batchim, quy tắc đọc nối; mỗi bài 10 câu luyện. Âm thanh dùng giọng tiếng Hàn của máy |
| 2. Từ vựng và ngữ pháp | **Khung từ vựng xong:** danh sách 2003 của Viện Quốc ngữ (5.858 từ, A/B/C) ở `src/content/ko/vocab/base.json`, GPT soạn theo `docs/ko-vocab-brief.md`, test kiểm tra Hán Việt bằng Unihan. Trang `/ko/vocabulary`. **Ngữ pháp sơ cấp xong:** 32 bài trong 8 chương, cùng định dạng đầy đủ với bên tiếng Anh (`src/content/ko/grammar/index.ts`, `full/unit1–8.ts`, GPT viết theo `docs/ko-grammar-brief.md`) ở `/ko/grammar`; test tự kiểm tra trợ từ theo phụ âm cuối. **Ôn tập ngắt quãng từ tiếng Hàn xong.** Còn: xếp 925 từ cấp A theo chủ đề, ngữ pháp trung cấp |
| 3. Kỹ năng | Nghe, nói, kiểm tra, Cẩm nang tiếng Hàn |

## Việc còn treo

- Âm thanh bị cụt: chủ repo chạy `/admin/audio` trên web và gửi kết quả.
- Lỗi chạy lẫn code cũ và mới ngay sau khi web cập nhật: có thể bật cơ chế tự tải lại trang khi có bản mới.
- Cẩm nang `will-vs-going-to`: câu hỏi đang kiểm tra cấu trúc nhiều hơn sắc thái; có thể viết lại thành câu chọn sắc thái có ngữ cảnh rõ.
- GPT tiếp tục gắn hình từ vựng (A2 đợt 2, rồi B1); dạng bài "Nhìn hình chọn từ" tự dùng hình mới.
