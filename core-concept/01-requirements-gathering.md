# 01 — Requirements Gathering

> What we are building, for whom, and what "done" means. Keep this updated as scope firms up.

---

## 1. Vision

A **free** voice-to-text application available on **web and mobile** that converts spoken audio into accurate text in **multiple languages (including Chinese & Japanese)**, built entirely on **free / open-source AI** with **no mandatory paid subscription or credit card** for the core experience.

## 2. Goals & non-goals

**Goals**
- Record or upload audio → get accurate text back.
- Support **multi-language** transcription, with first-class **Chinese** and **Japanese**.
- Run on a **$0 budget** (free APIs and/or self-hosted OSS models).
- Work on **web + mobile** from a shared backend.
- Keep the ASR engine **swappable** (don't lock into one provider).

**Non-goals (for v1)**
- Real-time multi-speaker meeting transcription with perfect diarization.
- Offline-on-phone for *every* language (start with a subset).
- Paid enterprise features (SSO, audit logs, SLAs).

---

## 3. Personas / users

| Persona | Need |
|---|---|
| **Student / note-taker** | Dictate notes, transcribe lectures, multi-language |
| **Content creator** | Subtitle/caption videos, export SRT/VTT |
| **Bilingual user (CN/JP/EN)** | Transcribe + optionally translate |
| **Accessibility user** | Live captions of speech |
| **Developer (you)** | Easy to extend, clean API, low cost |

---

## 4. Functional requirements

### Must-have (MVP)
- [ ] **FR1** Record audio in-app (mic) — web & mobile.
- [ ] **FR2** Upload an existing audio file (`.wav/.mp3/.m4a`).
- [ ] **FR3** Transcribe audio to text via a backend ASR endpoint.
- [ ] **FR4** Select language (auto-detect + manual override incl. CN/JP).
- [ ] **FR5** Display transcript; copy to clipboard.
- [ ] **FR6** Handle audio longer than 30 s (chunking).
- [ ] **FR7** Basic error/loading/empty states.

### Should-have (v1.x)
- [ ] **FR8** Edit transcript inline before saving.
- [ ] **FR9** Save transcription history (per device or per account).
- [ ] **FR10** Export as `.txt`, `.srt`, `.vtt`.
- [ ] **FR11** Word-level timestamps.
- [ ] **FR12** Live/streaming partial results while speaking.

### Could-have (later)
- [ ] **FR13** Speaker diarization ("who said what").
- [ ] **FR14** Translation (e.g., JP→EN) alongside transcript.
- [ ] **FR15** Punctuation/auto-formatting toggle.
- [ ] **FR16** Offline on-device mode (Vosk/Moonshine) for mobile.
- [ ] **FR17** User accounts & cloud sync.

---

## 5. Non-functional requirements

| # | Requirement | Target |
|---|---|---|
| NFR1 | **Cost** | $0 for core (free tier / self-host) |
| NFR2 | **Latency** | Batch ≤ ~1× audio length on free tier; streaming partials < 1 s |
| NFR3 | **Accuracy** | Use Whisper-large-class for CN/JP (acceptable WER for general speech) |
| NFR4 | **Privacy** | Offer a self-hosted/offline path for sensitive audio; never log raw audio without consent |
| NFR5 | **Portability** | One backend API serving both web & mobile |
| NFR6 | **Extensibility** | ASR engine behind an interface — swap Groq ↔ Whisper ↔ Vosk without UI changes |
| NFR7 | **Security** | API keys server-side only; never ship keys in the app bundle |
| NFR8 | **Resilience** | Fallback engine if primary free quota is exhausted |
| NFR9 | **File limits** | Reject/handle files > provider cap (e.g., 25 MB on cloud APIs) |

---

## 6. Key constraints & assumptions

- **Free-tier quotas are limited** (e.g., Groq ~2,000 req/day) → add client throttling + a fallback engine.
- **Most models want 16 kHz mono PCM** → backend must resample.
- **30 s window** on Whisper-family → backend must chunk long audio.
- API keys (Groq/HF/etc.) live **only on the backend**, never in the web bundle or mobile app.
- Self-hosting Whisper-large in real time needs a **GPU**; on CPU use `faster-whisper` INT8 / `whisper.cpp` / Vosk.

---

## 7. Acceptance criteria (MVP "done")

1. A user can record **30+ seconds** of speech on web *and* mobile and receive a correct transcript.
2. A user can upload an audio file and get a transcript.
3. **Chinese and Japanese** speech each produce correct text.
4. Audio **longer than 30 s** transcribes fully (chunking works).
5. No API key is present anywhere in client code/bundle.
6. If the primary engine fails/quota-exceeds, the app shows a graceful error (and ideally a fallback).

---

## 8. Open questions (decide before/at Phase 1)

| # | Question | Default assumption |
|---|---|---|
| Q1 | Cloud free API or self-hosted model first? | **Cloud (Groq) for MVP speed**, self-host as fallback/offline later |
| Q2 | Need accounts/login in v1? | No — local history first |
| Q3 | Which languages at launch? | EN + CN + JP, then expand |
| Q4 | Live streaming required for MVP? | No — batch first, streaming in v1.x |
| Q5 | Tech stack: Option A or B? | This repo lives under `React-Native-APPS` → lean **Option B**, but keep backend ASR engine reusable for either |
| Q6 | Hosting for backend (free)? | Free tiers: Render/Railway/Fly/HF Spaces (Python) · Render/Railway (Java) |
| Q7 | Mobile offline mode in v1? | No — add Vosk/Moonshine in a later phase |

> These are the decisions to confirm with the user. See [03-rnd-recommendations.md](03-rnd-recommendations.md) for the recommended answers.
