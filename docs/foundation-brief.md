# Brief: "Bắt đầu từ số 0" (lộ trình cho người mất gốc)

Tài liệu này dành cho AI (Codex, GPT…) làm việc trên app **Vở tiếng Anh**. Đọc hết trước khi code hay viết nội dung. Làm đúng phạm vi.

Đọc trước:
- `AGENTS.md`, và `node_modules/next/dist/docs/` khi dùng API Next.js bạn không chắc.
- `.claude/skills/englishapp-ux/SKILL.md`: hệ thống thiết kế "vở ô li". **Bắt buộc tuân theo.**
- `docs/grammar-brief.md`: giọng văn, cách giải thích bằng tiếng Việt, quy tắc chất lượng câu ví dụ. Áp dụng cho nội dung ở đây.

## Người học là ai

Người Việt đã học tiếng Anh ở trường nhưng gần như quên hết: không đọc được phiên âm, đọc sai âm cuối, không biết câu tiếng Anh gồm những phần gì, sợ ngữ pháp. Họ cần **từng bước rất nhỏ**, giải thích chậm, nhiều ví dụ, và cảm giác "hôm nay mình làm được". Sau 30 ngày họ chuyển sang lộ trình A1 có sẵn.

## Sản phẩm

- Trang `/foundation`, tên **"Bắt đầu từ số 0"**: 30 ngày, mỗi ngày 10–15 phút. Đầu trang có **một nút "Học hôm nay"** dẫn tới ngày đầu tiên chưa xong. Dưới là lưới 30 ngày, ngày đã xong có dấu ✓, ngày chưa tới vẫn mở được.
- Trang ngày `/foundation/[day]`: các bước nối tiếp nhau như bài ngữ pháp (thanh tiến độ, nút Tiếp), cuối ngày là bài kiểm tra ngắn và màn "Xong ngày N" có nút sang ngày sau.
- Lối vào: thẻ nổi bật trên trang chủ (`src/app/page.tsx`) cho người mới (chưa học bài nào) và một dòng trên trang Bài học (`/lessons`) "Mất gốc? Bắt đầu từ số 0". Không thêm mục vào thanh điều hướng.
- Tiến độ: localStorage key `foundation:v1` dạng `{ [day]: { at: ISO, score: number } }`. Thêm key vào `LEARNING_KEYS` trong `src/lib/sync/merge.ts`; dạng này gộp được bằng `mergeScores` có sẵn nếu lưu `best` và `at` như điểm bài học (kiểm tra và thêm test nếu cần).

## Định dạng nội dung

- Mỗi ngày một file `src/content/foundation/day-NN.json`, đăng ký trong `src/content/foundation/index.ts`. Schema zod trong `src/lib/foundation/schema.ts`, test trong `src/lib/foundation/foundation.test.ts`.
- Một ngày:

```ts
{ day: number; title: string; goal: string /* 1 câu tiếng Việt: hôm nay bạn sẽ làm được gì */; steps: Step[] }
```

- Các loại bước:
  - `explain`: `heading`, `body: string[]` (tiếng Việt, `**đậm**`, `` `ipa` `` như `Explain` trong `src/components/grammar/rich-text.tsx`), `examples: { en, vi, ipa? }[]` có nút nghe (`SpeakButton`).
  - `sound`: một âm IPA. `symbol` (ví dụ `/æ/`), `howTo` (cách đặt miệng, lưỡi, bằng tiếng Việt), `likeVi` (âm tiếng Việt gần nhất và chỗ khác nhau, hoặc nói rõ là tiếng Việt không có), `words: { en, ipa, vi }[]` (4–6 từ dễ, có nghe), `pairs?: [string, string][]` (cặp dễ nhầm, ví dụ `ship`/`sheep`).
  - `words`: `ids: string[]`, 8–12 id từ A1 trong `src/content/vocab/words.json` (đã có nghĩa tiếng Việt, IPA, ví dụ). Học bằng màn học bộ từ có sẵn (`src/components/vocab/learn-set.tsx`), kết quả vào lịch ôn tập.
  - `lesson`: `id` của một bài A1 có sẵn (`src/content/grammar/a1/`) và `note` (1 câu: vì sao học bài này hôm nay). Mở bài trong trang hiện có rồi quay lại.
  - `quiz`: 5–8 câu, dùng đúng schema bài tập ngữ pháp (`choice`, `fill`, `order`, `fix`, `translate` trong `src/lib/grammar/schema.ts`) và component luyện tập có sẵn.
