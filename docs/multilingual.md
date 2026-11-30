# Multiple languages

## How it is built

- `src/lib/langs.ts` is the registry: code, Vietnamese name, own name, home page, level scale (CEFR or TOPIK), how pronunciation is written (IPA or the spoken form in Hangul), the speech tag, and status (`ready` or `building`).
- **English is the default** and keeps every existing URL at the site root. Old links and saved progress do not change.
- **Every other language lives under `/<code>/`**, for example `/ko`. `langFromPath()` tells which language a page belongs to.
- **Progress is stored per language.** A learning store uses `storageKey(lang, base)`: English keeps `vocab:srs:v1`, Korean uses `ko:vocab:srs:v1`. `src/lib/sync/merge.ts` syncs one set of learning keys per language and merges a prefixed key with the rule of its base key. `prefs:v1` is shared by all languages.
- **Navigation:** `AppNav` picks the menu for the current language (`NAV_BY_LANG`) and shows `LanguageSwitcher`. The app name comes from `appName(lang)` ("Vở tiếng Anh", "Vở tiếng Hàn"); change the brand there.
- **Fonts:** Korean pages load Noto Sans KR (`src/app/ko/layout.tsx`) only on `/ko`. Korean study text uses `lang="ko"` and the `.ko` class.

## Adding a language

1. Add an entry to `LANGS`.
2. Create `src/app/<code>/layout.tsx` (fonts, metadata) and `page.tsx`.
3. Add a menu in `NAV_BY_LANG`.
4. Use `storageKey(lang, …)` for every store the language uses.
5. Write the content briefs for GPT, and list the data sources and licences below.

## Korean: data sources and licences

Checked in November 2026. Check each licence again before importing, and keep the attribution in the app.

| Source | What it gives | Licence | Use |
|---|---|---|---|
| 국립국어원 한국어기초사전 (krdict.korean.go.kr) | About 50,000 learner entries with definitions, examples and pronunciation; translations in 11 languages including Vietnamese; full download as XML or JSON | CC BY-SA 2.0 KR (since 2019-03-11) | Main source for Korean vocabulary. **Share-alike:** Korean data derived from it is published under CC BY-SA 2.0 KR with attribution. App code and English data are not affected. Confirm the download includes the Vietnamese translations. |
| 국립국어원 한국어 학습용 어휘 목록 (2003) | 5,965 words in three grades (982 / 2,111 / 2,872) | KOGL type 1 (attribution) | Ordering words by level |
| Tatoeba | Korean example sentences, some with translations | CC BY 2.0 FR for the text | Extra examples, with attribution. Do not use the audio (licences vary). |
| `es-hangul` (Toss) 2.4.0 | Jamo split and join, choosing particles (은/는, 이/가), initial consonant search | MIT | Hangul lessons, particle exercises, search |
| `korean-pronunciation` 1.0.1 (port of g2pK) | Written Korean to its pronunciation, following the standard pronunciation rules | Apache-2.0 | Show the spoken form, e.g. 합니다 → [함니다]. Test the output and let a reviewer correct it. |
| Noto Sans KR | Hangul font | SIL OFL | Korean pages |

**Do not use:** TOPIK past papers or official TOPIK material, commercial textbooks, krdict audio files (not redistributable as of the last check), datasets derived from Tatoeba with non-commercial terms.

## Korean: speech

- **Speech synthesis:** the English voice (Aura-2) has no Korean. MeloTTS on Workers AI had Korean but was scheduled for deprecation on 2026-11-20. The partner models on Cloudflare (Inworld TTS, MiniMax Speech) are multilingual, but Korean support and price must be tested first. Until then, use the device's Korean voice (iPhone has one).
- **Speech recognition:** Whisper handles Korean.
- Any new model follows `docs/ai-policy.md` (model and limits in `src/lib/ai/policy.ts`).
