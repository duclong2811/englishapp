<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Vocabulary content

When asked to write grammar lessons, follow `docs/grammar-brief.md` exactly.

Any change that calls an AI model (new feature, model, prompt or limit) must follow `docs/ai-policy.md`; models and limits live in `src/lib/ai/policy.ts`, never hard-coded in routes.

When asked to write vocabulary (B1 and above), follow `docs/vocab-brief.md` exactly: one batch of 100 words per file from `npm run vocab:next -- <LEVEL> 100`, register the file in `src/content/vocab/vi/index.ts`, keep `npm test` green, work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`. Do not edit A1/A2 content, `words.json`, tests or app code.

When asked to add pictures to vocabulary words, follow `docs/word-image-brief.md` exactly: edit only `src/content/vocab/word-images.json` and add SVGs to `public/word-images/` with `npm run images -- fetch`.

When asked to write Cẩm nang guides (tips, grammar comparisons, IELTS skills), follow `docs/guide-brief.md` exactly: edit only `src/content/guides/<id>.json` and `src/content/guides/index.ts`.

When asked to write Korean vocabulary, follow `docs/ko-vocab-brief.md` exactly: one batch of 100 words per file from `npm run ko:vocab:next -- <A|B|C> 100`, register it in `src/content/ko/vocab/vi/index.ts`, keep `npm test` green, work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`. Do not edit `base.json`, `hanja.json`, tests, tools or app code.

When asked to place Korean vocabulary into topics, follow `docs/ko-topics-brief.md` exactly: edit only `src/content/ko/vocab/topics-a.json`, keep `npm test` green, work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`.

When asked to write or fix Korean grammar lessons, follow `docs/ko-grammar-brief.md` exactly: one unit per pull request in `src/content/ko/grammar/full/unit<N>.ts`, registered in `src/content/ko/grammar/index.ts`; keep `npm test` green and do not edit tests or app code.

When asked to build saved flashcard decks ("Bộ thẻ của tôi"), follow `docs/saved-decks-brief.md` exactly.

When asked to build or write the beginner course ("Bắt đầu từ số 0"), follow `docs/foundation-brief.md` exactly.

When asked to build the study streak, reminders, push notifications or the "Lướt từ" swipe screen, follow `docs/habit-brief.md` exactly.

When asked to add sign-in with Google, follow `docs/google-login-brief.md` exactly.

When asked to write Tra câu phrases ("Tra câu", `/cau`), follow `docs/phrases-brief.md` exactly: one batch of 100 phrases per file in `src/content/phrases/vi/`, registered in `src/content/phrases/vi/index.ts`; keep `npm test` green, work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`.

When asked to upgrade lessons or guides to the textbook-page standard, follow `docs/page-standard.md` exactly (with the grammar or guide brief for everything else).
