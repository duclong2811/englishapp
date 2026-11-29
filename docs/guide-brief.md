# Brief: writing Cẩm nang guides

Cẩm nang (`/guides`) holds short reading guides for Vietnamese learners. Each guide is one JSON file in `src/content/guides/`. Read 2–3 existing guides before writing; match their tone and length.

## Allowed files

- New files `src/content/guides/<id>.json`
- `src/content/guides/index.ts`: add the import and the list entry, keeping alphabetical order

Do not edit any other file: no app code, tests, grammar, vocabulary, illustrations or other guides. Work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`. `npm test` must pass.

## Format

The schema is in `src/lib/guides/schema.ts`; the test is in `src/lib/guides/guides.test.ts`.

| Field | Rule |
|---|---|
| `id` | kebab-case and the same as the file name, e.g. `ielts-reading-tfng` |
| `category` | `grammar`, `words`, `mistakes`, `study` or `ielts` |
| `title` | Vietnamese, 5–90 characters, phrased as a question or promise ("Make hay do?") |
| `summary` | Vietnamese, 30–200 characters, saying what the learner will be able to do |
| `levels` | the CEFR levels the guide is written for, lowest to highest, no gaps, e.g. `["B1","B2"]`. **Required: this tells the learner who the guide is for.** |
| `band` | IELTS guides only, required there: the band range it targets, e.g. `"5.0–6.5"` |
| `minutes` | honest reading time, 1–30 |
| `sections` | at least 2. Each has a `heading` plus any of: `body` (paragraphs), `points` (bullets), `table` (`head` plus `rows`, every row the same length as `head`), `examples` (`en`, `vi`, optional `note`), `tip` |
| `quiz` | 3–8 questions: `prompt`, 2–4 unique `options`, `answer` (0-based index), `explain` (one Vietnamese sentence on why) |
| `related` | grammar lesson ids that exist in `src/content/grammar/syllabus.ts`; leave it `[]` if none fit |

In `body`, `points`, table cells and `tip`, write `**bold**` for key words, `*English*` for English words or phrases inside Vietnamese text, and a backtick pair around an IPA transcription (for example `` `/hoʊˈtel/` ``). Always explain IPA in words too.

## Content rules

1. **Explanations are in Vietnamese; examples are in natural English.** Every example has a Vietnamese translation.
2. **Fit the level.** Example sentences must use grammar and vocabulary at or below the guide's highest level. An A2 guide must not use B2 words.
3. **Mark the level clearly.** If part of a guide is harder than the rest, say so in the heading, e.g. "Nâng cao (B2)".
4. **Spread out the quiz answers.** The right answer must not sit in the same position in every question (the test checks this). Wrong options must be plausible mistakes a Vietnamese learner would actually make.
5. **Be accurate.** If you are not certain a rule is true, leave it out. Do not invent statistics.
6. **Keep it short.** Aim for 3–5 sections, a quiz of about 4 questions, and 3–7 minutes of reading.

## IELTS guides: extra rules

- **Write all content yourself.** Do not copy or closely paraphrase questions, passages, recordings, band descriptors or model answers from Cambridge, IDP, the British Council or any test-prep book or website. Write your own prompts and examples in the same style.
- Describe the test format only in general terms: sections, timing, question types, word counts.
- Do not promise a band score. Phrase it as "giúp bạn hướng tới band …".
- `band` is the range the guide helps with, not a guarantee.
- The page already shows a "không phải tài liệu chính thức" (not official material) notice. Do not add another.

## Wanted next

Write the guides one batch at a time, in order. One batch is one pull request of 6 guides. Skip any id that already exists in `src/content/guides/`. For grammar guides, fill `related` with the matching lesson ids from `src/content/grammar/syllabus.ts`.

| Batch | id | category | levels | band |
|---|---|---|---|---|
| 1 | `ielts-listening-overview` | ielts | B1–B2 | 4.5–6.5 |
| 1 | `ielts-listening-form-completion` | ielts | B1–B2 | 5.0–6.5 |
| 1 | `ielts-reading-skimming-scanning` | ielts | B1–C1 | 5.0–7.0 |
| 1 | `ielts-reading-tfng` | ielts | B2–C1 | 5.5–7.5 |
| 1 | `ielts-reading-matching-headings` | ielts | B2–C1 | 6.0–7.5 |
| 1 | `ielts-writing-task-1-charts` | ielts | B2–C1 | 5.5–7.5 |
| 2 | `ielts-speaking-part-1` | ielts | B1–B2 | 5.0–6.5 |
| 2 | `ielts-speaking-part-3` | ielts | B2–C1 | 6.0–7.5 |
| 2 | `ielts-pronunciation-vietnamese` | ielts | B1–C1 | 5.0–7.0 |
| 2 | `ielts-study-plan` | ielts | B1–C1 | 4.5–7.0 |
| 2 | `ielts-writing-task-1-process-map` | ielts | B2–C1 | 6.0–7.5 |
| 2 | `ielts-writing-task-2-question-types` | ielts | B2–C1 | 5.5–7.5 |
| 3 | `some-vs-any` | grammar | A1–A2 | none |
| 3 | `much-many-a-lot` | grammar | A1–A2 | none |
| 3 | `a-an-the` | grammar | A1–B1 | none |
| 3 | `present-simple-vs-continuous` | grammar | A1–A2 | none |
| 3 | `since-vs-for` | grammar | A2–B1 | none |
| 3 | `comparatives-superlatives` | grammar | A2 | none |
| 4 | `past-simple-vs-continuous` | grammar | A2–B1 | none |
| 4 | `must-have-to-should` | grammar | A2–B1 | none |
| 4 | `if-types-compared` | grammar | B1–B2 | none |
| 4 | `gerund-vs-infinitive` | grammar | B1–B2 | none |
| 4 | `who-which-that` | grammar | B1 | none |
| 4 | `passive-when-to-use` | grammar | B1–B2 | none |
| 5 | `look-see-watch` | words | A1–A2 | none |
| 5 | `hear-vs-listen` | words | A1–A2 | none |
| 5 | `borrow-vs-lend` | words | A2 | none |
| 5 | `fun-vs-funny` | words | A2 | none |
| 5 | `bored-vs-boring` | words | A2–B1 | none |
| 5 | `remember-vs-remind` | words | A2–B1 | none |
| 6 | `other-another-others` | words | A2–B1 | none |
| 6 | `rise-vs-raise` | words | B1–B2 | none |
| 6 | `sensitive-vs-sensible` | words | B1–B2 | none |
| 6 | `affect-vs-effect` | words | B2 | none |
| 6 | `economic-vs-economical` | words | B2–C1 | none |
| 6 | `reported-speech-tenses` | grammar | B1–B2 | none |
| 7 | `final-sounds` | mistakes | A1–B2 | none |
| 7 | `th-sounds` | mistakes | A1–B1 | none |
| 7 | `s-endings` | mistakes | A1–A2 | none |
| 7 | `word-stress` | mistakes | A2–B2 | none |
| 7 | `literal-translation` | mistakes | A2–B2 | none |
| 7 | `question-intonation` | mistakes | A2–B1 | none |
| 8 | `learn-with-shadowing` | study | A2–C1 | none |
| 8 | `learn-collocations` | study | A2–C1 | none |
| 8 | `learn-with-films` | study | B1–C2 | none |
| 8 | `keep-an-english-journal` | study | A2–C1 | none |
| 8 | `record-yourself-speaking` | study | A2–C1 | none |
| 8 | `intermediate-plateau` | study | B1–C1 | none |
| 9 | `wish-vs-if-only` | grammar | B2–C1 | none |
| 9 | `inversion-when-to-use` | grammar | C1–C2 | none |
| 9 | `ielts-listening-maps-diagrams` | ielts | B1–B2 | 5.0–6.5 |
| 9 | `ielts-reading-time-management` | ielts | B1–C1 | 5.0–7.0 |
| 9 | `ielts-paraphrasing` | ielts | B2–C1 | 6.0–7.5 |
| 9 | `ielts-common-vietnamese-mistakes` | ielts | B1–C1 | 5.0–7.0 |
