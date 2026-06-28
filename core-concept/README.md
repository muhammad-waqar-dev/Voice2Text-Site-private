# Voice2Text — Core Concept & Knowledge Base

> **Purpose of this folder:** This `core-concept/` directory is the **single source of truth / long-term memory** for the Voice2Text project. Instead of re-researching the same things, read these files. Everything needed to *understand*, *plan*, and *build* the app lives here.

---

## 🎯 Project in one line

Build a **free** voice-to-text (speech recognition / ASR) app — web + mobile — using **free and open-source AI tools** (ideally with **no credit card** required), supporting **multiple languages including Chinese and Japanese**.

### Interpreting the requirement: "free open source with credit card"
This is read as: **prefer 100% free + open-source options that do NOT require a credit card.** Where a service needs a card (e.g. Google Cloud, Azure, OpenAI), it is **clearly flagged** so it can be avoided for a truly zero-cost build. See [02-stt-models-comparison.md](02-stt-models-comparison.md) for the "Credit card?" column.

---

## 📁 What's in this folder

| File | What it covers |
|------|----------------|
| [01-requirements-gathering.md](01-requirements-gathering.md) | Functional & non-functional requirements, user stories, scope, MVP vs later, open questions |
| [02-stt-models-comparison.md](02-stt-models-comparison.md) | **The big one** — every free/OSS voice-to-text model with size, quota, params, window size, sample rate, languages, speed, accuracy, credit-card need (incl. 2025–26 frontier models: VibeVoice-ASR, Qwen3-ASR, Voxtral, Kimi-Audio, GLM-4-Voice) |
| [models-comparison.html](models-comparison.html) | 🖥️ **Open in a browser** — same data as a polished, searchable, filterable table (chips: Frontier / Multilingual / Edge / CN-JP / Free-hosted). Best for quick scanning. |
| [03-rnd-recommendations.md](03-rnd-recommendations.md) | R&D findings, trade-offs, and the recommended model picks per platform/use-case |
| [07-whisper-free-guide.md](07-whisper-free-guide.md) | 🎯 **Free Whisper deep-dive** — is it free (yes, MIT), 3 free no-card routes (hosted API / self-host / in-browser), runtimes, hardware guide, copy-paste code |
| [04-tech-stack-architecture.md](04-tech-stack-architecture.md) | Both tech-stack options (Option A: React + Flutter + Python · Option B: React + React Native + Java), architecture diagrams, pros/cons |
| [08-multi-model-orchestration.md](08-multi-model-orchestration.md) | 🔀 **User-switchable models + AI orchestration/auto-failover + the public-app "shared API key" problem** (BYOK, self-host, per-user quotas), tools (LiteLLM), licensing & full risk register |
| [09-supported-languages.md](09-supported-languages.md) | 🌍 **Supported languages** — Whisper's 99 (+ Cantonese, +22 Chinese dialects via Qwen3-ASR), native names, codes, and language→model routing |
| [05-build-phases.md](05-build-phases.md) | Step-by-step phased delivery plan (Phase 0 → Phase 6) with checklists |
| [06-sources-references.md](06-sources-references.md) | All research sources/links used to build these docs (so claims are verifiable) |

> **Reading order for a newcomer:** 01 → 02 → 03 → 04 → 05.

### Sibling folders (outside `core-concept/`)
| Folder | What |
|--------|------|
| [`../multi-ai-models-single-interface/`](../multi-ai-models-single-interface/) | 🌐 **MVP concept + waitlist landing page** (`index.html`) — Jarvis-style diagram, the 4 feasible solutions, comparison charts, voting, comment slider, waitlist form. Hosted on Cloudflare Pages. |
| [`../waitingList-service/`](../waitingList-service/) | ⚙️ **Backend for the landing page** — Supabase (Postgres + Edge Functions) + Resend email. Stores waitlist/votes/comments. |

---

## ⚡ TL;DR — the fast answer

- **Best free cloud API (no card to start):** **Groq Whisper API** — free tier gives ~2,000 requests/day & 7,200 audio-seconds/hour, runs Whisper `large-v3` / `large-v3-turbo`, extremely fast. Great for MVP.
- **Best free fully-offline / open-source (self-host):** **Whisper** (via `faster-whisper`) for multilingual incl. CN/JP; **Vosk** for lightweight on-device/mobile & streaming; **Moonshine** for ultra-low-latency edge.
- **Best for Chinese:** **SenseVoice** / **Paraformer** (Alibaba FunASR). **Best for Japanese:** **Kotoba-Whisper** / **ReazonSpeech** / SenseVoice.
- **Zero-infra browser demo:** **Web Speech API** (built into Chrome/Edge, free, no key) — perfect for a Phase-0 prototype.
- **Recommended stack to start:** Option B feel (this repo is under `React-Native-APPS`) but the **model layer is identical** either way — keep ASR behind a clean API so frontends are swappable.

See [03-rnd-recommendations.md](03-rnd-recommendations.md) for the reasoning.

---

## 🧭 Key concepts glossary (so the tables make sense)

| Term | Meaning |
|------|---------|
| **ASR / STT** | Automatic Speech Recognition / Speech-to-Text — turning audio into text |
| **WER** | Word Error Rate — lower = more accurate (e.g. 5% WER = very good) |
| **RTFx / RTF** | Real-Time Factor — how many seconds of audio processed per second of compute. RTFx 10 = 10× faster than real time |
| **Window size** | Max audio chunk a model processes at once (Whisper = 30s) |
| **Sample rate** | Audio samples per second the model expects (most STT = **16 kHz mono PCM**) |
| **Parameters** | Model "brain size" — more params usually = more accurate but slower & heavier |
| **Quota / rate limit** | How much you can use for free (per day/month/hour) |
| **Quantization** | Shrinking a model (e.g. INT8) so it runs on CPU/phone with less RAM |
| **Streaming vs batch** | Streaming = live partial results as you speak · Batch = transcribe a finished file |
| **Diarization** | Labeling *who* spoke ("Speaker 1 / Speaker 2") |
| **Autoregressive vs non-autoregressive** | AR decodes word-by-word (Whisper); non-AR decodes in parallel (Paraformer/SenseVoice → much faster) |

---

## ✅ Status

- [x] Requirements drafted
- [x] Model research complete
- [x] R&D / recommendations
- [x] Tech stack defined
- [x] Phased plan
- [ ] Phase 0 prototype (next action)

_Last updated: 2026-06-26_
