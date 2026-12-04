# Hướng dẫn viết Tra câu

Tài liệu này dành cho AI (GPT, Codex…) viết thêm câu cho mục **Tra câu** (`/cau`) của app **Vở tiếng Anh**. Người Việt gõ câu tiếng Việt họ muốn nói, app trả lời cách nói tiếng Anh tự nhiên nhất. Mỗi câu là một trang riêng, được Google tìm thấy (ví dụ người dùng tìm «xin lỗi vì đến muộn tiếng Anh»).

Đọc hết tài liệu trước khi viết. Mỗi PR đều có người duyệt; bài không qua test hoặc sai quy tắc sẽ bị trả lại.

## 1. Việc cần làm

- Mỗi đợt là **một file 100 câu**: `src/content/phrases/vi/batch-NN.json` (NN là số tiếp theo).
- Đăng ký file trong `src/content/phrases/vi/index.ts`: thêm dòng `import batchNN from "./batch-NN.json";` và thêm `batchNN` vào **cuối** mảng `phraseBatches`.
- Mẫu chuẩn: `batch-01.json` đến `batch-04.json` (Ban biên soạn viết). Đọc ít nhất 50 câu trước khi viết.

**Chỉ được sửa** file batch bạn tạo và `src/content/phrases/vi/index.ts`. Không sửa câu của đợt trước, code, test, tài liệu. Nếu thấy câu cũ sai, ghi vào mô tả PR.

## 2. Nhánh và PR

```bash
git checkout ccr-2f80a8be-hdts76 && git pull
npm ci
git checkout -b phrases-batch-05
```

- Mỗi PR **một hoặc hai đợt**. Mở **Pull Request vào `ccr-2f80a8be-hdts76`**. Không tự gộp khi chưa được duyệt.
- Trước khi commit, **cả bốn lệnh phải xanh**: `npm test`, `npx tsc --noEmit` (máy mới thì `npx next typegen` trước), `npm run lint`, `npm run build`.
- Commit message: `Tra câu: batch 5 (100 phrases)`.

## 3. Chọn câu

1. Chạy `npm run phrases:list` để xem câu đã có, số câu mỗi chủ đề và tên file tiếp theo. Không viết lại ý đã có, kể cả khi đổi chữ (test chặn câu chỉ khác nhau ở «nhé», «đi», «rồi»…) («Xin lỗi tôi đến trễ» đã có trong `also` của «Xin lỗi vì đến muộn»).
2. Chọn câu **người Việt thật sự hay cần nói**: trong đời sống, công việc, du lịch, học tập, nhắn tin. Ưu tiên câu hay bị dịch sai từng chữ (ví dụ «Cố lên», «Mời mọi người ăn», «Tôi về rồi đây»).
3. Cân đối chủ đề: mỗi đợt nên có câu ở ít nhất 8 chủ đề, chủ đề ít câu được ưu tiên.
4. Cấp độ: khoảng 60% A1–A2, 30% B1, 10% B2 trở lên.

Các chủ đề (`topic`): `greetings`, `thanks-sorry`, `daily`, `eating`, `shopping`, `travel`, `work`, `study`, `phone`, `feelings`, `health`, `requests`, `opinions`. Không tự thêm chủ đề.

## 4. Định dạng mỗi câu

```json
{
  "id": "xin-loi-vi-den-muon",
  "vi": "Xin lỗi vì đến muộn",
  "en": "Sorry I'm late.",
  "alts": [
    { "en": "Sorry for being late.", "note": "cũng đúng" },
    { "en": "I apologise for the delay.", "note": "trang trọng, trong email" }
  ],
  "note": "Câu xin lỗi ngắn tự nhiên nhất. Trong công việc nên thêm lý do ngắn gọn.",
  "reply": { "en": "No worries, we've just started.", "vi": "Không sao, mọi người vừa mới bắt đầu thôi." },
  "example": [
    { "who": "A", "en": "Sorry I'm late. The traffic was terrible.", "vi": "Xin lỗi tôi đến muộn. Kẹt xe kinh khủng." },
    { "who": "B", "en": "No worries, we've just started.", "vi": "Không sao, mọi người vừa bắt đầu thôi." }
  ],
  "register": "neutral",
  "level": "A1",
  "topic": "thanks-sorry",
  "also": ["Xin lỗi tôi đến trễ", "Xin lỗi vì tới muộn"],
  "lesson": "present-simple"
}
```

| Trường | Bắt buộc | Quy tắc |
|---|---|---|
| `id` | có | Đúng bằng `vi` bỏ dấu, chữ thường, nối bằng `-` (`đ` thành `d`). Test kiểm tra. |
| `vi` | có | Câu người Việt hay nói, tự nhiên, tối đa 90 ký tự. Không thêm «tiếng Anh nói thế nào». |
| `en` | có | **Cách nói tự nhiên nhất** của người bản xứ, không dịch từng chữ. Có dấu câu cuối câu. |
| `alts` | không | 0–4 cách nói khác, mỗi cách có `note` ngắn: khi nào dùng (thân mật, trang trọng, kiểu Anh, kiểu Mỹ…). Không lặp lại `en`. |
| `note` | có | 20–320 ký tự, 1–3 câu: khi nào dùng, sắc thái người học dễ bỏ qua, lỗi người Việt hay mắc. Viết tiếng Anh trong `*…*`. |
| `reply` | không | Cách người ta thường đáp lại, có bản dịch. |
| `example` | không | Hội thoại 2–4 lượt (A, B). Nên có ở khoảng 1/3 số câu. |
| `register` | có | `neutral` (dùng được mọi lúc), `informal` (thân mật), `formal` (trang trọng). |
| `level` | có | Cấp CEFR của câu tiếng Anh. |
| `topic` | có | Một trong 13 chủ đề ở mục 3. |
| `also` | không | 0–5 cách nói tiếng Việt khác mà người ta hay gõ khi tìm. Không trùng với câu khác. |
| `lesson` | không | id bài ngữ pháp liên quan (`src/content/grammar/<cấp>/<id>.json`), chỉ khi câu thật sự dùng cấu trúc đó. |

## 5. Chất lượng

- **Tự viết.** Không chép từ tracau.vn, từ điển, sách, trang web hay bài đăng nào. Không dán câu ví dụ có sẵn.
- `en` phải là câu người bản xứ thật sự nói. Nếu không chắc, chọn cách nói đơn giản, phổ biến.
- Ghi rõ khác biệt Anh–Mỹ khi có (`bill`/`check`, `toilet`/`restroom`).
- `note` giải thích cho người mới: không dùng thuật ngữ khó; cần thì dùng `{{khóa}}` trong `src/content/glossary.json`.
- Không có câu thô tục, phân biệt, chính trị, tôn giáo nhạy cảm, hay nội dung người lớn.
- Kiểm tra chính tả tiếng Việt có dấu đầy đủ.

## 6. Câu hỏi và bình luận của người học

Người học có thể gửi câu hỏi ở `/cau` và bình luận dưới mỗi câu; quản trị viên duyệt ở `/admin/phrases`. Khi chủ repo đưa danh sách câu hỏi đã duyệt, hãy ưu tiên đưa những câu đó vào đợt tiếp theo (viết lại theo đúng định dạng trên, không chép câu trả lời nguyên văn nếu chưa đúng chuẩn).
