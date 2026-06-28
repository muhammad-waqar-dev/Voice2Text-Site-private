# 09 — Supported Languages

> The languages Voice2Text supports, and which model best handles each. The **default engine = Whisper (99 languages)**; specialist models add depth for Chinese, Japanese, and Chinese dialects. The orchestrator routes by language (see [08-multi-model-orchestration.md](08-multi-model-orchestration.md)).

**Coverage at a glance:** **~100 languages** (Whisper 99 + Cantonese), **+22 Chinese dialects** via Qwen3-ASR, with **1000+** possible later via Meta MMS.

---

## ⭐ Tier 1 — First-class (specialist models + priority testing)

| Language | Native | Code | Best models |
|---|---|---|---|
| English | English | `en` | Whisper, Parakeet, Granite, Voxtral |
| Chinese (Mandarin) | 中文 / 普通话 | `zh` | **SenseVoice**, **Paraformer**, Qwen3-ASR, Whisper large-v3 |
| Chinese (Cantonese) | 粵語 | `yue` | **SenseVoice**, Whisper large-v3 |
| Japanese | 日本語 | `ja` | **Kotoba-Whisper**, **ReazonSpeech**, SenseVoice, Whisper |
| Korean | 한국어 | `ko` | SenseVoice, Whisper |

> Plus **22 Chinese dialects** recognized by **Qwen3-ASR** (e.g., Sichuanese, Cantonese, Shanghainese, Hokkien…).

---

## 🌍 Tier 2 — Major languages (high accuracy via Whisper / Qwen3-ASR)

| Language | Native | Code | | Language | Native | Code |
|---|---|---|---|---|---|---|
| Spanish | Español | `es` | | Hindi | हिन्दी | `hi` |
| French | Français | `fr` | | Urdu | اردو | `ur` |
| German | Deutsch | `de` | | Bengali | বাংলা | `bn` |
| Portuguese | Português | `pt` | | Arabic | العربية | `ar` |
| Italian | Italiano | `it` | | Persian | فارسی | `fa` |
| Dutch | Nederlands | `nl` | | Turkish | Türkçe | `tr` |
| Russian | Русский | `ru` | | Vietnamese | Tiếng Việt | `vi` |
| Polish | Polski | `pl` | | Indonesian | Bahasa Indonesia | `id` |
| Ukrainian | Українська | `uk` | | Thai | ไทย | `th` |
| Swedish | Svenska | `sv` | | Malay | Bahasa Melayu | `ms` |
| Greek | Ελληνικά | `el` | | Tagalog | Tagalog | `tl` |
| Czech | Čeština | `cs` | | Tamil | தமிழ் | `ta` |
| Romanian | Română | `ro` | | Telugu | తెలుగు | `te` |
| Hungarian | Magyar | `hu` | | Hebrew | עברית | `he` |

---

## 🗂️ Full supported list (Whisper 99 + Cantonese)

`en` English · `zh` Chinese · `yue` Cantonese · `de` German · `es` Spanish · `ru` Russian · `ko` Korean · `fr` French · `ja` Japanese · `pt` Portuguese · `tr` Turkish · `pl` Polish · `ca` Catalan · `nl` Dutch · `ar` Arabic · `sv` Swedish · `it` Italian · `id` Indonesian · `hi` Hindi · `fi` Finnish · `vi` Vietnamese · `he` Hebrew · `uk` Ukrainian · `el` Greek · `ms` Malay · `cs` Czech · `ro` Romanian · `da` Danish · `hu` Hungarian · `ta` Tamil · `no` Norwegian · `th` Thai · `ur` Urdu · `hr` Croatian · `bg` Bulgarian · `lt` Lithuanian · `la` Latin · `mi` Maori · `ml` Malayalam · `cy` Welsh · `sk` Slovak · `te` Telugu · `fa` Persian · `lv` Latvian · `bn` Bengali · `sr` Serbian · `az` Azerbaijani · `sl` Slovenian · `kn` Kannada · `et` Estonian · `mk` Macedonian · `br` Breton · `eu` Basque · `is` Icelandic · `hy` Armenian · `ne` Nepali · `mn` Mongolian · `bs` Bosnian · `kk` Kazakh · `sq` Albanian · `sw` Swahili · `gl` Galician · `mr` Marathi · `pa` Punjabi · `si` Sinhala · `km` Khmer · `sn` Shona · `yo` Yoruba · `so` Somali · `af` Afrikaans · `oc` Occitan · `ka` Georgian · `be` Belarusian · `tg` Tajik · `sd` Sindhi · `gu` Gujarati · `am` Amharic · `yi` Yiddish · `lo` Lao · `uz` Uzbek · `fo` Faroese · `ht` Haitian Creole · `ps` Pashto · `tk` Turkmen · `nn` Norwegian Nynorsk · `mt` Maltese · `sa` Sanskrit · `lb` Luxembourgish · `my` Burmese · `bo` Tibetan · `tl` Tagalog · `mg` Malagasy · `as` Assamese · `tt` Tatar · `haw` Hawaiian · `ln` Lingala · `ha` Hausa · `ba` Bashkir · `jw` Javanese · `su` Sundanese

---

## 🔀 Default language → model routing (recommended)

| Selected language | Primary | Fallback chain |
|---|---|---|
| `zh` (Mandarin) | SenseVoice | Paraformer → Qwen3-ASR → Whisper large-v3 |
| `yue` (Cantonese) | SenseVoice | Whisper large-v3 |
| `ja` (Japanese) | Kotoba-Whisper | SenseVoice → Whisper large-v3 |
| `ko` (Korean) | SenseVoice | Whisper large-v3 |
| `en` (English) | Whisper large-v3-turbo | Parakeet → Groq Whisper |
| any other / `auto` | Whisper large-v3 | Qwen3-ASR → Groq Whisper |

> **Auto-detect** is the default: Whisper detects the language from the first 30 s, then the orchestrator can re-route to a specialist.

---

## 📌 Notes / caveats

- **Accuracy varies by language.** Tier 1–2 are strong; the long-tail (e.g., Maori, Lingala, Bashkir) works but with higher word-error rates and less testing.
- **Launch scope:** ship Tier 1 + Tier 2 first (the highest-demand languages incl. CN/JP), then expose the full 99 as "supported (beta)".
- **More than 99?** Meta **MMS** can add **1000+** languages later, but it's heavier and some checkpoints are non-commercial — see licensing in [02-stt-models-comparison.md](02-stt-models-comparison.md).
- **Translation** (e.g., JP→EN) is separate from transcription — Whisper's translate mode / SeamlessM4T handle it.

> Data current ≈ June 2026. Whisper's official 99-language list is the canonical supported set; verify newer model language coverage from their model cards before launch.
