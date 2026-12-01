# Brief: "Bộ thẻ của tôi" (saved flashcard decks)

Tài liệu này dành cho AI (Codex, GPT…) làm việc trên app **Vở tiếng Anh** (Next.js 16, React 19, Tailwind 4, Cloudflare Workers). Đọc hết trước khi code. Làm đúng phạm vi.

Đọc trước:
- `AGENTS.md` (Next.js bản này khác bản bạn biết: đọc `node_modules/next/dist/docs/` khi dùng API bạn không chắc).
- `.claude/skills/englishapp-ux/SKILL.md`: hệ thống thiết kế "vở ô li". **Bắt buộc tuân theo** (iPhone và PC, nút ≥ 44px, tiếng Việt, sáng/tối).

## Mục tiêu

Người học bấm nút **Lưu** trên một từ, một quy tắc ngữ pháp hay một lỗi sai, và thẻ đó vào **bộ thẻ riêng** của họ, giống playlist. Họ có nhiều bộ (ví dụ "Đã lưu", "Từ hay quên", "Giới từ"), mở bộ ra để lật thẻ ôn. Bộ thẻ đi theo tài khoản như tiến độ học.

## Dữ liệu

- Lưu ở localStorage, key `saved:v1`, theo ngôn ngữ đang học: `storageKey(lang, "saved:v1")` (`src/lib/langs.ts`). Tiếng Anh là `saved:v1`, tiếng Hàn là `ko:saved:v1`.
- **Lưu bản chụp nội dung thẻ** (snapshot) ngay lúc bấm lưu, không chỉ id. Trang bộ thẻ là client, không phải tải lại dữ liệu từ vựng hay bài học.
- Dạng dữ liệu (gợi ý, có thể điều chỉnh nhưng phải gộp được khi đồng bộ):

```ts
type SavedState = {
  decks: Record<string, {
    id: string;            // ngẫu nhiên, ví dụ crypto.randomUUID()
    name: string;          // 1–40 ký tự
    at: string;            // ISO, lần sửa tên/xóa gần nhất
    deleted?: boolean;     // xóa mềm để đồng bộ không làm bộ sống lại
    items: Record<string, { card: Flashcard | KoCardSnapshot; at: string; removed?: boolean }>;
  }>;
};
```

- Khóa của item ổn định để không lưu trùng: `word:<wordId>`, `rule:<card.id>`, `mistake:<card.id>`, `ko-word:<id>`. Dùng lại kiểu `Flashcard` trong `src/lib/flashcards.ts` (`WordCard`, `RuleCard`, `MistakeCard`) và `KoCard` trong `src/lib/ko/vocab.ts`.
- Bộ mặc định **"Đã lưu"** có id cố định `default`, luôn tồn tại, không xóa được.
- Giới hạn: tối đa 30 bộ, 500 thẻ mỗi bộ (báo lỗi nhẹ nhàng khi vượt). Cả key phải nhỏ hơn nhiều so với giới hạn 1,5 MB của `/api/progress`.
- Store theo mẫu `createSrsStore` trong `src/lib/vocab/srs-store.ts`: `subscribe`, `getSnapshot`, `getServerSnapshot` cho `useSyncExternalStore`, và các hàm `createDeck`, `renameDeck`, `deleteDeck`, `toggleItem(deckId, key, card)`, `isSaved(key)`. Cập nhật đồng bộ giữa các tab (sự kiện `storage`) như store SRS.

## Đồng bộ tài khoản

- Thêm `"saved:v1"` vào `LEARNING_KEYS` trong `src/lib/sync/merge.ts` và thêm hàm gộp riêng trong `mergeValues`: với mỗi bộ và mỗi item, **bản có `at` mới hơn thắng** (kể cả `deleted`/`removed`). Không bao giờ làm mất bộ hay thẻ chỉ có ở một bên.
- Thêm test cho hàm gộp trong `src/lib/sync/merge.test.ts` (nếu chưa có file thì tạo): thêm ở hai máy, xóa ở một máy, đổi tên ở hai máy.

## Nút Lưu

Một component dùng chung, ví dụ `src/components/save-button.tsx`:
- Biểu tượng ngôi sao hoặc bookmark, `aria-pressed`, nhãn "Lưu vào bộ thẻ" / "Đã lưu". Bấm: lưu vào bộ "Đã lưu" (hoặc bộ dùng lần trước), hiện thông báo ngắn "Đã lưu vào …  · Đổi bộ". Bấm lại: bỏ lưu.
- "Đổi bộ" mở danh sách bộ (có ô tạo bộ mới) để chọn một hoặc nhiều bộ. Trên điện thoại hiện dạng bottom sheet, trên PC dạng popover. Đóng bằng Esc và bấm ra ngoài.
- Đặt nút ở:
  1. Thẻ từ khi học bộ từ: `src/components/vocab/learn-set.tsx`.
  2. Trang chi tiết từ: `src/app/vocabulary/word/[id]/`.
  3. Mặt sau thẻ ghi nhớ: `src/components/flashcards.tsx` (`Back`), cho cả thẻ từ, quy tắc và lỗi sai.
  4. Bài ngữ pháp: khung quy tắc (`Rule` trong `src/components/grammar/lesson-view.tsx`) và từng lỗi trong `Mistakes`. Thẻ quy tắc lấy từ `lessonCards(lesson)` để khớp id với thẻ ghi nhớ.
  5. Tiếng Hàn: thẻ từ trong `src/components/ko/ko-word-card.tsx` (key `ko-word:<id>`, store `ko:saved:v1`).

## Trang bộ thẻ

- Trang `src/app/flashcards/page.tsx` thêm mục **"Bộ thẻ của tôi"** ở đầu: danh sách bộ (tên, số thẻ), nút "Tạo bộ mới". Khi chưa lưu gì: một dòng hướng dẫn "Bấm ☆ trên từ hoặc quy tắc để lưu vào đây".
- Trang mới `/flashcards/saved/[deck]` (client, đọc store): tên bộ, số thẻ, nút **Ôn bộ này** (dùng component `Flashcards` có sẵn với các snapshot), danh sách thẻ (bỏ lưu từng thẻ), đổi tên, xóa bộ (hỏi xác nhận). Bộ không tồn tại: hiện trạng thái trống, không lỗi.
- Tiếng Hàn: `/ko/flashcards/saved/[deck]` hoặc mục tương đương trong trang từ vựng tiếng Hàn; thẻ tiếng Hàn dùng phông `.ko` và nút nghe tiếng Hàn (`KoSpeakButton`).
- Thêm route nào thì chạy `npx next typegen`.

## Phạm vi và kiểm tra

- Không sửa nội dung trong `src/content/**`, không sửa test có sẵn (được thêm test mới), không thêm thư viện npm.
- Tất cả phải xanh: `npm test` (đã gồm typegen và tsc), `npm run lint`, `npm run build`.
- Chụp màn hình iPhone và PC (sáng và tối) cho: nút lưu trên thẻ từ, bảng chọn bộ, trang "Bộ thẻ của tôi", trang một bộ. Đính kèm trong PR.
- Nhánh `saved-decks`, mở **một Pull Request vào `ccr-2f80a8be-hdts76`**, mô tả các thay đổi và chỗ chưa chắc. Không tự merge.
