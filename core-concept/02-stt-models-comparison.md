# 02 — Voice-to-Text (ASR/STT) Models & Tools — Full Comparison

> The complete catalog of **free / open-source** speech-to-text options, with the columns you asked for:
> **limitation · size · quota · window size · sample rate · parameters · language support · speed · accuracy · credit-card requirement.**
>
> ⚠️ Numbers are accurate as of **June 2026** from public docs/benchmarks (see [06-sources-references.md](06-sources-references.md)). Free-tier quotas change often — re-check before launch.

Legend: ✅ = no credit card needed to start · 💳 = credit card required · ⭐ = top pick for this project

> 🖥️ **For a polished, filterable browser view of all this, open [`models-comparison.html`](models-comparison.html)** (search box + category chips: Frontier / Multilingual / Edge / CN-JP / Free-hosted). This markdown is the text mirror.

---

## A0. 🆕 Frontier open-source audio models (2025–2026) — the latest wave

> These are recent **open-source / open-weights** models (run free, no credit card when self-hosted). The field moves weekly — these were current as of **June 2026**.

| Model | By · date | Type | Params | Languages | Window | Speed / latency | Accuracy | Limitation | License |
|---|---|---|---|---|---|---|---|---|---|
| ⭐ **VibeVoice-ASR** | Microsoft · Jan 2026 | Long-form ASR (structured: who/when/what) | ~1.5B class (7.5 Hz tokenizer) | **50+** incl. CN/JP | **Up to 60 min single-pass** 🏆 (no chunking) | Efficient; batch long-form | High; built-in diarization + timestamps | New tooling; GPU for speed; not sub-second live | Open (MIT) |
| ⭐ **Qwen3-ASR** (1.7B / 0.6B) | Alibaba Qwen · Jan 2026 | ASR + forced-aligner | 1.7B / 0.6B | **52 langs + 22 Chinese dialects**, JP | Dynamic 1–8 s (streaming + offline) | 🚀 0.6B ≈ 2000 s audio/s; **TTFT ~92 ms** | High multilingual | Best speed needs GPU; new ecosystem | Open (Apache-2.0) |
| ⭐ **Voxtral** (Mini 3B / Small 24B / Realtime) | Mistral · Jul 2025 → Feb 2026 | ASR + translate + QA + summarize | 3B / 24B | Many (V2 = 13 w/ diarization) | Long-form | **Realtime sub-200 ms**; Mini = edge | 🏆 Small = most accurate open-weights (**2.9% AA-WER**) | Small (24B) heavy; CN/JP not its focus | Open (Apache-2.0) |
| **Kimi-Audio-7B-Instruct** | Moonshot · Apr 2025 | Audio foundation (ASR+QA+TTS+dialogue) | 7B (Qwen2.5-7B + Whisper) | Multilingual, **CN strong**, JP | Standard | Moderate (GPU) | Leading OSS ASR benchmarks (13M hrs) | Heavy 7B; not edge | Open weights + code |
| **GLM-4-Voice-9B** | Zhipu (z.ai) · Oct 2024 | End-to-end speech LLM (voice chat) | 9B (12.5 Hz tokenizer) | **CN + EN** only | Conversational | Streaming decoder, low-latency dialogue | Good (chatbot-oriented) | Not pure transcription; CN+EN only | Code Apache-2.0; weights = GLM license |
| **Qwen3-Omni-30B-A3B** | Alibaba Qwen · 2026 | Omni LLM (text+audio+image+video) | 30B MoE (~3B active) | Multilingual, CN/JP | Long multimodal | Real-time speech | Very high (frontier) | Overkill for pure STT; big GPU | Open (Apache-2.0) |

**On the models you named:**
- **VibeVoice** is *primarily a TTS (text-to-speech) family*, **but** Microsoft open-sourced a **VibeVoice-ASR** variant (Jan 2026) that *is* speech-to-text — that's the one above. ✅
- **Kimi** → use **Kimi-Audio** (the audio model). Kimi K2.x are text/coding LLMs, not STT.
- **GLM** → use **GLM-4-Voice** for speech; it's more a voice *chatbot* than a plain transcriber.
- Also worth knowing: **Qwen3-ASR** (best new pick for Chinese + multilingual + streaming) and **Voxtral** (most accurate open-weights).

---

## A. Quick decision matrix

