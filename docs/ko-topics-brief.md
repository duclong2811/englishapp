# Brief: Korean vocabulary topics

The Korean vocabulary is learned by topic, like the English vocabulary: a learner opens "Đồ ăn" and learns its words in sets of about ten. Your job is to place every grade A word (925 words) into topics.

- File: `src/content/ko/vocab/topics-a.json`. Keep `about`; fill `topics`.
- Words to place: `npm run ko:topics:left -- A` prints every grade A word that is not in a topic yet (id, word, part of speech, Vietnamese meaning). Run it again as you go; finish when it prints nothing.
- Example of the format: `src/content/vocab/topics-a2.json` (English A2 topics).
- Test: `src/lib/ko/topics.test.ts`.

## Format

```json
{"id": "ko-a-food", "title": "Đồ ăn và thức uống", "description": "Món ăn, đồ uống và bữa ăn hằng ngày.", "words": ["밥", "물", "먹다-02", "마시다"]}
```

- `id`: `ko-a-` plus a short English slug (lowercase letters, digits, hyphens). Unique.
- `title`: Vietnamese, at most 40 characters. Unique.
- `description`: one Vietnamese sentence, at most 90 characters.
- `words`: word **ids exactly as in `base.json`**, including the number suffix of homonyms (`먹다-02`, `말-01`, `이-05`). Never the bare word when the id has a suffix.

## Rules

1. **Every grade A word is in exactly one topic.** No word left out, none twice.
2. **8–40 words per topic**, preferably 15–30. About 35–50 topics in all.
3. **Order of topics** is the order of learning: start with what a beginner needs first (greetings and people, numbers, time, food, places, daily activities), then the rest.
4. **Order within a topic** is the order of learning: common and concrete words first, related words next to each other (사다 next to 팔다, 크다 next to 작다). The app cuts each topic into sets of about ten in this order.
5. **Choose the topic by the word's main meaning**, the first meaning in its entry. When a word fits two topics, choose the one where a learner would look for it.
6. **Words without a concrete topic** still need a home. Make topics for them rather than scattering them:
   - pronouns and question words (나, 우리, 무엇, 어디, 언제);
   - numbers and counters (하나, 일-05 "một", 개-10 "cái", 명, 번; note that 일-01 is "việc" and 개-03 is "con chó");
   - grammar words: bound nouns, auxiliaries, determiners (것, 수-02, 때문, 않다, 그-01);
   - linking words and adverbs of degree or frequency (그리고, 그런데, 아주, 자주, 다시);
   - feelings and descriptions (좋다, 싫다, 크다, 많다);
   - proper nouns (한국, 서울, 미국) can go in a topic about countries and places.
7. Split a theme that is too big (for example "Gia đình" and "Con người" rather than one topic of 60 words), and merge themes that are too small.

## Allowed files

`src/content/ko/vocab/topics-a.json` only. Do not edit the word entries, `base.json`, tests, tools or app code. The owner adds the pictures for the topics.

## Workflow

Work on your own branch `ko-topics-a`, run `npm test`, open one pull request into `ccr-2f80a8be-hdts76` with the list of topics (title and word count) in the description, and list anything you are unsure of. Do not merge.
