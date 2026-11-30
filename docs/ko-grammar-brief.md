# Brief: Korean grammar lessons in the full lesson format

Korean grammar has 32 lessons in 8 units. The first unit is already in the **full format**, the same screens as the English lessons: dialogue, steps, rules, formulas, quick checks, summary and five exercise types. The other 29 lessons still use a **short format**. Your job is to rewrite them in the full format, one unit per pull request.

- Short lessons, the content to rewrite: `src/content/ko/grammar/beginner.ts` (units 1–4) and `src/content/ko/grammar/beginner2.ts` (units 5–8).
- **The model to copy:** `src/content/ko/grammar/full/unit1.ts`. Read it fully before writing.
- Format: `GrammarLesson` in `src/lib/grammar/schema.ts`. The fields named `en` hold **Korean** text.
- Tests: `src/lib/ko/grammar-full.test.ts`.

## Workflow

1. Take the next unit (2, 3, … 8). Create `src/content/ko/grammar/full/unit<N>.ts` exporting `UNIT_<N>: GrammarLesson[]`. Keep the lessons of the unit in the same order.
2. Register it in `src/content/ko/grammar/full/index.ts`.
3. Run `npm test`. The test checks every lesson in the full format.
4. Work on your own branch `ko-grammar-unit-<N>`, open one pull request per unit into `ccr-2f80a8be-hdts76`, and list anything you are unsure of. Do not merge.

## Allowed files

`src/content/ko/grammar/full/unit<N>.ts` and `src/content/ko/grammar/full/index.ts` only. Do not edit `beginner.ts`, `beginner2.ts`, the tests, app code or English content.

## Lesson content

- Keep the lesson's `id` and `title`, and keep every rule and fact of the short lesson. You may add examples and explanations, but never change a rule without saying so in the pull request.
- `level`: `"A1"` for units 1–4 (Sơ cấp 1), `"A2"` for units 5–8 (Sơ cấp 2).
- `summary`: one Vietnamese sentence, 40–160 characters.
- **Dialogue:** 4–8 lines between A and B. At least half the lines mark the grammar point with `[[…]]`. At most 16 words per line. The dialogue is a real everyday situation that uses the lesson's grammar naturally.
- **Sections:** at least two `part`s (steps). Each section has:
  - a `heading`;
  - a `rule`: one Vietnamese sentence, **bold** for the key form;
  - a `formula` when there is a pattern (e.g. `N + 은`);
  - at least two `examples`, each with a `why` in Vietnamese;
  - a `check` ("Thử ngay") in at least one section of every part.
- **Mistakes:** at least 3, preferably 5, of the kind Vietnamese learners actually make.

## Exercises

At least 10, with these minimums:

| Type | At least | Rules |
|---|---|---|
| `choice` | 4 | `prompt` is a Korean sentence with `___`, or a Vietnamese question. Set `optionsLang: "vi"` when the options are Vietnamese. **Vary the position of the right answer** (the test fails if it is always the same). |
| `fill` | 2 | `prompt` with exactly one `___`; the answer is short (a particle or an ending); `hint` in Vietnamese; list every accepted answer in `answers`. |
| `order` | 2 | At least 3 phrases. Each phrase is a whole constituent (`제 친구는`, not `제` + `친구는` if they cannot be separated). The last phrase is the predicate and ends with `.`, `?` or `!`. List other natural orders in `alternatives`. |
| `fix` | 1 | Answers are checked **ignoring spaces and punctuation**, so the error must be in the letters (a wrong particle or ending), never only in spacing or punctuation. |
| `translate` | 1 | Vietnamese sentence; list every natural answer in `answers` (e.g. with and without 저는, 해요 and 합니다 when both fit). |

**Particle checks:** when a `choice` or `fill` asks for a particle or ending that depends on the final consonant (은/는, 이/가, 을/를, 과/와, 이에요/예요, 이었어요/였어요, 이고/고, 이지만/지만), the test checks the answer against the syllable before `___`. Write `___` directly after the noun, with no space.

## Korean and Vietnamese quality

1. Natural, everyday Korean; correct spacing (띄어쓰기). Use the polite 해요 style unless the lesson teaches another style (입니다, 반말, honorifics).
2. Only grammar and vocabulary at or below the lesson's level. Do not use grammar from later lessons in examples, unless the lesson needs it.
3. Do not put the number 이 (two) right before a noun in examples, since it reads as 이 (this). Use another number.
4. Vietnamese translations are natural, not word for word.
5. Write all sentences yourself; do not copy textbooks or TOPIK papers.