| If you want… | Use | Why |
|---|---|---|
| Fastest free cloud MVP, no servers | ⭐ **Groq Whisper API** ✅ | Generous free tier, runs Whisper large-v3, very fast |
| Most free credits to burn | **Deepgram** ✅ ($200) / **AssemblyAI** ✅ ($50) | Big trial credits, extra features (diarization, etc.) |
| 100% offline, multilingual, free forever | ⭐ **Whisper** via `faster-whisper` | 99+ languages incl. CN/JP, self-host, no quota |
| Lightweight on-device / mobile / streaming | ⭐ **Vosk** / **Moonshine** | 50 MB models, runs on phones & Raspberry Pi |
| Real-time English, lowest latency | **NVIDIA Parakeet TDT** | RTFx > 2000, blazing fast |
| Best raw English accuracy | **NVIDIA Canary-Qwen 2.5B** / **IBM Granite Speech** | Top of Open ASR Leaderboard |
| Best **Chinese** | ⭐ **SenseVoice** / **Paraformer** (FunASR) | Mandarin-tuned, 15× faster than Whisper |
| Best **Japanese** | ⭐ **Kotoba-Whisper** / **ReazonSpeech** / SenseVoice | Japanese-specialized |
| Browser-only zero-setup demo | **Web Speech API** ✅ | Built into Chrome/Edge, free, no key |
| 1000+ rare languages | **Meta MMS** | Massively multilingual |
| Speech **translation** (not just transcription) | **SeamlessM4T** / Whisper (translate mode) | ASR + translate in one model |

---

## B. FREE CLOUD APIs (hosted — you call an endpoint)

These need **internet** and an **API key**. Best for getting started fast without a GPU.

| Model / Service | Free quota | Credit card? | Window / chunk | Sample rate | Languages | Speed | Accuracy | Limitations |
|---|---|---|---|---|---|---|---|---|
| ⭐ **Groq — Whisper large-v3 / large-v3-turbo** | **Free tier:** ~**2,000 requests/day**, **7,200 audio-sec/hour** (~2 h audio per clock hour) | ✅ No card to start | File-based (chunks internally, 30 s frames) | 16 kHz mono | 99+ (incl. CN/JP) | 🚀 Very fast (LPU inference, ~200–300× RTF) | High (Whisper large-v3 quality) | Batch only (no true live streaming); per-file size cap (~25 MB / ~free-tier limits) |
| **Deepgram — Nova-3** | **$200 free credits** (~46,000+ min ≈ 766 h) | ✅ No card to start | Streaming + batch | 8–48 kHz | 30+ | 🚀 Fast, real-time streaming | High | Credits expire; best models cost more $/min after |
| **AssemblyAI — Universal/Slam** | **$50 free credits** | ✅ No card to start | Streaming + batch | 8–48 kHz | 99+ | Fast | High | Credits run out (~330 h at base rate); paid after |
| **OpenAI Whisper / gpt-4o-transcribe API** | ❌ **No free tier** ($0.006/min Whisper) | 💳 Required | 30 s internal | 16 kHz | 99+ | Fast (managed) | High | Pay from minute 1; 25 MB file limit |
| **Google Cloud Speech-to-Text** | **60 min/month free** | 💳 Required (GCP) | Streaming + batch (≤ 480 min batch) | 16 kHz preferred | 125+ | Fast | High | Card required; $0.024/min standard after free tier |
| **Azure AI Speech (F0 tier)** | **F0: 5 audio-hours/month free** | 💳 Required (Azure acct) | Streaming + batch | 16 kHz | 100+ | Fast | High | Card on account; $0.017/min standard (S0) after |
| **Hugging Face Inference (Serverless)** | Small free monthly credits / rate-limited | ✅ No card to start | Model-dependent (Whisper = 30 s) | 16 kHz | Model-dependent | Cold starts; variable | Model-dependent | Tight free limits, cold-start latency; better for testing than prod |

> **Takeaway:** For a free MVP with no card, **Groq** (best speed + generous quota) and **Deepgram/AssemblyAI** (most credits + features) are the go-to. Avoid OpenAI/Google/Azure for a *strictly* card-free build.

---

## C. OPEN-SOURCE / SELF-HOSTED MODELS (run them yourself — free forever, no quota)

No quota, no card, full privacy — but **you** provide the compute (CPU/GPU). All Apache-2.0 / MIT / similar unless noted.

### C.1 Whisper family (OpenAI) — the multilingual workhorse ✅⭐

- **License:** MIT · **Languages:** **99+** (strong CN & JP) · **Window:** **30 s** sliding · **Sample rate:** **16 kHz mono** · **Modes:** batch (streaming via add-ons like WhisperX) · **Also does:** translation to English.

