# Korean source data

## nikl-2003.tsv

국립국어원 「한국어 학습용 어휘 목록」 (Korean learner vocabulary list), May 2003: 5,965 words with a frequency rank, part of speech, Chinese characters or a note, and a level (A = beginner, B = intermediate, C = advanced).

- Publisher: 국립국어원 (National Institute of Korean Language), https://www.korean.go.kr/front_eng/down/down_02V.do?etc_seq=70
- Licence: 공공누리 (KOGL) Type 1: any use, including commercial, with attribution to 국립국어원.
- Original file: `한국어 학습용 어휘 목록.txt`, CP949, SHA-256 `3b49681f05d6a7490c13da2a2847e433effdf65da409fd295792d6ee33685064`. The proxy here blocks korean.go.kr, so the copy was taken from a public mirror and matched against that checksum.
- Changes: converted to UTF-8 and LF line endings. Content unchanged.

Columns: 순위 (rank), 단어 (word, homographs numbered, e.g. 가구03), 품사 (part of speech), 풀이 (Chinese characters, or a note telling homographs apart), 등급 (level).

Part-of-speech codes: 명 noun, 동 verb, 형 adjective, 부 adverb, 대 pronoun, 수 numeral, 관 determiner, 감 interjection, 의 bound noun, 보 auxiliary verb or adjective, 고 proper noun, 불 contracted form.

## hanja.json (in src/content/ko/vocab)

Readings of the Chinese characters used in the list: Hán Việt (`kVietnamese`) and Hangul (`kHangul`) from the Unicode Han Database (Unihan), via the `cjk-unihan` npm package (MIT). Unicode data licence: https://www.unicode.org/license.txt. The Hán Việt field is incomplete and sometimes lists extra readings, so tests use it only to reject a reading it clearly does not contain.