- Mỗi ngày: 1–2 bước `explain` hoặc `sound`, đúng 1 bước `words`, nhiều nhất 1 bước `lesson`, kết thúc bằng 1 bước `quiz`. 30 ngày có khoảng 300 từ, không trùng.

## Nội dung 30 ngày

Giữ khung này; có thể đổi chi tiết nếu có lý do (ghi trong PR).

**Tuần 1: Đọc và phát âm**
1. Bảng chữ cái: tên chữ và âm của chữ khác nhau; đánh vần tên mình.
2. Phiên âm IPA là gì, vì sao cần; nguyên âm ngắn /ɪ e æ ʌ ɒ ʊ ə/.
3. Nguyên âm dài /iː ɑː ɔː uː ɜː/, cặp ngắn/dài (ship/sheep, full/fool).
4. Nguyên âm đôi /eɪ aɪ ɔɪ əʊ aʊ ɪə eə/.
5. Phụ âm tiếng Việt không có hoặc dễ sai: /θ ð ʃ ʒ tʃ dʒ/, /r/ và /l/.
6. Âm cuối người Việt hay nuốt: /s z t d k v/; đọc đuôi -s và -ed.
7. Trọng âm từ và nối âm cơ bản; ôn tuần 1.

**Tuần 2: Câu đầu tiên**
8. Đại từ: I, you, he, she, it, we, they.
9. am / is / are.
10. Câu phủ định và câu hỏi với be.
11. a / an, this / that / these / those.
12. Số đếm 1–100, tuổi, số điện thoại.
13. Giới thiệu bản thân (tên, tuổi, quê, nghề).
14. Ôn tuần 2.

**Tuần 3: Hành động hằng ngày**
15. Câu tiếng Anh gồm gì: chủ ngữ, động từ, tân ngữ; trật tự khác tiếng Việt ở đâu.
16. Hiện tại đơn với I / you / we / they.
17. He / she / it + -s, -es.
18. do / does: hỏi và phủ định.
19. Giờ, thứ, ngày tháng.
20. can / can't.
21. Ôn tuần 3.

**Tuần 4: Kể chuyện**
22. have / has.
23. there is / there are.
24. Hiện tại tiếp diễn: đang làm gì.
25. was / were.
26. Quá khứ đơn có quy tắc (-ed).
27. 20 động từ bất quy tắc thường gặp nhất.
28. Nói về tương lai: going to.
29. Câu hỏi Wh-: what, where, when, who, why, how.
30. Tổng ôn và bài kiểm tra cuối; giới thiệu lộ trình A1.

## Chất lượng

- Giải thích như nói với người chưa biết gì: câu ngắn, ví dụ đời thường của người Việt, không dùng thuật ngữ khi chưa giải thích. Luôn so sánh với tiếng Việt khi giúp hiểu nhanh.
- Câu ví dụ chỉ dùng từ và ngữ pháp đã học đến ngày đó (hoặc rất dễ đoán). IPA theo giọng Anh-Mỹ phổ thông, nhất quán với `words.json`.
- Tự viết toàn bộ; không chép sách, giáo trình hay trang web.
- Test kiểm tra: schema hợp lệ, đủ 30 ngày khi hoàn tất, mỗi ngày đúng cấu trúc ở trên, id từ và id bài học tồn tại, không trùng từ giữa các ngày, bài `quiz` có đáp án hợp lệ.

## Cách làm và PR

- **PR 1** (nhánh `foundation-1`): schema, test, trang `/foundation` và `/foundation/[day]`, lưu tiến độ và đồng bộ, lối vào trên trang chủ và trang Bài học, cùng **nội dung ngày 1–7**. Ảnh chụp iPhone và PC (sáng, tối) trong PR.
- **PR 2, 3, 4** (nhánh `foundation-2`…): mỗi PR thêm 7–8 ngày nội dung, chỉ sửa `src/content/foundation/**`.
- Không sửa nội dung khác trong `src/content/**`, không sửa test có sẵn (được thêm test mới), không thêm thư viện npm. Thêm route thì chạy `npx next typegen`.
- Tất cả phải xanh: `npm test`, `npm run lint`, `npm run build`. Mở Pull Request vào `ccr-2f80a8be-hdts76`, ghi các điểm chưa chắc. Không tự merge.