| Variant | Params | Disk size | RAM/VRAM (approx) | Rel. speed | Accuracy | Notes / limitation |
|---|---|---|---|---|---|---|
| `tiny` | 39 M | ~75 MB | ~1 GB | ~10× large | Low | Fast, noisy results; good for keyword/commands |
| `base` | 74 M | ~142 MB | ~1 GB | ~7× large | Low-Med | Good on-device baseline |
| `small` | 244 M | ~466 MB | ~2 GB | ~4× large | Medium | Best size/quality balance for CPU |
| `medium` | 769 M | ~1.5 GB | ~5 GB | ~2× large | Good | Solid multilingual |
| `large-v3` | 1.55 B | ~3 GB | ~10 GB VRAM (orig) / ~3.9 GB w/ whisper.cpp | 1× | **Best** | Heavy; best CN/JP accuracy |
| `large-v3-turbo` | 809 M | ~1.6 GB | ~6 GB | ~8× large-v3 | Near-large | Distilled decoder; great default |

**Runtimes / wrappers (pick one — same models, different engine):**
| Runtime | Best for | Win |
|---|---|---|
| `openai-whisper` (PyTorch) | Reference / GPU | Official, simplest |
| ⭐ `faster-whisper` (CTranslate2) | **Servers** | **~4× faster, ~half the memory**, INT8 on CPU |
| `whisper.cpp` (GGML/GGUF) | **CPU, mobile, desktop, edge** | Pure C/C++, quantized, runs on phones, no Python |
| `WhisperX` | Word timestamps + diarization | Alignment + speaker labels |
| `distil-whisper` | English, fast | ~6× faster, ~49% smaller, English-focused |

### C.2 NVIDIA NeMo models — top accuracy & speed (English-centric)

| Model | Params | Languages | Window | Sample | Speed | Accuracy | Limitation |
|---|---|---|---|---|---|---|---|
| **Parakeet TDT 0.6B / 1.1B** | 0.6–1.1 B | English (some multiling. variants) | Streaming-capable | 16 kHz | 🚀 RTFx **> 2000** (≈6.5× faster than Canary) | Very high (EN) | Mostly English; needs NeMo/GPU |
| **Canary 1B** | 1 B | EN, DE, ES, FR (+ translation) | ~40 s | 16 kHz | Fast | Very high | 4 languages only |
| **Canary-Qwen 2.5B** | 2.5 B | English | — | 16 kHz | Slower (LLM decoder) | **Top of Open ASR Leaderboard** | English only, heavy |

### C.3 Lightweight / on-device / edge ✅⭐

| Model | Size | Params | Languages | Window | Sample | Speed | Accuracy | Limitation |
|---|---|---|---|---|---|---|---|---|
| ⭐ **Vosk** | **~50 MB** (small) – 1.8 GB (big) | small | **20+** (EN, CN, RU, ES, JP, …) | **Streaming** (zero-latency) | 16 kHz (8 kHz models too) | Real-time on CPU/phone | Small=Med, big=Good | Per-language model; small models less accurate |
| ⭐ **Moonshine** (v2, 2026) | Tiny / Base | small | EN, ES, Mandarin, JP, KO, VI, UK, AR | **Streaming**, <200 ms latency | 16 kHz | 🚀 Edge real-time, beats Whisper-tiny/base | High for size | Fewer languages than Whisper |
| **Silero STT** | Small | small | EN, DE, ES, others | Streaming | 16 kHz | Fast on CPU | Medium | Fewer languages/updates |
| **Coqui STT / Mozilla DeepSpeech** | ~190 MB | — | EN + community | Streaming | 16 kHz | Fast | Med (dated) | ⚠️ Largely unmaintained — avoid for new work |

### C.4 Meta / research multilingual

| Model | Params | Languages | Sample | Speed | Accuracy | Limitation |
|---|---|---|---|---|---|---|
| **MMS (Massively Multilingual Speech)** | ~1 B | **1,000+** | 16 kHz | Medium | Good (rare langs) | Heavy; setup complexity |
| **SeamlessM4T v2** | 2.3 B | ~100 (ASR + speech↔text translation) | 16 kHz | Medium | Good | Large; GPU recommended |
| **Wav2Vec 2.0 / HuBERT** | 95 M–1 B | EN + fine-tunable | 16 kHz | Fast | Good (fine-tuned) | Needs fine-tuning per language; no punctuation by default |
| **IBM Granite Speech 3.3 8B / 4.1 2B** | 2–8 B | English-focused | 16 kHz | Slower | **~5.3% WER (SOTA)** | Heavy; English |

---

## D. CHINESE 🇨🇳 & JAPANESE 🇯🇵 specialists (your stated requirement)

