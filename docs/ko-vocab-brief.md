# Brief: writing Korean vocabulary for Vietnamese learners

The word list is fixed. It is 국립국어원 「한국어 학습용 어휘 목록」 (2003): 5,858 words in three grades, in `src/content/ko/vocab/base.json`. Grade A has 925 beginner words, B has 2,079 intermediate words and C has 2,854 advanced words. Your job is to write, for each word, the Vietnamese meanings, the Hán Việt reading, the pronunciation when it differs from the spelling, and one or two example sentences.

## Workflow

1. Run `npm run ko:vocab:next -- A 100`. It prints the next 100 unwritten words of grade A in frequency order, and the file name to create, e.g. `src/content/ko/vocab/vi/a-001.json`.
2. Write that file with exactly those words, in that order.
3. Register it in `src/content/ko/vocab/vi/index.ts` (import + list entry, in order).
4. Run `npm test`. Fix every problem the Korean vocabulary test reports.
5. Work on your own branch and open a pull request into `ccr-2f80a8be-hdts76`. One batch per pull request. List in the description any word you are unsure about.

## Allowed files

- `src/content/ko/vocab/vi/<grade>-<nnn>.json` (new batches)
- `src/content/ko/vocab/vi/index.ts`
- `src/content/ko/vocab/hanviet-extra.json`, only when the test rejects a Hán Việt reading you are sure is correct. Add the character and the reading, and explain it in the pull request.

Do not edit `base.json`, `hanja.json`, the tests, the tools or app code. Do not edit any English content.

## File format

```json
{
  "grade": "A",
  "batch": 1,
  "entries": [
    {
      "id": "감사하다",
      "meanings": [{ "pos": "adjective", "vi": "biết ơn, cảm ơn" }],
      "hanViet": "cảm tạ",
      "examples": [{ "ko": "도와주셔서 감사합니다.", "vi": "Cảm ơn anh đã giúp đỡ." }]
    },
    {
      "id": "음악",
      "meanings": [{ "pos": "noun", "vi": "âm nhạc" }],
      "spoken": "으막",
      "hanViet": "âm nhạc",
      "examples": [{ "ko": "저는 음악을 자주 들어요.", "vi": "Tôi hay nghe nhạc." }]
    },
    {
      "id": "개-03",
      "meanings": [{ "pos": "noun", "vi": "con chó" }],
      "examples": [{ "ko": "우리 집에 개가 한 마리 있어요.", "vi": "Nhà tôi có một con chó." }]
    }
  ]
}
```

| Field | Rule |
|---|---|
| `id` | Exactly as printed by the tool. Homographs carry a number (`개-03` is the dog, `개-10` is the counter 個); use the `note` and `hanja` from the tool to pick the right sense. |
| `meanings` | 1–3 senses, most common first. `pos` must be one of the parts of speech the tool lists for that word. `vi` is short, natural Vietnamese (2–6 words), several near-synonyms separated by commas. |
| `hanViet` | **Required when the tool shows `hanja`, forbidden otherwise.** One Hán Việt syllable per Chinese character, in order, lower case (家族 → `gia tộc`, 感謝- → `cảm tạ`). Ignore Latin parts (golf場 → `trường`). |
| `spoken` | Only when the standard pronunciation (표준 발음법) differs from the spelling: 음악 → `으막`, 학교 → `학꾜`, 국물 → `궁물`. Same number of syllables, Hangul only. Leave it out when the word is read as written. If you are not sure, leave it out. |
| `examples` | 1–2 sentences. See below. |
| `note` | Optional, Vietnamese, one sentence: honorific form (먹다 → 드시다), register, a common mistake by Vietnamese learners. |

## Example sentences

1. **Natural, everyday Korean** that a Korean would actually say. Write your own sentences; do not copy dictionaries, textbooks or TOPIK papers.
2. **Polite style 해요체** (–아요/어요, –예요/이에요) for grade A and B. Use 합니다체 only when the word is formal by nature (감사합니다). Grade C may use written style when the word belongs to it.
3. **Short and simple:** grade A at most about 8 words, using only common words; B at most about 12; C at most about 16.
4. The sentence must contain the word (conjugated is fine for verbs and adjectives: 하다 → 해요).
5. Spacing (띄어쓰기) must be correct. End with `.`, `?` or `!`.
6. The Vietnamese translation is natural Vietnamese, not word for word, and ends with punctuation.
7. Particles must be right: 은/는, 이/가, 을/를 change with the final consonant.
8. **Match the register of the word.** Words that are informal by nature (나, 너, 걔, 얘, 야) take a casual 반말 sentence (나는 먼저 갈게.), never 해요체: "나는 … 가요" mixes two levels and sounds wrong. Honorific words (계시다, 드시다, 어머니) take an honorific sentence.
9. **Conjunctions and linking adverbs** (그리고, 그래서, 그러나, 하지만, 그런데) need the sentence they link from: write two short sentences (비가 와요. 그래서 집에 있어요.).

## Quality

- Prefer leaving a field out to guessing (`spoken`, `note`).
- Proper nouns (경복궁, 서울): meaning in Vietnamese ("cung Gyeongbok", "Seoul"), with hanViet when hanja is given.
- Contractions (`contraction`, e.g. 걔 = 그 아이): give the meaning and say in `note` what it is short for.
