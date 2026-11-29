# Hướng dẫn gắn hình cho từ vựng A1–A2

Tài liệu này dành cho AI (Codex, GPT…) gắn hình minh họa cho từ vựng cụ thể của app **Vở tiếng Anh**. Hình giúp người học nối thẳng hình ảnh với từ tiếng Anh. **Một hình sai còn tệ hơn không có hình**, nên mục tiêu là đúng, không phải nhiều. Đọc hết tài liệu trước khi bắt đầu.

## 1. Phạm vi

| | |
|---|---|
| Từ | từ A1, sau đó A2 (khoảng 300–400 từ phù hợp trên ~2.300 từ) |
| Hình | bộ **Fluent Emoji Flat** của Microsoft (giấy phép MIT), danh mục ở `tools/vocab/emoji-catalog.json` |
| Dữ liệu | `src/content/vocab/word-images.json` |
| File hình | `public/word-images/<tên>.svg` |

**Chỉ được sửa:**
- `src/content/vocab/word-images.json`;
- thêm file `.svg` vào `public/word-images/` **bằng lệnh fetch** (mục 3), không tự vẽ, không lấy hình nguồn khác.

**Tuyệt đối không sửa:** file nghĩa `vi/*.json`, `words.json`, file chủ đề, code, test, tài liệu khác. Nếu nghĩa của một từ có vẻ sai, **ghi vào mô tả PR**, không sửa.

## 2. Nhánh và PR

```bash
git checkout ccr-2f80a8be-hdts76 && git pull
npm ci
git checkout -b word-images-a1-1
```

- Mỗi PR khoảng **8–12 chủ đề** (thường 80–150 từ được xem xét). Tên nhánh `word-images-a1-1`, `word-images-a1-2`, … rồi `word-images-a2-1`…
- Mở PR vào `ccr-2f80a8be-hdts76`. Không tự gộp khi chưa được duyệt.

## 3. Công cụ

```bash
npm run images -- candidates A1 food     # từ của chủ đề "food" chưa xử lý, kèm gợi ý hình
npm run images -- search apple           # tìm hình theo từ khóa
npm run images -- fetch red-apple        # tải hình về public/word-images/red-apple.svg
```

**Gợi ý của lệnh `candidates` chỉ là gợi ý thô theo chữ, rất hay sai.** Ví dụ `orange` (quả cam) được gợi ý `orange-circle` (hình tròn màu cam) — sai nghĩa. Quả cam trong Fluent Emoji là `tangerine`. Luôn tự `search` và xem hình.

Xem hình trước khi chọn: mở `public/word-images/<tên>.svg` trong trình duyệt, hoặc xem ảnh PNG tại `https://github.com/microsoft/fluentui-emoji/tree/main/assets/<Tên thư mục>`.

## 4. Định dạng

```json
{
  "images": [
    { "id": "cat", "image": "cat", "meaning": "con mèo" },
    { "id": "orange", "image": "tangerine", "meaning": "quả cam" }
  ],
  "skipped": [
    { "id": "bat", "reason": "Nghĩa đang dạy là cây gậy; hình bat là con dơi." }
  ]
}
```

| Trường | Quy tắc |
|---|---|
| `id` | đúng `id` của từ trong lệnh `candidates`. |
| `image` | tên hình trong danh mục, đã `fetch` về. |
| `meaning` | **chép nguyên văn nghĩa đầu tiên** của từ (phần sau dấu `:` trong `firstMeaning`). Test so sánh từng ký tự. Mục đích: buộc bạn nhìn đúng nghĩa đang dạy trước khi chọn hình. |
| `skipped` | từ bạn đã cân nhắc nhưng **không** gắn hình, kèm lý do ngắn. Ghi vào đây những từ dễ gây hiểu lầm để lần sau không ai gắn nhầm. Không cần ghi từ trừu tượng rõ ràng. |

- `images` **sắp xếp theo `id` (a→z)**. Test kiểm tra.
- Mỗi hình chỉ dùng cho **một** từ. Hai từ không được chung hình (app sẽ có câu hỏi "nhìn hình chọn từ").

## 5. Khi nào gắn hình — quy tắc vàng

Chỉ gắn khi **một người Việt nhìn hình (không thấy chữ) sẽ nói ra đúng nghĩa đầu tiên của từ**, không nhầm sang từ khác.

**Gắn:**
- danh từ cụ thể nhìn là biết: con vật, đồ ăn, đồ vật, phương tiện, quần áo, thời tiết, bộ phận cơ thể rõ ràng (eye, ear, hand…);
- động từ hành động có hình người làm rõ ràng (swim → người bơi, run → người chạy);
- tính từ màu sắc có hình chuẩn (red → `red-circle`), chỉ khi nghĩa đầu là màu.

**Không gắn:**
- từ trừu tượng (idea, time, decide, however…);
- hình **rộng hơn hoặc hẹp hơn** nghĩa: `vehicle` → hình ô tô (hẹp hơn), `fruit` → một quả táo (hẹp hơn), `taxi` → hình ô tô thường (sai). Nếu không có hình đúng phạm vi, bỏ qua;
- từ nhiều nghĩa mà hình chỉ khớp nghĩa phụ (`bat`, `bank`, `light`, `watch`: nghĩa đầu là gì thì hình phải là cái đó);
- hình gắn với văn hóa dễ hiểu sai, hình có chữ, cờ, logo, tôn giáo, chính trị;
- hình mang sắc thái lạ: mặt cười có ý trêu, cử chỉ tay có thể thô lỗ;
- hình người có màu da: dùng bản mặc định (lệnh `fetch` đã tự lấy bản mặc định);
- hai từ gần nghĩa mà chỉ có một hình: gắn cho từ hợp nhất, từ kia bỏ qua (ví dụ `car` có hình, `automobile` bỏ).

**Không chắc thì bỏ qua.** Bỏ qua một từ không sao; gắn sai thì người học nhớ sai.

## 6. Kiểm tra trước khi mở PR

```bash
npm test
npx tsc --noEmit
npm run lint
npm run build
```

Test `src/lib/vocab/word-images.test.ts` kiểm tra: từ có thật và ở A1–A2; `meaning` khớp nghĩa đầu; nghĩa đầu là danh từ, động từ hoặc tính từ; hình có trong danh mục và đã tải; mỗi hình dùng một lần; danh sách sắp xếp; không có file hình thừa.

**Mô tả PR gồm:**
- các chủ đề đã xử lý, số từ có hình, số từ bỏ qua;
- **bảng `từ → hình → vì sao khớp`** cho mọi từ mới (một dòng mỗi từ);
- những từ bạn phân vân, kể cả đã gắn hay đã bỏ.

## 7. Người duyệt kiểm tra gì

Người duyệt mở trang **Quản trị → Duyệt hình từ vựng** (`/admin/word-images`): mỗi hình hiện cạnh từ, nghĩa và chủ đề. Hình nào gây nhầm sẽ bị gỡ. Nhiều hình sai thì trả lại cả PR.