| Model | By | Languages | Size/Params | Window | Sample | Speed | Accuracy (CN/JP) | Credit card? | Limitation |
|---|---|---|---|---|---|---|---|---|---|
| ⭐ **SenseVoice (Small)** | Alibaba FunAudioLLM | **CN, Cantonese, EN, JP, KO** (50+) | Small, non-autoregressive | utterance-level | 16 kHz | 🚀 **~15× faster than Whisper-large** | Excellent CN, strong JP | ✅ OSS | Best on ≤30 s clips; +emotion/audio-event tags |
| ⭐ **Paraformer** | Alibaba DAMO (FunASR) | **Mandarin** (EN variants) | Non-autoregressive | utterance | 16 kHz | 🚀 Fast (parallel decode) | **Excellent Mandarin** (60k h trained) | ✅ OSS | Mandarin-first; via FunASR toolkit |
| **FunASR (toolkit)** | Alibaba DAMO | CN/EN + pipeline (VAD, punctuation, diarization) | — | streaming + batch | 16 kHz | Fast | Excellent (CN) | ✅ OSS | It's a toolkit/framework, pick a model inside |
| ⭐ **Kotoba-Whisper (v2 / bilingual)** | Kotoba-tech | **JP + EN** | distilled from large-v3 | 30 s | 16 kHz | ~6× faster than large-v3 | **Excellent Japanese** | ✅ OSS | JP/EN focus |
| **ReazonSpeech** | Reazon | **Japanese** (JP→EN translate) | — | — | 16 kHz | Fast | Excellent Japanese | ✅ OSS | Japanese-centric |
| **Whisper large-v3** | OpenAI | CN, JP (+97 more) | 1.55 B | 30 s | 16 kHz | Medium | Very good CN/JP | ✅ OSS | Heavy; slower than non-AR CN/JP models |

> **CN/JP recommendation:** Use **Whisper large-v3 / large-v3-turbo** as the universal default (covers everything), and add **SenseVoice** (CN + JP, super fast) and/or **Kotoba-Whisper** (JP) when you want better latency/accuracy on those specific languages.

---

## E. Browser-native (zero backend) ✅

| API | Cost | Languages | Streaming | Offline? | Limitation |
|---|---|---|---|---|---|
| **Web Speech API** (`SpeechRecognition`) | **Free, no key** | ~many (Chrome uses Google) | ✅ Live partials | Partly (on-device language packs in newer Chrome) | ⚠️ Chrome sends audio to Google servers; inconsistent cross-browser (best in Chrome/Edge, weak in Firefox); not for sensitive/private audio |

> Great for a **Phase-0 web prototype** in minutes. Not reliable as the *only* production engine.

---

## F. Limitations that apply to almost ALL STT models (design for these)

1. **Sample rate:** nearly all expect **16 kHz mono PCM**. Resample on the client/server before inference.
2. **Window size:** Whisper-style models cap at **30 s** per pass → long audio must be **chunked** (with overlap) and stitched. Streaming models (Vosk, Moonshine, Deepgram) avoid this.
3. **Accuracy drops** with: background noise, accents, overlapping speakers, domain jargon, far-field mics, low bitrate phone audio.
4. **Punctuation & casing:** some models (Wav2Vec2, raw Vosk) output no punctuation/caps → need a post-processing/punctuation-restoration step.
5. **Hallucination:** Whisper can invent text on silence/music → use VAD (voice-activity detection) to gate input.
6. **Compute = cost:** large models need a **GPU** for real-time; on CPU use `faster-whisper` INT8, `whisper.cpp`, Vosk, or Moonshine.
7. **Cloud free tiers expire / rate-limit:** never hard-depend on one provider — keep the engine **pluggable** (see architecture doc).
8. **Privacy/compliance:** cloud APIs transmit audio off-device. For sensitive data prefer self-hosted Whisper/Vosk.

---

## G. Cost reality check (if you ever outgrow free)

| Option | ~Cost | Notes |
|---|---|---|
| Self-host Whisper on your own CPU/GPU | **$0** software + your hardware/electricity | Cheapest at scale, needs ops |
| Groq Whisper (paid) | ~$0.04–0.11 / hour | Cheap + fast |
| OpenAI Whisper API | $0.006 / min ($0.36/h) | Simple, no infra |
| Azure (S0) | $0.017 / min | Enterprise features |
| Google STT | $0.024 / min standard | 60 free min/month |
| Deepgram Nova-3 | ~$0.0043+/min | Streaming-strong |

---

_See [03-rnd-recommendations.md](03-rnd-recommendations.md) for which of these to actually pick, and [06-sources-references.md](06-sources-references.md) for sources._
